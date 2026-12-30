
import { useEffect, useRef, useState } from "react";
import "./VoiceSettings.css";

const VOICES = [
  {
    id: "tripti",
    name: "Tripti",
    description: "Calm and Clear",
  },
  {
    id: "kabir",
    name: "Kabir",
    description: "Polite, Calm and Reassuring",
  },
];

function VoiceSettings({ settings, onChange, onReset }) {
  const [previewingVoice, setPreviewingVoice] = useState("");
  const [previewError, setPreviewError] = useState("");
  const previewAudioRef = useRef(null);

  const selectedVoice = settings.voice || "tripti";

  // Stop preview audio when this component is removed.
  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
  }, []);

  // Play a voice sample retrieved securely through our backend.
const handlePreview = async (voiceId) => {
  setPreviewError("");

  if (previewAudioRef.current) {
    previewAudioRef.current.pause();
    previewAudioRef.current.currentTime = 0;
    previewAudioRef.current = null;
  }

  try {
    setPreviewingVoice(voiceId);

    const audio = new Audio(`/voice-previews/${voiceId}.mp3`);
    previewAudioRef.current = audio;

    audio.onended = () => {
      setPreviewingVoice("");
      previewAudioRef.current = null;
    };

    audio.onerror = () => {
      setPreviewingVoice("");
      setPreviewError("Unable to play this voice preview.");
      previewAudioRef.current = null;
    };

    await audio.play();
  } catch (error) {
    setPreviewingVoice("");
    setPreviewError("Unable to play this voice preview.");
    previewAudioRef.current = null;
  }
};

  return (
    <section className="settings-card">
      <div className="settings-header">
        <div>
          <span className="settings-eyebrow">PERSONALIZATION</span>
          <h3>Voice Control Panel</h3>
          <p>Customize your conversation with Aria.</p>
        </div>

        <button className="reset-settings" onClick={onReset}>
          Reset defaults
        </button>
      </div>

      {/* AI Voice Selection */}
      <div className="setting-group">
        <label>AI Voice</label>

        <div className="voice-options">
          {VOICES.map((voice) => (
            <div
              key={voice.id}
              className={`voice-option ${
                selectedVoice === voice.id ? "selected" : ""
              }`}
            >
              <label className="voice-option-label">
                <input
                  type="radio"
                  name="aria-voice"
                  value={voice.id}
                  checked={selectedVoice === voice.id}
                  onChange={() => onChange("voice", voice.id)}
                />

                <span>
                  <strong>{voice.name}</strong>
                  <small>{voice.description}</small>
                </span>
              </label>

              <button
                type="button"
                className="preview-voice-button"
                onClick={() => handlePreview(voice.id)}
                disabled={previewingVoice === voice.id}
              >
                {previewingVoice === voice.id
                  ? "Playing..."
                  : "▶ Preview"}
              </button>
            </div>
          ))}
        </div>

        <small>Selected voice applies to your next call.</small>

        {previewError && (
          <small className="voice-preview-error" role="alert">
            {previewError}
          </small>
        )}
      </div>

      <div className="setting-group">
        <label>Response Tone</label>

        <div className="tone-options">
          {["Friendly", "Formal", "Empathetic"].map((tone) => (
            <button
              key={tone}
              className={
                settings.tone === tone
                  ? "tone-option selected"
                  : "tone-option"
              }
              onClick={() => onChange("tone", tone)}
            >
              {tone}
            </button>
          ))}
        </div>

        <small>Tone preference is applied to the next call.</small>
      </div>

      <div className="setting-group">
        <div className="setting-label-row">
          <label htmlFor="speech-speed">Speech Speed</label>
          <strong>{settings.speed.toFixed(1)}x</strong>
        </div>

        <input
          id="speech-speed"
          type="range"
          min="0.7"
          max="1.3"
          step="0.1"
          value={settings.speed}
          onChange={(event) =>
            onChange("speed", Number(event.target.value))
          }
        />

        <div className="range-labels">
          <span>Slower · 0.7x</span>
          <span>Faster · 1.3x</span>
        </div>

        <small>
          Playback speed changes immediately during a browser call.
        </small>
      </div>

      <div className="setting-group">
        <label htmlFor="language">Conversation Language</label>

        <select
          id="language"
          value={settings.language}
          onChange={(event) =>
            onChange("language", event.target.value)
          }
        >
          <option value="Auto-detect">Auto-detect</option>
          <option value="English">English</option>
          <option value="Hindi">Hindi</option>
          <option value="Hinglish">Hinglish</option>
        </select>
      </div>

      <div className="setting-group">
        <label htmlFor="reply-length">Reply Length</label>

        <select
          id="reply-length"
          value={settings.replyLength}
          onChange={(event) =>
            onChange("replyLength", event.target.value)
          }
        >
          <option value="Short">Short and concise</option>
          <option value="Detailed">Detailed explanation</option>
        </select>
      </div>

      <div className="setting-group">
        <label htmlFor="custom-instructions">
          Custom Instructions
        </label>

        <textarea
          id="custom-instructions"
          rows="3"
          maxLength="500"
          placeholder="Example: Explain policies in simple language."
          value={settings.customInstructions}
          onChange={(event) =>
            onChange("customInstructions", event.target.value)
          }
        />

        <small>
          Maximum 500 characters. Business policies and safety rules
          always override custom instructions.
        </small>
      </div>

      <p className="settings-note">
        Voice, tone, language, reply length and custom instructions
        apply when the next call starts. Speech speed applies immediately.
      </p>
    </section>
  );
}

export default VoiceSettings;
