import { useCallback, useEffect, useRef, useState } from "react";
import { BolnaWebCall } from "@bolna/web-call";
import "./VoiceCall.css";

const SESSION_URL = "/api/bolna-session";

function getFriendlyError(error) {
  const messages = {
    microphone_denied: "Microphone permission was denied. Allow microphone access in Chrome settings.",
    autoplay_blocked: "Your browser blocked audio playback. Try starting again.",
    at_capacity: "All voice lines are busy. Please try again shortly.",
    mint_failed: "Unable to create a voice session. Check the backend.",
    connect_failed: "Could not connect to Aria. Check your internet connection.",
    call_rejected: "The voice service rejected the call. Check your agent configuration.",
  };

  return messages[error?.code] ||
    error?.message ||
    "Something went wrong. Please try again.";
}

function createCallId(call) {
  try {
    const runId = call.getRunId();
    if (runId) return runId;
  } catch {
    // Use a local fallback if no execution ID is available.
  }

  return `web-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeTimestamp(value) {
  if (!value) return new Date().toISOString();

  const date =
    typeof value === "number"
      ? new Date(value < 1e12 ? value * 1000 : value)
      : new Date(value);

  return Number.isNaN(date.getTime())
    ? new Date().toISOString()
    : date.toISOString();
}

function normalizeTranscript(messages) {
  return messages
    .filter((message) =>
      typeof message?.text === "string" &&
      message.text.trim() &&
      !message.interim
    )
    .map((message) => {
      const role = String(message.role || "").toLowerCase();

      let speaker = "Customer";

      if (role === "assistant" || role === "agent") {
        speaker = "Aria";
      } else if (role === "system") {
        speaker = "System";
      }

      return {
        speaker,
        message: message.text.trim(),
        timestamp: normalizeTimestamp(
          message.ts || message.timestamp
        ),
      };
    });
}

function VoiceCall({ settings, voice = "tripti" }) {
  const callRef = useRef(null);
  const audioRef = useRef(null);
  useEffect(() => {
  if (audioRef.current && settings?.speed) {
    audioRef.current.playbackRate = settings.speed;
  }
}, [settings?.speed]);
  const callStartedAtRef = useRef(null);
  const recordSavedRef = useRef(false);

  const [status, setStatus] = useState("idle");
  const [muted, setMuted] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [error, setError] = useState("");
  const [volume, setVolume] = useState(0);
  const [recordStatus, setRecordStatus] = useState("");

  // Save a completed call to MongoDB.
  const saveCallRecord = useCallback(async (call, reason = "unknown") => {
    if (recordSavedRef.current) return;

    // Prevent duplicate saves from call-end and stop().
    recordSavedRef.current = true;
    setRecordStatus("Saving call record...");

    try {
      const messages = call.getTranscript() || [];
      const savedTranscript = normalizeTranscript(messages);

      const startedAt = callStartedAtRef.current || Date.now();

      const durationSeconds = Math.max(
        0,
        Math.round((Date.now() - startedAt) / 1000)
      );

      const callRecord = {
        callId: createCallId(call),
        customerName: "Unknown",
        orderId: "",
        intent: "Unknown",
        language: "Unknown",
        transcript: savedTranscript,
        toolsUsed: [],
        verified: false,
        resolution: "Unresolved",
        handoff: false,
        sentiment: "Unknown",
        summary: "",
        durationSeconds,
      };

      const response = await fetch("/api/calls", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(callRecord),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to save call record."
        );
      }

      setRecordStatus("Call record saved successfully.");

      // Notify the manager dashboard to refresh its statistics.
      window.dispatchEvent(new Event("aria:call-saved"));

      console.log("Call record saved.", {
        callId: callRecord.callId,
        durationSeconds,
        transcriptMessages: savedTranscript.length,
        endReason: reason,
      });
    } catch (err) {
      recordSavedRef.current = false;
      setRecordStatus(
        `Call ended, but saving failed: ${err.message}`
      );

      console.error("Call record save error:", err);
    }
  }, []);

  const startCall = async () => {
    if (callRef.current) return;

    setError("");
    setRecordStatus("");
    setTranscript([]);
    setMuted(false);
    setVolume(0);
    setStatus("connecting");

    callStartedAtRef.current = null;
    recordSavedRef.current = false;

   const call = new BolnaWebCall({
  sessionUrl: `${SESSION_URL}?voice=${encodeURIComponent(voice)}`,
  transcript: "final",
  audioElement: audioRef.current,
});

    callRef.current = call;

    call.on("state-change", (nextState) => {
      const value =
        typeof nextState === "string"
          ? nextState
          : nextState?.state || "connecting";

      setStatus(value);
    });

    call.on("call-start", () => {
      callStartedAtRef.current = Date.now();
      setStatus("active");
    });

    call.on("call-end", async (event = {}) => {
      const finalTranscript = call.getTranscript() || [];

      setTranscript([...finalTranscript]);
      setStatus("ended");
      setMuted(false);
      setVolume(0);

      if (callRef.current === call) {
        callRef.current = null;
      }

      await saveCallRecord(call, event.reason);
    });

    call.on("transcript", () => {
      setTranscript([...(call.getTranscript() || [])]);
    });

    call.on("volume-level", (level) => {
      setVolume(level);
    });

    call.on("error", (event) => {
      setError(getFriendlyError(event));
    });

    try {
      await call.start({
  userData: {
    aria_tone: settings.tone,
    aria_language: settings.language,
    aria_reply_length: settings.replyLength,
    aria_custom_instructions: settings.customInstructions,
  },
});
    } catch (err) {
      if (callRef.current === call) {
        callRef.current = null;
      }

      setStatus("ended");
      setError(getFriendlyError(err));
    }
  };

  const endCall = useCallback(async () => {
    const call = callRef.current;

    if (!call) return;

    setStatus("ending");

    try {
      await call.stop();
    } catch {
      setError("Unable to end the call cleanly.");
    } finally {
      // Fallback in case the call-end event did not save it.
      await saveCallRecord(call, "local-hangup");

      if (callRef.current === call) {
        callRef.current = null;
      }

      setStatus("ended");
      setMuted(false);
      setVolume(0);
    }
  }, [saveCallRecord]);

  const toggleMute = () => {
    const call = callRef.current;

    if (!call) return;

    const nextMuted = !muted;

    call.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  useEffect(() => {
    return () => {
      const call = callRef.current;

      if (call) {
        call.stop().catch(() => {});
        callRef.current = null;
      }
    };
  }, []);

  const isConnecting =
    status === "connecting" || status === "ringing";

  const isActive = status === "active";

  const isBusy =
    isConnecting || isActive || status === "ending";

  const statusLabels = {
    idle: "Ready to connect",
    connecting: "Connecting to Aria...",
    ringing: "Waiting for Aria...",
    active: "You're connected",
    ending: "Ending call...",
    ended: "Call ended",
  };

  return (
    <section className="voice-call-section">
        <audio
  ref={audioRef}
  autoPlay
  playsInline
  style={{ display: "none" }}
/>
      <div className="voice-card">

        <div className="voice-card-header">
          <div>
            <span className="voice-eyebrow">
              AURA SKINCARE
            </span>

            <h2>Meet Aria</h2>

            <p>Your personal AI skincare support assistant.</p>
          </div>

          <span className={`connection-status ${status}`}>
            <span className="connection-dot"></span>
            {statusLabels[status] || status}
          </span>
        </div>

        <div className="voice-agent-area">
          <div
            className={`voice-orb ${isActive ? "speaking" : ""}`}
            style={{ "--voice-volume": volume }}
          >
            <div className="voice-orb-inner">
              <span>A</span>
            </div>
          </div>

          <h3>Aria</h3>

          <p>
            {isActive
              ? "I'm listening. How can I help you today?"
              : isConnecting
                ? "Preparing your conversation..."
                : "Ready whenever you are."}
          </p>

          <span className="voice-caption">
            English · Hindi · Hinglish
          </span>
        </div>

        <div className="voice-controls">
          {!isBusy ? (
            <button
              className="start-call-button"
              onClick={startCall}
            >
              <span>☎</span>
              Start Call
            </button>
          ) : (
            <>
              <button
                className="mute-call-button"
                onClick={toggleMute}
                disabled={!isActive}
              >
                {muted ? "Unmute" : "Mute"}
              </button>

              <button
                className="end-call-button"
                onClick={endCall}
              >
                End Call
              </button>
            </>
          )}
        </div>

        {error && (
          <div className="voice-error" role="alert">
            {error}
          </div>
        )}

        {recordStatus && (
          <p className="voice-save-status" role="status">
            {recordStatus}
          </p>
        )}

        <div className="transcript-panel">
          <div className="transcript-heading">
            <h3>Live Conversation</h3>
            <span>{transcript.length} messages</span>
          </div>

          {transcript.length === 0 ? (
            <div className="transcript-empty">
              <span>✧</span>
              <p>Your conversation with Aria will appear here.</p>
              <small>Start a call to begin speaking.</small>
            </div>
          ) : (
            <div className="transcript-messages" aria-live="polite">
              {transcript.map((message, index) => (
                <div
                  key={message.id || index}
                  className={`transcript-message ${
                    message.role === "assistant" ||
                    message.role === "agent"
                      ? "agent-message"
                      : "customer-message"
                  }`}
                >
                  <span className="message-role">
                    {message.role === "assistant" ||
                    message.role === "agent"
                      ? "ARIA"
                      : "YOU"}
                  </span>

                  <p>{message.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="voice-privacy-note">
          Your microphone is used for the live voice conversation.
        </p>

      </div>
    </section>
  );
}

export default VoiceCall;