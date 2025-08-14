import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import fetch from 'node-fetch';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// --- ENV CONFIG ---
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY;
const PRIMARY_MODEL = process.env.MODEL || "gemini-1.5-flash";

async function geminiTextRequest(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${PRIMARY_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    })
  });

  const data = await res.json();
  console.log("Gemini API raw response:", JSON.stringify(data, null, 2));
  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    data?.error?.message ||
    "Sorry, I couldn't get a response."
  );
}

async function transcribeWithDeepgram(audioBuffer) {
  fs.writeFileSync("debug_audio.webm", audioBuffer);
  console.log("💾 Saved debug_audio.webm");

  const res = await fetch("https://api.deepgram.com/v1/listen?language=en-US&punctuate=true", {
    method: "POST",
    headers: {
      "Authorization": `Token ${DEEPGRAM_API_KEY}`,
      "Content-Type": "audio/webm;codecs=opus"
    },
    body: audioBuffer
  });

  const data = await res.json();
  console.log("🎤 Deepgram transcription:", JSON.stringify(data, null, 2));

  return data?.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";
}

// --- WebSocket Handler ---
wss.on('connection', (client) => {
  console.log('📡 Browser connected to server');

  client.on('message', async (data, isBinary) => {
    if (isBinary) {
      console.log("🎧 Received audio from client");
      const transcript = await transcribeWithDeepgram(data);

      console.log("📝 Transcript:", transcript);

      if (transcript) {
        const replyText = await geminiTextRequest(transcript);
        client.send(JSON.stringify({ type: "botText", text: replyText }));
      } else {
        client.send(JSON.stringify({ type: "botText", text: "Didn't catch that, try again." }));
      }
    } else {
      try {
        const parsed = JSON.parse(data);
        if (parsed.type === "textInput") {
          const replyText = await geminiTextRequest(parsed.text);
          client.send(JSON.stringify({ type: "botText", text: replyText }));
        }
      } catch (e) {
        console.error("Invalid message format", e);
      }
    }
  });

  client.on('close', () => {
    console.log('❎ Browser client closed');
  });
});

app.get('/health', (_req, res) => res.json({ ok: true }));

server.listen(process.env.PORT || 3000, () => {
  console.log(`🚀 Server running at http://localhost:${process.env.PORT || 3000}`);
});
