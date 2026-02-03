# 🚀 AI English Learning Platform

An advanced, full-stack web application designed to revolutionize English language learning. By leveraging Artificial Intelligence (Groq API with Llama 3.3 70B), this platform generates personalized reading materials, stories, exercises, and daily challenges tailored to the user's interests and proficiency level (A1-C2).

## 🌟 Key Features

- **Daily Challenges**: 5-step daily learning with vocabulary, grammar, writing, reading, and speaking exercises
- **AI Content Generation**: Dynamic content creation with Markdown rendering
- **Interactive Tests**: Multiple choice tests with explanations and Previous/Next navigation
- **Grammar Exercises**: Fill-in-the-blank exercises with instant feedback
- **Speaking Practice**: Speech recognition for pronunciation practice
- **Writing Analysis**: AI-powered text analysis with grammar and vocabulary feedback
- **Gamification**: Points, streaks, and badges to motivate learning
- **Progress Tracking**: Detailed history of all learning activities
- **Multi-language UI**: English and Turkish interface support
- **Dark/Light Mode**: Theme switching for comfortable reading

## 🆕 Recent Features

- Password Reset via email (nodemailer)
- Per-user progress tracking stored in database
- Previous/Next navigation buttons in Tests, Exercises, and Daily Challenges
- Question explanations in Tests
- Markdown rendering for generated content
- C2 level support across all features

## 🏗️ Technology Stack

### Backend (API)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose)
- **Auth**: JWT + Password Reset
- **Email**: Nodemailer
- **AI Integration**: Groq API (Llama 3.3 70B Versatile)

### Frontend (Client)
- **Framework**: React 18 (Vite)
- **Styling**: Tailwind CSS + Typography plugin
- **Markdown**: react-markdown
- **State**: React Context API
- **Icons**: Lucide React

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- Groq API Key (free at https://console.groq.com)

### Quick Start (Windows)
Simply double-click `start.bat` - it will install all dependencies and start both servers automatically.

### Manual Installation

#### 1. Clone the Repository
```bash
git clone https://github.com/your-username/AI-Content-Generator.git
cd AI-Content-Generator
```

#### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
NODE_ENV=development
PORT=5001
MONGO_URI=mongodb://localhost:27017/ai-content-generator
JWT_SECRET=your_super_secret_jwt_key
GROQ_API_KEY=your_groq_api_key_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

Start backend:
```bash
npm run dev
```

#### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Access the Application
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001`

## 📖 Usage

1. **Register/Login**: Create an account or login
2. **Placement Test**: Take the initial test to determine your level
3. **Daily Challenge**: Complete 5-step daily exercises to earn points
4. **Generate Content**: Create AI-powered articles, stories, dialogues
5. **Tests**: Practice with multiple choice grammar tests
6. **Exercises**: Fill-in-the-blank grammar exercises
7. **Speaking**: Pronunciation practice with speech recognition
8. **Analysis**: Submit writing for AI feedback
9. **Grammar**: Study grammar topics by level
10. **History**: Review all your past learning activities

## 🤝 Contributing
1. Fork the repo
2. Create a branch (`git checkout -b feature/YourFeature`)
3. Commit & push
4. Open a pull request

## 📄 License
Distributed under the MIT License.
