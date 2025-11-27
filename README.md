# Aru's Gym - AI Receptionist (Rita)

<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

## About

**Aru's Gym** is an AI-powered virtual receptionist application for a fitness center located in Hyderabad, India. The application features **Rita**, an intelligent conversational AI assistant built with Google's Gemini API that can interact with potential and existing gym members through both **voice** and **text chat** interfaces.

Rita handles common receptionist tasks including:
- 🎯 **Lead Qualification** - Understanding fitness goals and recommending appropriate plans
- 📅 **Booking Assistance** - Scheduling gym tours and consultations
- 💰 **Pricing Information** - Explaining membership plans and promotions
- ❓ **FAQ Handling** - Answering questions about facilities, hours, and services
- 🌐 **Multilingual Support** - Communicating in English, Hindi, Tamil, Telugu, Bengali, and Punjabi

## System Architecture

```mermaid
flowchart TB
    subgraph Client["🖥️ Browser Client"]
        UI["Angular 19 App"]
        AudioIn["🎤 Microphone Input"]
        AudioOut["🔊 Speaker Output"]
    end

    subgraph Components["📦 Angular Components"]
        AppComp["App Component"]
        RitaWidget["Rita Widget Component"]
        ApiService["API Config Service"]
    end

    subgraph AudioProcessing["🎵 Web Audio API"]
        InputCtx["Input AudioContext\n(16kHz Sample Rate)"]
        OutputCtx["Output AudioContext\n(24kHz Sample Rate)"]
        ScriptProc["ScriptProcessor\n(Audio Capture)"]
    end

    subgraph GeminiAPI["☁️ Google Gemini API"]
        LiveAPI["Gemini Live API\n(Voice Mode)\ngemini-2.5-flash-native-audio"]
        ChatAPI["Gemini Chat API\n(Text Mode)\ngemini-2.5-flash"]
    end

    subgraph Config["⚙️ Configuration"]
        EnvFile[".env File\n(GEMINI_API_KEY)"]
        InjectScript["inject-env.js"]
        IndexHTML["index.html\n(window.GEMINI_API_KEY)"]
    end

    %% User Interactions
    User((👤 User)) --> |"Speaks"| AudioIn
    User --> |"Types"| UI
    AudioOut --> |"Plays Response"| User
    UI --> |"Shows Messages"| User

    %% Audio Flow
    AudioIn --> InputCtx
    InputCtx --> ScriptProc
    ScriptProc --> |"PCM Audio\nBase64 Encoded"| LiveAPI
    LiveAPI --> |"Audio Response\nBase64 Encoded"| OutputCtx
    OutputCtx --> AudioOut

    %% Chat Flow
    UI --> RitaWidget
    RitaWidget --> |"Text Message"| ChatAPI
    ChatAPI --> |"Streaming Response"| RitaWidget

    %% Component Structure
    AppComp --> RitaWidget
    RitaWidget --> ApiService
    ApiService --> |"Get API Key"| IndexHTML

    %% Config Flow
    EnvFile --> |"npm start"| InjectScript
    InjectScript --> |"Injects Key"| IndexHTML

    %% Styling
    classDef client fill:#e1f5fe,stroke:#01579b
    classDef api fill:#fff3e0,stroke:#e65100
    classDef audio fill:#f3e5f5,stroke:#7b1fa2
    classDef config fill:#e8f5e9,stroke:#2e7d32

    class Client,UI,AudioIn,AudioOut client
    class GeminiAPI,LiveAPI,ChatAPI api
    class AudioProcessing,InputCtx,OutputCtx,ScriptProc audio
    class Config,EnvFile,InjectScript,IndexHTML config
```

## Data Flow

```mermaid
sequenceDiagram
    participant U as 👤 User
    participant R as 🤖 Rita Widget
    participant A as 🎵 Audio API
    participant G as ☁️ Gemini API

    Note over U,G: Voice Mode Flow
    U->>R: Clicks "Start Voice"
    R->>A: Initialize AudioContext (16kHz in, 24kHz out)
    R->>G: Connect to Gemini Live API
    G-->>R: Connection Established
    
    loop Real-time Conversation
        U->>A: Speaks into Microphone
        A->>R: Capture PCM Audio
        R->>G: Send Base64 Audio Chunks
        G->>R: Stream Audio Response
        R->>A: Decode & Queue Audio
        A->>U: Play Response
    end

    Note over U,G: Chat Mode Flow
    U->>R: Types Message
    R->>G: sendMessageStream()
    G-->>R: Stream Text Response
    R->>U: Display Message
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend Framework** | Angular 19 (Standalone Components) |
| **Language** | TypeScript 5.6 |
| **Styling** | Tailwind CSS 3.4 |
| **AI/ML** | Google Gemini API (@google/genai) |
| **Voice Processing** | Web Audio API |
| **Build Tool** | Angular CLI / esbuild |

## Quick Start

### Prerequisites
- Node.js 18+
- Google Gemini API Key

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/arus-gym-hyderabad.git
cd arus-gym-hyderabad

# Install dependencies
npm install

# Create .env file with your API key
echo "GEMINI_API_KEY=your_api_key_here" > .env

# Start development server
npm start
```

The app will be available at `http://localhost:4200`

### Build for Production

```bash
npm run build
```

Output will be in the `dist/arus-gym` folder.

## Project Structure

```
arus-gym-hyderabad/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── rita-widget.component.ts    # Main AI widget
│   │   │   ├── rita-widget.component.html  # Widget template
│   │   │   └── rita-widget.component.css   # Widget styles
│   │   ├── models/
│   │   │   └── types.ts                    # TypeScript interfaces
│   │   ├── services/
│   │   │   └── api-config.service.ts       # API key management
│   │   ├── utils/
│   │   │   └── audioUtils.ts               # Audio encoding/decoding
│   │   ├── app.component.ts
│   │   └── app.component.html
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── .env                    # API key (not committed)
├── inject-env.js           # Injects .env into index.html
├── angular.json
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## Features

### 🎙️ Voice Mode
- Real-time bidirectional audio streaming
- Automatic speech detection (start/end)
- Low-latency responses (~500ms after speech ends)
- Natural conversation flow with interruption support

### 💬 Chat Mode
- Text-based conversation with streaming responses
- Message history display
- Smooth typing animation



## License

MIT License - Feel free to use this project for your own gym or fitness center!
