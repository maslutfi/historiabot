# WanderBot - AI Travel Planner

WanderBot is a dynamic, intelligent travel assistant designed to help you plan your next adventure, provide insightful destination recommendations, and check real-time weather using Open-Meteo.

Built with **Vite**, **Vanilla JS**, and the **Google Generative AI SDK**.

## Features

- **Conversational Travel Concierge**: A chatbot powered by Google's latest Gemini models (gemini-3.1-pro/flash, gemini-3.0, gemini-2.5, gemini-2.0).
- **Dynamic Context Memory**: Toggle whether the AI remembers the past steps in your itinerary planning.
- **Customizable Persona**: Switch between *Casual*, *Formal*, and *Adventurous* conversational styles.
- **Real-time API Integration (Function Calling)**: Seamless integration with `open-meteo` and `geocoding-api` to pull live weather and coordinate data based on the AI's autonomous tool invocations.
- **Stunning UI**: Modern glassmorphism design with responsive behaviors, loading states, and dark mode optimizations.

## Getting Started

### Prerequisites
- Node.js (v18+)
- A Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### Installation

1. Clone this repository (or copy the contents).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### Usage

1. Open the application in your browser.
2. Provide your **Gemini API Key** in the settings sidebar.
3. Choose your preferred Language Style (Persona) and hit "Save Configuration".
4. Say hello to WanderBot and start planning your next journey!

## Technical Specifications

- Structure: HTML5
- Styling: Custom Vanilla CSS with CSS Variables and Flexbox Layout.
- Logic: Vanilla JavaScript (ES Modules). No heavy UI frameworks.
- AI Logic: Uses `@google/generative-ai` with `systemInstruction` and `tools` features.

## Deliverables Met for Final Project
- AI-based Chatbot (NLP/LLM).
- Examples of parameters: configurable language style, memory, external Open-Meteo API.
- Included Github compatibility setup.
