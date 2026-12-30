import { useEffect, useState } from 'react'
import VoiceCall from './VoiceCall.jsx'
import VoiceSettings from './VoiceSettings.jsx'
import {
  checkBackendHealth,
  getCallHistory,
  getHandoffs,
} from './services/api'
import './App.css'
const DEFAULT_VOICE_SETTINGS = {
  voice: "tripti",
  tone: "Friendly",
  speed: 1.0,
  language: "Auto-detect",
  replyLength: "Short",
  customInstructions: "",
};
function App() {
  const [backendStatus, setBackendStatus] = useState('Checking...')
  const [calls, setCalls] = useState([])
  const [handoffs, setHandoffs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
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

useEffect(() => {
  try {
    localStorage.setItem(
      "aria-voice-settings",
      JSON.stringify(settings)
    );
  } catch (error) {
    console.error("Could not save voice settings:", error);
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
  useEffect(() => {
    async function loadDashboard() {
      try {
        const health = await checkBackendHealth()
        setBackendStatus(health.message)

        const [callData, handoffData] = await Promise.all([
          getCallHistory(),
          getHandoffs(),
        ])

        setCalls(callData.calls || [])
        setHandoffs(handoffData.handoffs || [])
      } catch (err) {
        setError(err.message || 'Unable to load dashboard')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  return (
    <main className="dashboard">
      <header className="topbar">
        <div>
          <h1>Aria</h1>
          <p>Aura Skincare · AI Voice Support</p>
        </div>

        <div className="status">
          <span className="status-dot"></span>
          {backendStatus}
        </div>
      </header>

      <section className="welcome">
        <p className="eyebrow">SUPPORT MANAGER PANEL</p>
        <h2>Welcome to Aria Dashboard</h2>
        <p>Monitor customer conversations and manage support operations.</p>
      </section>
      <VoiceSettings
  settings={settings}
  onChange={updateSetting}
  onReset={resetSettings}
/>

<VoiceCall
  settings={settings}
  voice={settings.voice || "tripti"}
/>
      {error && <p className="error">{error}</p>}

      <section className="stats">
        <article className="stat-card">
          <p>Total Calls</p>
          <h3>{loading ? '...' : calls.length}</h3>
        </article>

        <article className="stat-card">
          <p>Human Handoffs</p>
          <h3>{loading ? '...' : handoffs.length}</h3>
        </article>

        <article className="stat-card">
          <p>Resolved Calls</p>
          <h3>
            {loading
              ? '...'
              : calls.filter((call) => call.resolution === 'Resolved').length}
          </h3>
        </article>
      </section>

      <section className="panel">
        <h2>Recent Call History</h2>

        {loading ? (
          <p>Loading calls...</p>
        ) : calls.length === 0 ? (
          <p>No calls recorded yet.</p>
        ) : (
          calls.map((call) => (
            <article className="record" key={call._id}>
              <div>
                <strong>{call.customerName}</strong>
                <p>{call.intent} · {call.callId}</p>
              </div>
              <span>{call.resolution}</span>
            </article>
          ))
        )}
      </section>

      <section className="panel">
        <h2>Human Handoff Requests</h2>

        {loading ? (
          <p>Loading handoffs...</p>
        ) : handoffs.length === 0 ? (
          <p>No handoff requests yet.</p>
        ) : (
          handoffs.map((handoff) => (
            <article className="record" key={handoff._id}>
              <div>
                <strong>{handoff.customerName}</strong>
                <p>{handoff.orderId} · {handoff.reason}</p>
              </div>
              <span>{handoff.status}</span>
            </article>
          ))
        )}
      </section>
    </main>
  )
}

export default App