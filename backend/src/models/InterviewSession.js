const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionNumber: {
    type: Number,
    required: true,
  },
  question: {
    type: String,
    required: true,
  },
  answer: {
    type: String,
  },
  answerMethod: {
    type: String,
    enum: ['text', 'voice'],
    default: 'text',
  },
  evaluation: {
    technicalScore: {
      type: Number,
      min: 0,
      max: 10,
    },
    clarityScore: {
      type: Number,
      min: 0,
      max: 10,
    },
    communicationScore: {
      type: Number,
      min: 0,
      max: 10,
    },
    feedback: String,
    strengths: [String],
    weaknesses: [String],
  },
  followUpContext: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
  timeTaken: {
    type: Number, // in seconds
  },
});

const modelAnswerSchema = new mongoose.Schema({
  question: String,
  modelAnswer: String,
  keyPoints: [String],
});

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    config: {
      jobRole: {
        type: String,
        required: true,
        enum: [
          'Frontend Developer',
          'Backend Developer',
          'Full Stack Developer',
          'Mobile Developer',
          'DevOps Engineer',
          'Data Engineer',
          'Data Scientist',
          'Machine Learning Engineer',
          'QA Engineer',
          'Product Manager',
          'UI/UX Designer',
        ],
      },
      experienceLevel: {
        type: String,
        required: true,
        enum: ['Fresher', '1-3 years', '3-5 years', '5+ years'],
      },
      interviewType: {
        type: String,
        required: true,
        enum: ['Technical', 'HR', 'Behavioral'],
      },
      difficulty: {
        type: String,
        enum: ['foundational', 'standard', 'challenging'],
        default: 'standard',
      },
    },
    questions: [questionSchema],
    overallFeedback: {
      strengths: [String],
      weaknesses: [String],
      modelAnswers: [modelAnswerSchema],
      improvementSuggestions: [String],
      overallScore: {
        technical: Number,
        clarity: Number,
        communication: Number,
        overall: Number,
      },
      summary: String,
      nextSteps: [String],
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned'],
      default: 'in-progress',
      index: true,
    },
    metadata: {
      totalQuestions: {
        type: Number,
        default: 0,
      },
      questionsAnswered: {
        type: Number,
        default: 0,
      },
      averageResponseTime: Number,
      sessionDuration: Number,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
interviewSessionSchema.index({ userId: 1, createdAt: -1 });
interviewSessionSchema.index({ 'config.jobRole': 1 });
interviewSessionSchema.index({ completedAt: -1 });

// Virtual for calculating current question number
interviewSessionSchema.virtual('currentQuestionNumber').get(function () {
  return this.questions.length + 1;
});

// Method to add a question
interviewSessionSchema.methods.addQuestion = function (questionText) {
  this.questions.push({
    questionNumber: this.questions.length + 1,
    question: questionText,
    timestamp: new Date(),
  });
  this.metadata.totalQuestions = this.questions.length;
  return this.save();
};

// Method to add an answer and evaluation
interviewSessionSchema.methods.addAnswer = function (questionNumber, answer, evaluation, timeTaken, answerMethod = 'text') {
  const question = this.questions.find((q) => q.questionNumber === questionNumber);
  
  if (!question) {
    throw new Error('Question not found');
  }

  question.answer = answer;
  question.answerMethod = answerMethod;
  question.evaluation = evaluation;
  question.timeTaken = timeTaken;

  this.metadata.questionsAnswered = this.questions.filter((q) => q.answer).length;
  
  // Calculate average response time
  const answeredQuestions = this.questions.filter((q) => q.timeTaken);
  if (answeredQuestions.length > 0) {
    const totalTime = answeredQuestions.reduce((sum, q) => sum + q.timeTaken, 0);
    this.metadata.averageResponseTime = Math.round(totalTime / answeredQuestions.length);
  }

  return this.save();
};

// Method to complete interview
interviewSessionSchema.methods.complete = function (overallFeedback) {
  this.status = 'completed';
  this.completedAt = new Date();
  this.overallFeedback = overallFeedback;
  
  // Calculate session duration
  this.metadata.sessionDuration = Math.round((this.completedAt - this.startedAt) / 1000);
  
  return this.save();
};

// Method to calculate average scores
interviewSessionSchema.methods.calculateAverageScores = function () {
  const answeredQuestions = this.questions.filter((q) => q.evaluation);
  
  if (answeredQuestions.length === 0) {
    return { technical: 0, clarity: 0, communication: 0, overall: 0 };
  }

  const technical = answeredQuestions.reduce((sum, q) => sum + (q.evaluation.technicalScore || 0), 0) / answeredQuestions.length;
  const clarity = answeredQuestions.reduce((sum, q) => sum + (q.evaluation.clarityScore || 0), 0) / answeredQuestions.length;
  const communication = answeredQuestions.reduce((sum, q) => sum + (q.evaluation.communicationScore || 0), 0) / answeredQuestions.length;
  const overall = (technical + clarity + communication) / 3;

  return {
    technical: Math.round(technical * 10) / 10,
    clarity: Math.round(clarity * 10) / 10,
    communication: Math.round(communication * 10) / 10,
    overall: Math.round(overall * 10) / 10,
  };
};

// Static method to get user statistics
interviewSessionSchema.statics.getUserStats = async function (userId) {
  const sessions = await this.find({ userId, status: 'completed' });

  if (sessions.length === 0) {
    return {
      totalInterviews: 0,
      averageScore: 0,
      strongestArea: null,
      weakestArea: null,
    };
  }

  let totalTechnical = 0;
  let totalClarity = 0;
  let totalCommunication = 0;

  sessions.forEach((session) => {
    if (session.overallFeedback?.overallScore) {
      totalTechnical += session.overallFeedback.overallScore.technical || 0;
      totalClarity += session.overallFeedback.overallScore.clarity || 0;
      totalCommunication += session.overallFeedback.overallScore.communication || 0;
    }
  });

  const avgTechnical = totalTechnical / sessions.length;
  const avgClarity = totalClarity / sessions.length;
  const avgCommunication = totalCommunication / sessions.length;

  const scores = {
    technical: avgTechnical,
    clarity: avgClarity,
    communication: avgCommunication,
  };

  const strongestArea = Object.keys(scores).reduce((a, b) => (scores[a] > scores[b] ? a : b));
  const weakestArea = Object.keys(scores).reduce((a, b) => (scores[a] < scores[b] ? a : b));

  return {
    totalInterviews: sessions.length,
    averageScore: Math.round(((avgTechnical + avgClarity + avgCommunication) / 3) * 10) / 10,
    strongestArea,
    weakestArea,
    scoreBreakdown: {
      technical: Math.round(avgTechnical * 10) / 10,
      clarity: Math.round(avgClarity * 10) / 10,
      communication: Math.round(avgCommunication * 10) / 10,
    },
  };
};

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);

module.exports = InterviewSession;
