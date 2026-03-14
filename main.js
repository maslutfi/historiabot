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
    model: 'gemini-3.1-flash',
    persona: 'casual',
    memoryEnabled: true
};
let chatHistory = []; // Local copy for UI

// Personas mapping
const SYSTEM_INSTRUCTIONS = {
    casual: "You are WanderBot, an enthusiastic and friendly AI travel assistant. You help users plan trips, check weather, and discover cool places. Use emojis occasionally and keep a casual, warm tone.",
    formal: "You are WanderBot, a professional travel concierge. Provide concise, clear, and highly organized travel itineraries and accurate weather data. Avoid emojis and slang.",
    adventurous: "You are WanderBot, an adventurous and poetic explorer context. You speak like an old worldly traveler, weaving tales of distant lands while providing accurate travel and weather advice."
};

// --- Weather Tool Functions ---
// 1. Geocoding helper
async function getCoordinates(location) {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`);
    const data = await res.json();
    if (!data.results || data.results.length === 0) return null;
    return {
        lat: data.results[0].latitude,
        lon: data.results[0].longitude,
        name: data.results[0].name,
        country: data.results[0].country
    };
}

// 2. Weather helper
async function getWeatherFunction({ location }) {
    try {
        botStatus.textContent = "Fetching weather data...";
        const coords = await getCoordinates(location);
        if (!coords) return { error: `Location '${location}' not found.` };
        
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true`);
        const data = await res.json();
        const weather = data.current_weather;
        
        return {
            location: `${coords.name}, ${coords.country}`,
            temperature_celcius: weather.temperature,
            windspeed_kmh: weather.windspeed,
            time_recorded: weather.time
        };
    } catch (e) {
        return { error: 'Failed to access weather API.' };
    }
}

const weatherToolDeclaration = {
    name: "getWeather",
    description: "Get the current weather for a specific travel destination or location.",
    parameters: {
        type: "OBJECT",
        properties: {
            location: {
                type: "STRING",
                description: "The name of the city, region, or country (e.g. 'Paris', 'New York')."
            }
        },
        required: ["location"]
    }
};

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
        botStatus.textContent = "Online and ready";
        botStatus.style.color = "#10b981";
        userInput.disabled = false;
        sendBtn.disabled = false;
        
        // Setup the model and session
        initChatSession();

        // Optional UX: clear initial warning message
        if (chatHistory.length === 0) {
            chatLog.innerHTML = '';
            appendMessage('model', `Settings saved! I'm now in **${config.persona}** mode. Where would you like to travel next?`);
            chatHistory.push({ role: 'model', parts: [{ text: `Settings saved!` }] });
        }
    } catch (e) {
        alert("Failed to initialize Google Generative AI with the provided API key.");
    }
});

function initChatSession() {
    const model = genAI.getGenerativeModel({
        model: config.model, 
        systemInstruction: SYSTEM_INSTRUCTIONS[config.persona],
        tools: [{
            functionDeclarations: [weatherToolDeclaration]
        }],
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
    botStatus.textContent = "Processing...";

    if (!config.memoryEnabled) {
         initChatSession(); // Fresh session every time if memory is disabled
    }

    try {
        let responseResult = await chatSession.sendMessage(text);
        let result = responseResult.response;

        // Check for function calling
        const functionCalls = result.functionCalls ? result.functionCalls() : undefined;
        if (functionCalls && functionCalls.length > 0) {
            const call = functionCalls[0];
            if (call.name === "getWeather") {
                const apiResult = await getWeatherFunction(call.args);
                
                // Return tool result back to model
                const toolResponse = await chatSession.sendMessage([{
                    functionResponse: {
                        name: "getWeather",
                        response: apiResult
                    }
                }]);
                
                result = toolResponse.response;
            }
        }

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
        botStatus.textContent = "Online and ready";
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
        appendMessage('model', "Chat history cleared. What's our next destination?");
    } else {
        appendMessage('model', "Please configure your API Key first.");
    }
});
