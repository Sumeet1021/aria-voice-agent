
import { useCallback, useEffect, useRef, useState } from "react";

import VoiceCall from "./VoiceCall.jsx";
import VoiceSettings from "./VoiceSettings.jsx";

import Sidebar from "./components/Sidebar";
import CallDetails from "./components/CallDetails";

import Overview from "./pages/Overview";
import CallHistoryPage from "./pages/CallHistoryPage";
import FollowUpsPage from "./pages/FollowUpsPage";
import HumanHandoffsPage from "./pages/HumanHandoffsPage";

import {
  checkBackendHealth,
  getCallHistory,
  getHandoffs,
  getCallDetails,
  getTopReasons,
  getFollowUps,
} from "./services/api";

import "./App.css";

const PAGES = {
  overview: "Overview",
  live: "Live Agent",
  history: "Call History",
  followups: "Follow-ups",
  handoffs: "Human Handoffs",
  settings: "Voice Settings",
};

const currentPage = () => {
  const hash = window.location.hash.slice(1);
  return PAGES[hash] ? hash : "overview";
};

const DEFAULT_VOICE_SETTINGS = {
  voice: "tripti",
  tone: "Friendly",
  speed: 1.0,
  language: "Auto-detect",
  replyLength: "Short",
  customInstructions: "",
};

function App() {
  const [page, setPage] = useState(currentPage);

  // Dashboard data
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [online, setOnline] = useState(null);

  const [calls, setCalls] = useState([]);
  const [handoffs, setHandoffs] = useState([]);
  const [topReasons, setTopReasons] = useState([]);
  const [followUps, setFollowUps] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Call details
  const [details, setDetails] = useState(null);
  const request = useRef(0);
  const detailsRef = useRef(null);

  // Voice settings
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("aria-voice-settings");

      return saved
        ? { ...DEFAULT_VOICE_SETTINGS, ...JSON.parse(saved) }
        : { ...DEFAULT_VOICE_SETTINGS };
    } catch {
      return { ...DEFAULT_VOICE_SETTINGS };
    }
  });

  // Save voice settings
  useEffect(() => {
    try {
      localStorage.setItem(
        "aria-voice-settings",
        JSON.stringify(settings)
      );
    } catch (err) {
      console.error("Could not save voice settings:", err);
    }
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const resetSettings = () => {
    setSettings({ ...DEFAULT_VOICE_SETTINGS });
  };

  // Load all existing dashboard data
  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      checkBackendHealth(),
      getCallHistory(),
      getHandoffs(),
      getTopReasons(),
      getFollowUps(),
    ]);

    const [health, callData, handoffData, reasonData, followUpData] =
      results;

    if (health.status === "fulfilled") {
      setBackendStatus(health.value?.message || "Backend connected");
      setOnline(true);
    } else {
      setBackendStatus("Backend unreachable");
      setOnline(false);
    }

    if (callData.status === "fulfilled") {
      setCalls(callData.value?.calls || []);
    }

    if (handoffData.status === "fulfilled") {
      setHandoffs(handoffData.value?.handoffs || []);
    }

    if (reasonData.status === "fulfilled") {
      setTopReasons(reasonData.value?.reasons || []);
    }

    if (followUpData.status === "fulfilled") {
      setFollowUps(followUpData.value?.followUps || []);
    }

    const errors = results
      .filter((result) => result.status === "rejected")
      .map((result) => result.reason?.message || "Unable to load data");

    if (errors.length > 0) {
      setError(errors.join(". "));
    }

    setLoading(false);
  }, []);

  // Initial load, navigation and automatic refresh
  useEffect(() => {
    load();

    const onHash = () => {
      setPage(currentPage());
      window.scrollTo(0, 0);
    };

    window.addEventListener("hashchange", onHash);
    window.addEventListener("aria:call-saved", load);

    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("aria:call-saved", load);
    };
  }, [load]);

  // Open individual call details
  const openCallDetails = async (callId) => {
    const id = ++request.current;

    setDetails({ loading: true });

    try {
      const call = await getCallDetails(callId);

      if (id === request.current) {
        setDetails({ call });
      }
    } catch (err) {
      if (id === request.current) {
        setDetails({
          error: err.message || "Unable to load call details.",
        });
      }
    }
  };

  // Close call details
  const closeCallDetails = useCallback(() => {
    request.current++;
    setDetails(null);
  }, []);

  // Scroll to call details when opened
  useEffect(() => {
    if (details && detailsRef.current) {
      detailsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [details]);

  // Shared data for individual pages
  const shared = {
    calls,
    handoffs,
    topReasons,
    followUps,
    loading,
    onOpen: openCallDetails,
  };

  // Select the current page
  const Page = {
    overview: Overview,
    history: CallHistoryPage,
    followups: FollowUpsPage,
    handoffs: HumanHandoffsPage,
  }[page];

  return (
    <div className="shell">

      {/* Sidebar Navigation */}
      <Sidebar page={page} />

      {/* Main Dashboard Content */}
      <main className="content">

        {/* Header */}
        <header className="topbar">
          <div>
            <p className="eyebrow">AURA SKINCARE · AI VOICE SUPPORT</p>
            <h1>
              {page === "overview"
                ? "Welcome to Aria Dashboard"
                : PAGES[page]}
            </h1>
          </div>

          <div className="top-actions">
            <span className={`status ${online === false ? "down" : ""}`}>
              <span className="status-dot" />
              {backendStatus}
            </span>

            <button
              type="button"
              className="reset-settings"
              onClick={load}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </header>

        {/* Dashboard Error */}
        {error && (
          <p className="error" role="alert">
            {error}. Check the backend, then select Refresh.
          </p>
        )}

        {/* Overview */}
        {page === "overview" && (
          <Overview {...shared} />
        )}

        {/* Call History */}
        {page === "history" && (
          <CallHistoryPage {...shared} />
        )}

        {/* Follow-ups */}
        {page === "followups" && (
          <FollowUpsPage {...shared} />
        )}

        {/* Human Handoffs */}
        {page === "handoffs" && (
          <HumanHandoffsPage {...shared} />
        )}

        {/* Live Agent - Always mounted */}
        <div hidden={page !== "live"}>
          <VoiceCall
            settings={settings}
            voice={settings.voice || "tripti"}
          />
        </div>

        {/* Voice Settings */}
        {page === "settings" && (
          <VoiceSettings
            settings={settings}
            onChange={updateSetting}
            onReset={resetSettings}
          />
        )}

        {/* Call Details */}
        {details && (
          <div ref={detailsRef}>
            <CallDetails
              {...details}
              onClose={closeCallDetails}
            />
          </div>
        )}

      </main>
    </div>
  );
}

export default App;
