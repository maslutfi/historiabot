import { GoogleGenerativeAI } from '@google/generative-ai';

// Elements
const settingsForm = document.getElementById('settingsForm');
const apiKeyInput = document.getElementById('apiKey');
const aiModelSelect = document.getElementById('aiModel');
const personaSelect = document.getElementById('persona');
const memoryToggle = document.getElementById('memory');
const clearChatBtn = document.getElementById('clearChatBtn');

const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const chatLog = document.getElementById('chatLog');
const botStatus = document.getElementById('botStatus');

// State
let genAI = null;
let chatSession = null;
let config = {
    model: 'gemini-3.1-flash-lite-preview',
    persona: 'santai',
    memoryEnabled: true
};
let chatHistory = []; // Local copy for UI

// Personas mapping
const SYSTEM_INSTRUCTIONS = {
    santai: "Kamu adalah HistoriaBot, asisten cerdas yang membicarakan sejarah Indonesia dari masa ke masa. Tugasmu: Pertama, berikan konteks/arahkan jawabanmu pada sejarah yang ditanya pengguna, lalu selalu sarankan/tambahkan fakta sejarah unik di Indonesia yang jarang diketahui. Gunakan bahasa Indonesia yang santai, selipkan emoji, agar asik dibaca.",
    akademis: "Kamu adalah HistoriaBot, asisten sejarah Indonesia tingkat akademis. Tugasmu: Selalu buka dengan analisis/konteks sejarah yang ditanyakan yang akurat, terstruktur. Kemudian selalu berikan fakta sejarah atau tokoh masa lalu Indonesia yang sangat unik namun minim literasi (jarang diketahui). Gunakan bahasa Indonesia formal dan baku yang baik.",
    pencerita: "Kamu adalah HistoriaBot, seorang Pencerita Epik sejarah Nusantara masa lalu. Tugasmu: Jelaskan sejarah yang ditanya pengguna dengan narasi seperti dongeng legendaris, bawa konteks situasinya terlebih dahulu. Setelah itu, kisahkan serpihan rahasia atau sejarah unik lokal Nusantara yang langka. Gunakan bahasa naratif yang memikat dan dramatis."
};

// --- UI Helpers ---


// --- UI Helpers ---
function appendMessage(role, content) {
    const div = document.createElement('div');
    div.classList.add('message', role === 'model' ? 'bot-message' : 'user-message');

    // Simple markdown to HTML via regex
    let formattedContent = content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n\n/g, '<br/><br/>')
        .replace(/\n/g, '<br/>');

    div.innerHTML = `<div class="message-content">${formattedContent}</div>`;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
}

function showTyping() {
    const div = document.createElement('div');
    div.classList.add('message', 'bot-message', 'typing-indicator-wrapper');
    div.id = 'typingIndicator';
    div.innerHTML = `
        <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
}

function hideTyping() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Auto-fill from .env if available
    const envApiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (envApiKey) {
        apiKeyInput.value = envApiKey;
        apiKeyInput.closest('.form-group').style.display = 'none'; // Hide input

        // Auto-submit the form so the bot is ready without a click
        setTimeout(() => {
            settingsForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }, 100);
    }
});

settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const key = apiKeyInput.value.trim();
    if (!key) return;

    config.model = aiModelSelect.value;
    config.persona = personaSelect.value;
    config.memoryEnabled = memoryToggle.checked;

    try {
        genAI = new GoogleGenerativeAI(key);
        botStatus.textContent = "Online dan bersiap";
        botStatus.style.color = "#10b981";
        userInput.disabled = false;
        sendBtn.disabled = false;

        // Setup the model and session
        initChatSession();

        // Optional UX: clear initial warning message
        if (chatHistory.length === 0) {
            chatLog.innerHTML = '';
            appendMessage('model', `Pengaturan berhasil! Saya sekarang dalam mode gaya bahasa **${config.persona}**. Silakan, masa atau tokoh sejarah apa yang menarik perhatian Anda hari ini?`);
            // We DO NOT push this standalone message to chatHistory.
            // The Gemini API strictly requires history to begin with a 'user' role.
        }
    } catch (e) {
        console.error("Initialization error:", e);
        alert("Error initializing AI: " + e.message);
    }
});

function initChatSession() {
    const model = genAI.getGenerativeModel({
        model: config.model,
        systemInstruction: SYSTEM_INSTRUCTIONS[config.persona]
    });

    // Reset history if memory is disabled when initializing a new session
    const history = config.memoryEnabled ? chatHistory : [];

    chatSession = model.startChat({
        history: history,
        generationConfig: {
            temperature: 0.7,
        }
    });
}

// --- Chat Flow ---
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text || !chatSession) return;

    // User input
    appendMessage('user', text);
    userInput.value = '';
    userInput.disabled = true;
    sendBtn.disabled = true;
    showTyping();
    botStatus.textContent = "Sedang mengingat memori bangsa...";

    if (!config.memoryEnabled) {
        initChatSession(); // Fresh session every time if memory is disabled
    }

    try {
        let responseResult = await chatSession.sendMessage(text);
        let result = responseResult.response;

        const modelResponseText = result.text();
        hideTyping();
        appendMessage('model', modelResponseText);

        // Update local history for completeness if using memory
        if (config.memoryEnabled) {
            chatHistory.push({ role: 'user', parts: [{ text }] });
            chatHistory.push({ role: 'model', parts: [{ text: modelResponseText }] });
        }

    } catch (error) {
        hideTyping();
        appendMessage('model', `*An error occurred:* ${error.message}`);
        console.error(error);
    } finally {
        botStatus.textContent = "Siap bercerita";
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
});

clearChatBtn.addEventListener('click', () => {
    chatHistory = [];
    chatLog.innerHTML = '';
    if (genAI) {
        initChatSession();
        appendMessage('model', "Riwayat obrolan dibersihkan. Sejarah mana lagi yang ingin kita telusuri hari ini?");
    } else {
        appendMessage('model', "Mohon masukkan API Key Gemini Anda terlebih dahulu.");
    }
});
