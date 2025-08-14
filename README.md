# 🎙️ Gemini Live Voice Chat

A real-time voice conversation web app using:
- **Deepgram** for speech-to-text (STT)
- **Google Gemini API** for AI responses
- **Browser SpeechSynthesis** for text-to-speech (TTS) without external API keys for audio

You can talk to the bot through your microphone, and it will reply **both in text and speech**.

---

## 📌 Features
- 🎤 **Voice Input** — Speak into your mic, and Deepgram will transcribe your words.
- 🤖 **AI Responses** — Google Gemini API generates conversational replies.
- 🔊 **Voice Output** — Replies are read aloud in real-time using browser TTS.
- 💬 **Text Chat Option** — Send typed messages if you prefer.
- ⏹ **Stop Speaking Anytime** — Interrupt speech with a single click.
- 🖥️ **Simple UI** — Built with vanilla JavaScript, WebSocket, and Node.js.

---

## 🛠️ Tech Stack
- **Backend:** Node.js, Express, WebSocket (`ws`), dotenv, node-fetch
- **Frontend:** HTML, CSS, JavaScript (browser Web Speech API for TTS)
- **APIs:**
  - [Deepgram API](https://deepgram.com/) — Speech-to-Text
  - [Google Gemini API](https://ai.google.dev/) — AI response generation

---

## 📂 Project Structure
```
gemini-live-voice/
│
├── public/                # Frontend files
│   ├── index.html          # Chat UI
│   ├── style.css           # Basic styling
│   └── script.js           # Client-side logic
│
├── server.js               # Main backend WebSocket + API logic
├── .env                    # Environment variables
├── package.json
└── README.md               # Project documentation
```

---

## 🔑 Requirements
- **Node.js** v18 or higher
- **Deepgram API Key**
- **Google Gemini API Key** (No Google Cloud TTS required)
- A modern browser that supports **SpeechSynthesis**

---

## ⚙️ Installation
1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/gemini-live-voice.git
   cd gemini-live-voice
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create `.env` file**
   ```env
   PORT=3001
   GEMINI_API_KEY=your_gemini_api_key
   DEEPGRAM_API_KEY=your_deepgram_api_key
   MODEL=gemini-1.5-flash
   ```

4. **Run the server**
   ```bash
   npm start
   ```

5. **Open in browser**
   ```
   http://localhost:3001
   ```

---

## 🎯 Usage
1. Click **Start Mic** to start recording your voice.
2. Speak into your microphone — your words will be transcribed and sent to Gemini.
3. The bot will reply in **text and voice**.
4. Click **Stop Speaking** anytime to interrupt voice playback.
5. Use the text box to send written messages if preferred.

---

## 📸 Screenshot
*(Optional — add a screenshot of your UI here)*

---

## 🧩 Future Improvements
- 🎨 Better UI/UX
- 🌍 Multiple language support
- 🎙️ Streaming responses for faster playback
- 📱 Mobile-friendly design

---

## 📜 License
MIT License — feel free to use, modify, and distribute.

---

## 🙌 Acknowledgments
- [Deepgram](https://deepgram.com/) for Speech-to-Text
- [Google AI Gemini](https://ai.google.dev/) for responses
- [MDN Web Docs](https://developer.mozilla.org/) for SpeechSynthesis API docs
