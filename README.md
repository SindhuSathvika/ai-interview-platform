# AI Interview Platform - Production MVP

A sophisticated AI-powered interview preparation platform with real-time evaluation, adaptive questioning, and comprehensive feedback.

## 🎯 Core Features

- **User Authentication**: Email/password + Google OAuth
- **Interview Setup**: Job role, experience level, interview type selection
- **AI Interviewer**: Adaptive, conversational interview experience
- **Multi-modal Input**: Text + optional voice input
- **Real-time Evaluation**: Technical correctness, clarity, communication
- **Session History**: Review past interviews and feedback
- **Detailed Reports**: Strengths, weaknesses, model answers, improvement tips

## 🏗️ Tech Stack

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS
- Zustand (state management)
- React Router
- Framer Motion (animations)

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- Passport.js (OAuth)

**AI:**
- Anthropic Claude API (primary)
- OpenAI API (fallback)

## 📁 Project Structure

```
ai-interview-platform/
├── frontend/                 # React TypeScript application
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── store/           # Zustand state management
│   │   ├── services/        # API services
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Utility functions
│   ├── package.json
│   └── tsconfig.json
├── backend/                  # Node.js Express API
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Express middleware
│   │   ├── services/        # Business logic
│   │   └── utils/           # Utility functions
│   ├── package.json
│   └── tsconfig.json
├── docs/                     # Documentation
│   ├── API.md
│   ├── DATABASE.md
│   └── PROMPTS.md
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB 6+
- Anthropic API key
- Google OAuth credentials (optional)

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Setup

**Backend (.env):**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-interview-platform
JWT_SECRET=your-secret-key-here
JWT_EXPIRE=7d

# AI APIs
ANTHROPIC_API_KEY=your-anthropic-key
OPENAI_API_KEY=your-openai-key

# OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# CORS
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env):**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
```

### 3. Database Setup

```bash
# Start MongoDB
mongod --dbpath /path/to/your/db

# The app will auto-create collections on first run
```

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

Visit: `http://localhost:3000`

## 📊 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String,
  password: String (hashed),
  name: String,
  authProvider: 'local' | 'google',
  googleId: String,
  role: 'candidate',
  createdAt: Date,
  updatedAt: Date
}
```

### InterviewSessions Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  config: {
    jobRole: String,
    experienceLevel: String,
    interviewType: String
  },
  questions: [{
    questionNumber: Number,
    question: String,
    answer: String,
    evaluation: {
      technicalScore: Number,
      clarityScore: Number,
      communicationScore: Number,
      feedback: String
    },
    timestamp: Date
  }],
  overallFeedback: {
    strengths: [String],
    weaknesses: [String],
    modelAnswers: [{
      question: String,
      modelAnswer: String
    }],
    improvementSuggestions: [String],
    overallScore: Number
  },
  status: 'in-progress' | 'completed',
  startedAt: Date,
  completedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔌 API Routes

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/google` - Initiate Google OAuth
- `GET /api/auth/google/callback` - Google OAuth callback
- `GET /api/auth/me` - Get current user

### Interviews
- `POST /api/interviews` - Create new interview session
- `GET /api/interviews` - Get user's interview history
- `GET /api/interviews/:id` - Get specific interview
- `POST /api/interviews/:id/question` - Get next question
- `POST /api/interviews/:id/answer` - Submit answer
- `POST /api/interviews/:id/complete` - Complete interview

## 🤖 AI Prompt Engineering

### Interviewer Agent
- Maintains professional, slightly challenging tone
- Asks contextual follow-up questions
- Adapts difficulty based on experience level
- Never reveals scores during interview

### Evaluator Agent
- Scores on 3 dimensions (0-10 scale)
- Provides constructive, specific feedback
- Generates model answers
- Suggests concrete improvements

See `docs/PROMPTS.md` for complete prompt templates.

## 🎨 UI/UX Features

- **Clean Interview Interface**: Chat-style, distraction-free
- **Progress Tracking**: Visual question counter
- **Voice Input**: Browser speech-to-text integration
- **Professional Reports**: Detailed feedback screens
- **Responsive Design**: Mobile-friendly

## 🔒 Security Features

- Bcrypt password hashing
- JWT token authentication
- HTTP-only cookies
- CORS protection
- Rate limiting
- Input validation & sanitization

## 📈 Performance Optimizations

- Database indexing on userId, sessionId
- API response caching
- Lazy loading components
- Debounced API calls
- Optimistic UI updates

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📦 Production Deployment

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Serve build/ folder with your preferred hosting
```

### Environment Variables
Ensure all production environment variables are set with secure values.

## 🛠️ Development Tools

- ESLint + Prettier (code formatting)
- TypeScript strict mode
- Husky (pre-commit hooks)
- MongoDB Compass (database GUI)

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📧 Support

For issues and questions, please open a GitHub issue.

---

Built with ❤️ for better interview preparation
