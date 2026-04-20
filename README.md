# StudyGenie AI — Adaptive Learning Assistant

> **An intelligent, AI-powered study companion built with React and Google Gemini API**

![StudyGenie AI](https://img.shields.io/badge/Powered_by-Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)

---

## 🎯 Chosen Vertical

**Education & Learning Assistant** — A smart, dynamic study assistant that helps students learn, practice, and plan their studies using AI.

---

## 🧠 Approach & Logic

### Problem
Students need personalized, on-demand study tools that adapt to their learning style. Traditional study methods are one-size-fits-all — static textbooks, generic flashcards, and fixed schedules don't adapt to individual needs.

### Solution
StudyGenie AI is a **6-in-1 adaptive learning platform** powered by Google Gemini that provides:

1. **AI Tutor Chat** — Natural conversation with a patient, Socratic AI tutor that explains concepts at your level
2. **Quiz Engine** — AI-generated quizzes on any topic with configurable difficulty, instant grading, and explanations
3. **Flashcard Generator** — Create study flashcard decks from any topic with terms, definitions, and memory aids
4. **Smart Summarizer** — Paste notes or text and get structured, hierarchical summaries with key takeaways
5. **Study Planner** — AI creates personalized day-by-day study schedules based on subjects, priorities, and available time
6. **Progress Dashboard** — Track streaks, quiz scores, topics studied, and overall learning activity

### Design Decisions
- **Client-side only**: No backend server needed — all API calls go directly to Google's Gemini endpoint
- **Local persistence**: All user data (chat history, flashcard decks, stats, streaks) stored in `localStorage`
- **Progressive UX**: Users can explore the landing page without an API key, then set one up to access tools
- **Structured AI outputs**: Quiz and flashcard generation uses strict JSON schemas for reliable parsing
- **Adaptive prompts**: Each tool has tailored system instructions that guide Gemini's behavior for optimal educational results

---

## 🔧 How the Solution Works

### Architecture
```
┌──────────────┐     ┌───────────────────┐     ┌────────────────────┐
│  React UI    │ ──▶ │  Gemini Service   │ ──▶ │  Google Gemini API │
│  (Vite SPA)  │ ◀── │  (REST Client)    │ ◀── │  (2.0 Flash)       │
└──────────────┘     └───────────────────┘     └────────────────────┘
       │
       ▼
┌──────────────┐
│ localStorage │  ← Chat history, flashcard decks, quiz scores, streaks
└──────────────┘
```

### Tech Stack
| Layer | Technology |
|-------|-----------|
| **Framework** | React 19 + Vite 6 |
| **AI Engine** | Google Gemini 2.0 Flash (REST API) |
| **Styling** | Vanilla CSS with custom design system |
| **Icons** | Lucide React |
| **Markdown** | react-markdown |
| **Storage** | localStorage (client-side persistence) |
| **Fonts** | Google Fonts (Inter, JetBrains Mono) |

### Google Services Integration
1. **Google Gemini API** — Core AI engine powering all 5 learning tools (chat, quiz, flashcards, summarizer, planner)
2. **Google Fonts** — Inter for UI typography, JetBrains Mono for code blocks
3. **Google AI Studio** — Free API key provisioning for zero-cost access

### Key Features
- 🤖 **Conversational AI Tutor** with chat history and Socratic teaching approach
- 🧠 **Adaptive Quiz Generation** with Easy/Medium/Hard difficulty and auto-grading
- 📚 **3D Flip Flashcards** with save/load deck persistence
- 📝 **Structured Note Summarization** with markdown-rendered output
- 📅 **Personalized Study Schedules** with Pomodoro-style break management
- 📊 **Learning Dashboard** with streak tracking, score analytics, and topic clouds
- 🌙 **Premium Dark Theme** with glassmorphism effects and smooth animations
- 📱 **Fully Responsive** — works on desktop, tablet, and mobile
- ♿ **Accessible** — keyboard navigation, ARIA labels, focus management

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- A free Google AI API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd studygenie-ai

# Install dependencies
npm install

# Create .env file with your API key
echo "VITE_GEMINI_API_KEY=your_api_key_here" > .env

# Start development server
npm run dev
```

### Usage
1. Open the app in your browser (default: `http://localhost:5173`)
2. The landing page showcases all available tools
3. Click "Start Learning" to begin using any tool
4. Your progress, chat history, and flashcard decks are automatically saved

---

## 📁 Project Structure

```
src/
├── main.jsx              # App entry point
├── App.jsx               # Root component with page routing
├── index.css             # Design system & global styles
├── context/
│   └── AppContext.jsx    # Global state management
├── services/
│   └── gemini.js         # Gemini API service layer
├── utils/
│   └── storage.js        # localStorage utilities & stat tracking
├── components/
│   ├── Sidebar.jsx       # Navigation sidebar
│   └── ApiKeyModal.jsx   # API key setup dialog
├── pages/
│   ├── Landing.jsx       # Marketing landing page
│   ├── ChatTutor.jsx     # AI tutoring chat interface
│   ├── QuizEngine.jsx    # Quiz generation & taking
│   ├── FlashCards.jsx    # Flashcard decks with flip animation
│   ├── Summarizer.jsx    # Note summarization tool
│   ├── StudyPlanner.jsx  # Study schedule generator
│   └── Dashboard.jsx     # Progress & analytics dashboard
└── styles/
    ├── app.css           # Layout styles
    ├── sidebar.css       # Sidebar styles
    ├── modal.css         # Modal styles
    ├── landing.css       # Landing page styles
    ├── chat.css          # Chat tutor styles
    ├── quiz.css          # Quiz engine styles
    ├── flashcards.css    # Flashcard styles
    ├── summarizer.css    # Summarizer styles
    ├── planner.css       # Planner styles
    └── dashboard.css     # Dashboard styles
```

---

## 🔒 Assumptions

1. Users have access to a free Google AI API key (available at no cost from Google AI Studio)
2. Modern browser with `localStorage` support (Chrome, Firefox, Edge, Safari)
3. Internet connection required for AI features (Gemini API calls)
4. The app is designed for individual student use, not classroom management
5. API key is stored locally in the browser and never transmitted to any server other than Google's

---

## 📄 License

This project was built for the BIC Challenge — educational purposes.
