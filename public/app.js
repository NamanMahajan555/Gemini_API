let ws;
let mediaRecorder;
let isRecording = false;
let audioChunks = [];
let currentUtterance = null;

function connectWS() {
  const wsUrl = `ws://${window.location.hostname}:${window.location.port}/ws`;
  ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log("🔌 Connected to server");
    document.getElementById("status").innerText = "Connected";
    document.getElementById("micBtn").disabled = false;
  };

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);

    if (msg.type === "botText") {
      document.getElementById("bot").innerText = msg.text;
      speak(msg.text); // 🔊 Speak when bot replies
    }
  };

  ws.onclose = () => {
    console.log("❌ Disconnected from server");
    document.getElementById("status").innerText = "Disconnected";
    document.getElementById("micBtn").disabled = true;
    document.getElementById("stopBtn").disabled = true;
    document.getElementById("stopSpeakBtn").disabled = true;
  };
}

// 🎤 Start Mic Recording
function startMic() {
  stopSpeaking(); // stop speech before recording
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      console.log("🎤 Mic started");
      isRecording = true;
      audioChunks = [];
      document.getElementById("status").innerText = "Recording...";
      document.getElementById("micBtn").disabled = true;
      document.getElementById("stopBtn").disabled = false;

      mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunks.push(e.data);
        }
      };
      mediaRecorder.start();
    })
    .catch(err => {
      console.error("❌ Mic error", err);
      alert("Microphone access denied or unavailable.");
    });
}

// ⏹ Stop Mic Recording
function stopMic() {
  if (mediaRecorder && isRecording) {
    mediaRecorder.stop();
    isRecording = false;
    document.getElementById("status").innerText = "Stopped";
    document.getElementById("micBtn").disabled = false;
    document.getElementById("stopBtn").disabled = true;

    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm;codecs=opus' });
      audioChunks = [];
      audioBlob.arrayBuffer().then(buffer => ws.send(buffer));
    };
  }
}

// 💬 Send Text
function sendTextMessage() {
  const text = document.getElementById("inputText").value.trim();
  if (!text) return;
  stopSpeaking(); // stop any ongoing speech before sending
  document.getElementById("you").innerText = text;
  ws.send(JSON.stringify({ type: "textInput", text }));
  document.getElementById("inputText").value = "";
}

// 🧹 Clear Chat
function clearChat() {
  document.getElementById("you").innerText = "";
  document.getElementById("bot").innerText = "";
}

// 🔊 Speak Text
function speak(text) {
  if (!window.speechSynthesis) {
    console.warn("SpeechSynthesis not supported in this browser.");
    return;
  }

  // Cancel ongoing speech before starting new
  speechSynthesis.cancel();

  currentUtterance = new SpeechSynthesisUtterance(text);
  currentUtterance.lang = "en-US";
  currentUtterance.rate = 1;
  currentUtterance.pitch = 1;

  const voices = speechSynthesis.getVoices();
  if (voices.length > 0) {
    currentUtterance.voice = voices.find(v => v.lang === "en-US") || voices[0];
  }

  currentUtterance.onstart = () => {
    document.getElementById("stopSpeakBtn").disabled = false;
  };
  currentUtterance.onend = () => {
    document.getElementById("stopSpeakBtn").disabled = true;
  };

  speechSynthesis.speak(currentUtterance);
}

// ⏹ Stop Speaking
function stopSpeaking() {
  speechSynthesis.cancel();
  document.getElementById("stopSpeakBtn").disabled = true;
}

// --- Event Listeners ---
document.getElementById("micBtn").addEventListener("click", startMic);
document.getElementById("stopBtn").addEventListener("click", stopMic);
document.getElementById("sendBtn").addEventListener("click", sendTextMessage);
document.getElementById("clearBtn").addEventListener("click", clearChat);
document.getElementById("stopSpeakBtn").addEventListener("click", stopSpeaking);

connectWS();
