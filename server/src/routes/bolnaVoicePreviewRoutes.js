const express = require("express");
const router = express.Router();

const VOICES = {
  jessica: {
    id: "cgSgspJ2msm6clMCkdW9",
    name: "Jessica",
  },
  eric: {
    id: "cjVigY5qzO86Huf0OWal",
    name: "Eric",
  },
};

const PREVIEW_TEXT =
  "Hello! Welcome to Aura Skincare. I'm Aria, your virtual customer support assistant. How can I help you today?";

router.get("/", async (req, res) => {
  try {
    const voiceKey = String(req.query.voice || "").toLowerCase();
    const selectedVoice = VOICES[voiceKey];

    if (!selectedVoice) {
      return res.status(400).json({
        message: "Invalid voice selection.",
      });
    }

    if (!process.env.ELEVENLABS_API_KEY) {
      return res.status(503).json({
        message: "ElevenLabs API key is not configured.",
      });
    }

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${selectedVoice.id}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": process.env.ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: PREVIEW_TEXT,
          model_id: "eleven_multilingual_v2",
        }),
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();

      console.error(
        "ElevenLabs preview error:",
        response.status,
        errorDetails.slice(0, 500)
      );

      return res.status(502).json({
        message:
          "Unable to generate voice preview. Check API permissions, voice access, and account quota.",
      });
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());

    return res.json({
      previewUrl: `data:audio/mpeg;base64,${audioBuffer.toString("base64")}`,
      voiceName: selectedVoice.name,
    });
  } catch (error) {
    console.error("Voice preview error:", error.message);

    return res.status(502).json({
      message: "Unable to load the voice preview.",
    });
  }
});

module.exports = router;