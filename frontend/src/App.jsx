import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Send,
  LogOut,
  User,
  TrendingUp,
  Calendar,
  Award,
  Target,
  AlertCircle,
} from "lucide-react";

// TypeScript-like interfaces (using JSDoc for runtime)
/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 * @property {string} name
 * @property {string} role
 */

/**
 * @typedef {Object} InterviewConfig
 * @property {string} jobRole
 * @property {string} experienceLevel
 * @property {string} interviewType
 */

/**
 * @typedef {Object} Question
 * @property {number} questionNumber
 * @property {string} question
 * @property {string} [answer]
 * @property {Object} [evaluation]
 */

// Main App Component
export default function AIInterviewPlatform() {
  const [currentView, setCurrentView] = useState("login"); // login, dashboard, setup, interview, feedback, history
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [interviews, setInterviews] = useState([]);
  const [currentInterview, setCurrentInterview] = useState(null);
  const [config, setConfig] = useState({
    jobRole: "Full Stack Developer",
    experienceLevel: "3-5 years",
    interviewType: "Technical",
  });

  // Auto-login if token exists
  useEffect(() => {
    if (token && !user) {
      fetchCurrentUser();
    }
  }, [token]);

  const API_BASE = "http://localhost:5004/api";

  // API calls would go here (mocked for demonstration)
  const fetchCurrentUser = async () => {
    // Mock user fetch
    const mockUser = {
      id: "1",
      email: "demo@example.com",
      name: "Demo User",
      role: "candidate",
    };
    setUser(mockUser);
    setCurrentView("dashboard");
  };

  const login = async (email, password) => {
    // Mock login
    localStorage.setItem("token", "mock-token");
    setToken("mock-token");
    fetchCurrentUser();
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setCurrentView("login");
  };

  const startInterview = () => {
    // Mock interview start
    const mockInterview = {
      id: Date.now(),
      config: { ...config },
      questions: [],
      status: "in-progress",
      currentQuestionNumber: 1,
    };
    setCurrentInterview(mockInterview);
    setCurrentView("interview");
  };

  // View components
  const renderView = () => {
    switch (currentView) {
      case "login":
        return <LoginView onLogin={login} />;
      case "dashboard":
        return (
          <DashboardView
            user={user}
            onStartInterview={() => setCurrentView("setup")}
            onViewHistory={() => setCurrentView("history")}
            onLogout={logout}
          />
        );
      case "setup":
        return (
          <SetupView
            config={config}
            setConfig={setConfig}
            onStart={startInterview}
            onBack={() => setCurrentView("dashboard")}
          />
        );
      case "interview":
        return (
          <InterviewView
            interview={currentInterview}
            onComplete={() => setCurrentView("feedback")}
          />
        );
      case "feedback":
        return (
          <FeedbackView
            interview={currentInterview}
            onBackToDashboard={() => setCurrentView("dashboard")}
          />
        );
      case "history":
        return (
          <HistoryView
            interviews={interviews}
            onBack={() => setCurrentView("dashboard")}
            onViewDetails={(id) => setCurrentView("feedback")}
          />
        );
      default:
        return <LoginView onLogin={login} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {renderView()}
    </div>
  );
}

// Login View
function LoginView({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl mb-4 shadow-lg shadow-emerald-500/20">
              <Target className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">InterviewAI</h1>
            <p className="text-slate-400">
              Master your interview skills with AI
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="Enter your name"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-emerald-500/30 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {isRegister ? "Create Account" : "Sign In"}
            </button>

            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="w-full text-sm text-slate-400 hover:text-emerald-400 transition-colors"
            >
              {isRegister
                ? "Already have an account? Sign in"
                : "Don't have an account? Register"}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-sm mt-6">
          Demo mode: Use any email and password to continue
        </p>
      </div>
    </div>
  );
}

// Dashboard View
function DashboardView({ user, onStartInterview, onViewHistory, onLogout }) {
  const stats = {
    totalInterviews: 12,
    averageScore: 7.8,
    strongestArea: "Communication",
    recentImprovement: "+12%",
  };

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Welcome back, {user?.name}
            </h1>
            <p className="text-slate-400">Ready to ace your next interview?</p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<Calendar className="w-6 h-6" />}
            label="Total Interviews"
            value={stats.totalInterviews}
            color="from-blue-500 to-cyan-600"
          />
          <StatCard
            icon={<Award className="w-6 h-6" />}
            label="Average Score"
            value={stats.averageScore}
            color="from-emerald-500 to-teal-600"
          />
          <StatCard
            icon={<Target className="w-6 h-6" />}
            label="Strongest Area"
            value={stats.strongestArea}
            color="from-purple-500 to-pink-600"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6" />}
            label="Improvement"
            value={stats.recentImprovement}
            color="from-amber-500 to-orange-600"
          />
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ActionCard
            title="Start New Interview"
            description="Practice with AI-powered mock interviews tailored to your experience level"
            icon={<Target className="w-8 h-8" />}
            onClick={onStartInterview}
            color="from-emerald-500 to-teal-600"
          />
          <ActionCard
            title="View History"
            description="Review past interviews, feedback, and track your progress over time"
            icon={<Calendar className="w-8 h-8" />}
            onClick={onViewHistory}
            color="from-blue-500 to-cyan-600"
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6">
      <div
        className={`inline-flex p-3 bg-gradient-to-br ${color} rounded-xl mb-4 shadow-lg`}
      >
        {icon}
      </div>
      <p className="text-slate-400 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

function ActionCard({ title, description, icon, onClick, color }) {
  return (
    <button
      onClick={onClick}
      className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 text-left hover:border-emerald-500/50 transition-all group"
    >
      <div
        className={`inline-flex p-4 bg-gradient-to-br ${color} rounded-2xl mb-4 shadow-lg group-hover:shadow-2xl transition-all`}
      >
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
      <p className="text-slate-400">{description}</p>
    </button>
  );
}

// Setup View
function SetupView({ config, setConfig, onStart, onBack }) {
  const jobRoles = [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Mobile Developer",
    "DevOps Engineer",
    "Data Engineer",
    "Data Scientist",
    "Machine Learning Engineer",
    "QA Engineer",
    "Product Manager",
    "UI/UX Designer",
  ];

  const experienceLevels = ["Fresher", "1-3 years", "3-5 years", "5+ years"];
  const interviewTypes = ["Technical", "HR", "Behavioral"];

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-3xl font-bold text-white mb-2">
            Setup Your Interview
          </h2>
          <p className="text-slate-400 mb-8">
            Customize your interview experience
          </p>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Job Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                {jobRoles.map((role) => (
                  <button
                    key={role}
                    onClick={() => setConfig({ ...config, jobRole: role })}
                    className={`px-4 py-3 rounded-xl border transition-all text-left ${
                      config.jobRole === role
                        ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                        : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Experience Level
              </label>
              <div className="grid grid-cols-4 gap-3">
                {experienceLevels.map((level) => (
                  <button
                    key={level}
                    onClick={() =>
                      setConfig({ ...config, experienceLevel: level })
                    }
                    className={`px-4 py-3 rounded-xl border transition-all ${
                      config.experienceLevel === level
                        ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                        : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Interview Type
              </label>
              <div className="grid grid-cols-3 gap-3">
                {interviewTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() =>
                      setConfig({ ...config, interviewType: type })
                    }
                    className={`px-4 py-3 rounded-xl border transition-all ${
                      config.interviewType === type
                        ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                        : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <button
              onClick={onBack}
              className="flex-1 py-3 bg-slate-800/50 border border-slate-700 text-slate-300 rounded-xl font-semibold hover:bg-slate-800 transition-all"
            >
              Back
            </button>
            <button
              onClick={onStart}
              className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-emerald-500/30 transition-all transform hover:scale-[1.02]"
            >
              Start Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Interview View
function InterviewView({ interview, onComplete }) {
  const [currentQuestion, setCurrentQuestion] = useState(
    "Can you explain the difference between REST and GraphQL APIs, and when you would choose one over the other?",
  );
  const [answer, setAnswer] = useState("");
  const [questionNumber, setQuestionNumber] = useState(1);
  const [isRecording, setIsRecording] = useState(false);
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const totalQuestions = 8;

  const handleSubmitAnswer = () => {
    // Mock evaluation
    const mockEval = {
      technicalScore: 7,
      clarityScore: 8,
      communicationScore: 8,
      feedback:
        "Good understanding of both technologies. Consider mentioning specific use cases and performance implications.",
      strengths: ["Clear explanation", "Good examples"],
      weaknesses: ["Could add more depth on caching strategies"],
    };
    setEvaluation(mockEval);
    setShowEvaluation(true);

    setTimeout(() => {
      if (questionNumber < totalQuestions) {
        setQuestionNumber(questionNumber + 1);
        setCurrentQuestion(
          "How would you optimize a React application for performance?",
        );
        setAnswer("");
        setShowEvaluation(false);
        setEvaluation(null);
      } else {
        onComplete();
      }
    }, 5000);
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // Voice recording logic would go here
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">
              Question {questionNumber} of {totalQuestions}
            </span>
            <span className="text-slate-400 text-sm">
              {Math.round((questionNumber / totalQuestions) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500"
              style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 mb-6 shadow-2xl">
          <div className="flex items-start gap-4 mb-6">
            <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg">
              Q{questionNumber}
            </div>
            <div className="flex-1">
              <p className="text-xl text-white leading-relaxed">
                {currentQuestion}
              </p>
            </div>
          </div>

          {/* Answer Input */}
          {!showEvaluation && (
            <>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full h-48 px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"
              />

              <div className="flex items-center gap-4 mt-4">
                <button
                  onClick={toggleRecording}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
                    isRecording
                      ? "bg-red-500/20 border-red-500 text-red-400"
                      : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {isRecording ? (
                    <Mic className="w-4 h-4 animate-pulse" />
                  ) : (
                    <MicOff className="w-4 h-4" />
                  )}
                  {isRecording ? "Recording..." : "Voice Input"}
                </button>

                <button
                  onClick={handleSubmitAnswer}
                  disabled={!answer.trim()}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-emerald-500/30 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  <Send className="w-4 h-4" />
                  Submit Answer
                </button>
              </div>
            </>
          )}

          {/* Evaluation Feedback */}
          {showEvaluation && evaluation && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-3 gap-4">
                <ScoreCard
                  label="Technical"
                  score={evaluation.technicalScore}
                />
                <ScoreCard label="Clarity" score={evaluation.clarityScore} />
                <ScoreCard
                  label="Communication"
                  score={evaluation.communicationScore}
                />
              </div>

              <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-slate-300 mb-2">
                  Feedback
                </h4>
                <p className="text-slate-400">{evaluation.feedback}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-emerald-400 mb-2">
                    Strengths
                  </h4>
                  <ul className="space-y-1">
                    {evaluation.strengths.map((strength, i) => (
                      <li key={i} className="text-sm text-emerald-300">
                        • {strength}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-amber-400 mb-2">
                    Areas to Improve
                  </h4>
                  <ul className="space-y-1">
                    {evaluation.weaknesses.map((weakness, i) => (
                      <li key={i} className="text-sm text-amber-300">
                        • {weakness}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="text-center text-slate-500 text-sm">
                Next question loading...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ScoreCard({ label, score }) {
  const percentage = (score / 10) * 100;
  const getColor = (score) => {
    if (score >= 8) return "from-emerald-500 to-teal-600";
    if (score >= 6) return "from-blue-500 to-cyan-600";
    if (score >= 4) return "from-amber-500 to-orange-600";
    return "from-red-500 to-pink-600";
  };

  return (
    <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-slate-300">{label}</span>
        <span className="text-2xl font-bold text-white">{score}/10</span>
      </div>
      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${getColor(score)} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// Feedback View
function FeedbackView({ interview, onBackToDashboard }) {
  const mockFeedback = {
    overallScore: {
      technical: 7.5,
      clarity: 7.8,
      communication: 8.2,
      overall: 7.8,
    },
    strengths: [
      "Strong grasp of fundamental concepts",
      "Clear communication style",
      "Good use of real-world examples",
      "Professional demeanor throughout",
    ],
    weaknesses: [
      "Could provide more depth on scalability topics",
      "Sometimes misses edge cases",
      "Limited discussion of performance optimization",
    ],
    improvementSuggestions: [
      "Study advanced caching strategies for APIs",
      "Practice explaining performance trade-offs",
      "Review scalability patterns for distributed systems",
      "Deep dive into system design patterns",
      "Practice behavioral interview questions",
    ],
    summary:
      "Strong intermediate-level performance with good fundamentals and clear communication. Focus on deepening knowledge in system design and scalability patterns to reach senior level.",
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl mb-4 shadow-2xl shadow-emerald-500/30">
            <Award className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Interview Complete!
          </h1>
          <p className="text-slate-400 text-lg">
            Here's your detailed performance report
          </p>
        </div>

        {/* Overall Score Card */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 mb-6">
          <div className="text-center mb-6">
            <div className="inline-block">
              <div className="text-6xl font-bold text-white mb-2">
                {mockFeedback.overallScore.overall}
              </div>
              <div className="text-slate-400">Overall Score</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">
                {mockFeedback.overallScore.technical}
              </div>
              <div className="text-sm text-slate-400">Technical</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">
                {mockFeedback.overallScore.clarity}
              </div>
              <div className="text-sm text-slate-400">Clarity</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">
                {mockFeedback.overallScore.communication}
              </div>
              <div className="text-sm text-slate-400">Communication</div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 mb-6">
          <h3 className="text-xl font-bold text-white mb-3">
            Performance Summary
          </h3>
          <p className="text-slate-300 leading-relaxed">
            {mockFeedback.summary}
          </p>
        </div>

        {/* Strengths and Weaknesses */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-emerald-400 mb-4">
              Strengths
            </h3>
            <ul className="space-y-3">
              {mockFeedback.strengths.map((strength, i) => (
                <li key={i} className="flex items-start gap-2 text-emerald-300">
                  <span className="text-emerald-500 mt-1">✓</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-amber-400 mb-4">
              Areas to Improve
            </h3>
            <ul className="space-y-3">
              {mockFeedback.weaknesses.map((weakness, i) => (
                <li key={i} className="flex items-start gap-2 text-amber-300">
                  <span className="text-amber-500 mt-1">→</span>
                  <span>{weakness}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Improvement Suggestions */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 mb-6">
          <h3 className="text-xl font-bold text-white mb-4">Next Steps</h3>
          <div className="space-y-2">
            {mockFeedback.improvementSuggestions.map((suggestion, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 bg-slate-800/50 rounded-xl"
              >
                <div className="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                  {i + 1}
                </div>
                <p className="text-slate-300">{suggestion}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onBackToDashboard}
          className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-emerald-500/30 transition-all transform hover:scale-[1.02]"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

// History View
function HistoryView({ interviews, onBack, onViewDetails }) {
  const mockHistory = [
    {
      id: 1,
      config: {
        jobRole: "Full Stack Developer",
        experienceLevel: "3-5 years",
        interviewType: "Technical",
      },
      score: 7.8,
      date: "2024-02-01",
      status: "completed",
    },
    {
      id: 2,
      config: {
        jobRole: "Backend Developer",
        experienceLevel: "3-5 years",
        interviewType: "Technical",
      },
      score: 8.2,
      date: "2024-01-28",
      status: "completed",
    },
    {
      id: 3,
      config: {
        jobRole: "Full Stack Developer",
        experienceLevel: "3-5 years",
        interviewType: "Behavioral",
      },
      score: 7.5,
      date: "2024-01-25",
      status: "completed",
    },
  ];

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Interview History
            </h1>
            <p className="text-slate-400">
              Review your past interviews and track progress
            </p>
          </div>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-slate-800/50 border border-slate-700 text-slate-300 rounded-xl font-semibold hover:bg-slate-800 transition-all"
          >
            Back
          </button>
        </div>

        <div className="space-y-4">
          {mockHistory.map((interview) => (
            <div
              key={interview.id}
              className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 hover:border-emerald-500/50 transition-all cursor-pointer"
              onClick={() => onViewDetails(interview.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-white">
                      {interview.config.jobRole}
                    </h3>
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-sm rounded-full">
                      {interview.config.interviewType}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span>{interview.config.experienceLevel}</span>
                    <span>•</span>
                    <span>{interview.date}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-white mb-1">
                    {interview.score}
                  </div>
                  <div className="text-sm text-slate-400">Overall Score</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
