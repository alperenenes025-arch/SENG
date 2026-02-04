# 🚀 AI English Learning App - Team Roles

## 👤 Person 1: Authentication & Security

**Responsibilities:**
- User registration and login system
- JWT token authentication
- Security (bcrypt password hashing)
- Auth middleware

**Files:** `authController.js`, `authMiddleware.js`, `User.js`, `LoginPage.jsx`, `RegisterPage.jsx`, `AuthContext.jsx`

---

## 👤 Person 2: User Profile & Account Management

**Responsibilities:**
- Password reset via email
- Profile management
- Interests selection
- Email utilities

**Files:** `ForgotPassword.jsx`, `ResetPassword.jsx`, `Profile.jsx`, `SelectInterests.jsx`, `sendEmail.js`

---

## 👤 Person 3: AI Integration & Content Generation

**Responsibilities:**
- Groq API integration (Llama 3.3 70B model)
- AI-powered content generation (stories, articles, dialogues)
- Text analysis and grammar checking
- Content history management

**Files:** `gemini.js`, `contentController.js`, `textAnalysisController.js`, `contentService.js`, `translationService.js`, `TextAnalysis.jsx`, `History.jsx`, `Content.js`

---

## 👤 Person 4: Exercises & Daily Challenges

**Responsibilities:**
- Exercise system (multiple choice, fill-in-the-blank, matching, click-fill)
- Daily challenges with 6 exercise types
- Speaking and pronunciation practice
- Grammar exercises

**Files:** `exerciseController.js`, `dailyChallengeController.js`, `Exercise.js`, `DailyChallenge.js`, `Exercises.jsx`, `DailyChallenge.jsx`, `Grammar.jsx`, `Speaking.jsx`, `Pronunciation.jsx`

---

## 👤 Person 5: Tests & Gamification

**Responsibilities:**
- Test modules and placement tests
- XP and streak system
- Achievements and badges
- Leaderboard
- Gamification settings

**Files:** `testController.js`, `gamification.js`, `Test.js`, `GamificationSettings.js`, `Tests.jsx`, `PlacementTest.jsx`

---

## 👤 Person 6: Dashboard, Progress & UI

**Responsibilities:**
- Main dashboard with daily summary
- Progress tracking and statistics
- Notification system
- Community features and sharing
- Theme (dark/light) and language management
- Navigation and landing page

**Files:** `progressController.js`, `notificationController.js`, `shareController.js`, `progressService.js`, `Dashboard.jsx`, `Progress.jsx`, `Community.jsx`, `LandingPage.jsx`, `Navbar.jsx`, `ThemeContext.jsx`, `LanguageContext.jsx`, `Notification.js`, `Share.js`, `Progress.js`

---

## 🔗 Shared Files (All Team Members)
- `App.jsx` - Main routing
- `api.js` - API calls
- `config/index.js` - Configuration
- `db.js` - Database connection
- `server.js` - Express server setup
- `index.css` - Global styles
