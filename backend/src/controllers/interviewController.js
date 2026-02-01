const InterviewSession = require('../models/InterviewSession');
const aiService = require('../services/aiService');

// @desc    Create new interview session
// @route   POST /api/interviews
// @access  Private
exports.createInterview = async (req, res, next) => {
  try {
    const { jobRole, experienceLevel, interviewType } = req.body;

    // Create interview session
    const session = await InterviewSession.create({
      userId: req.user.id,
      config: {
        jobRole,
        experienceLevel,
        interviewType,
        difficulty: 'standard',
      },
      status: 'in-progress',
    });

    // Generate first question
    const firstQuestion = await aiService.generateFirstQuestion(session.config);
    await session.addQuestion(firstQuestion);

    res.status(201).json({
      success: true,
      session: {
        id: session._id,
        userId: session.userId,
        config: session.config,
        status: session.status,
        currentQuestion: {
          questionNumber: 1,
          question: firstQuestion,
        },
        startedAt: session.startedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all interviews for user
// @route   GET /api/interviews
// @access  Private
exports.getInterviews = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    // Build query
    const query = { userId: req.user.id };
    if (status) {
      query.status = status;
    }

    // Execute query with pagination
    const interviews = await InterviewSession.find(query)
      .select('config status overallFeedback.overallScore startedAt completedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await InterviewSession.countDocuments(query);

    // Format response
    const formattedInterviews = interviews.map((interview) => ({
      id: interview._id,
      config: interview.config,
      status: interview.status,
      overallScore: interview.overallFeedback?.overallScore?.overall || null,
      startedAt: interview.startedAt,
      completedAt: interview.completedAt,
    }));

    res.status(200).json({
      success: true,
      interviews: formattedInterviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get interview by ID
// @route   GET /api/interviews/:id
// @access  Private
exports.getInterview = async (req, res, next) => {
  try {
    const interview = await InterviewSession.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({
        success: false,
        error: 'Interview not found',
        code: 'NOT_FOUND',
      });
    }

    // Check ownership
    if (interview.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this interview',
        code: 'FORBIDDEN',
      });
    }

    res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit answer and get next question
// @route   POST /api/interviews/:id/answer
// @access  Private
exports.submitAnswer = async (req, res, next) => {
  try {
    const { questionNumber, answer, answerMethod = 'text', timeTaken } = req.body;

    const session = await InterviewSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Interview session not found',
        code: 'NOT_FOUND',
      });
    }

    // Check ownership
    if (session.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this interview',
        code: 'FORBIDDEN',
      });
    }

    // Check if session is completed
    if (session.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Interview session is already completed',
        code: 'VALIDATION_ERROR',
      });
    }

    // Get the question
    const question = session.questions.find((q) => q.questionNumber === questionNumber);
    if (!question) {
      return res.status(404).json({
        success: false,
        error: 'Question not found',
        code: 'NOT_FOUND',
      });
    }

    // Evaluate answer
    const evaluation = await aiService.evaluateAnswer(
      session.config,
      question.question,
      answer
    );

    // Save answer and evaluation
    await session.addAnswer(questionNumber, answer, evaluation, timeTaken, answerMethod);

    // Determine if we should ask more questions
    const maxQuestions = parseInt(process.env.MAX_QUESTIONS_PER_INTERVIEW) || 10;
    const shouldContinue = session.questions.length < maxQuestions;

    let nextQuestion = null;
    if (shouldContinue) {
      // Generate next question
      const nextQuestionText = await aiService.generateFollowUpQuestion(
        session.config,
        {
          previousQuestion: question.question,
          previousAnswer: answer,
          questionNumber: questionNumber + 1,
        },
        evaluation
      );

      await session.addQuestion(nextQuestionText);

      nextQuestion = {
        questionNumber: questionNumber + 1,
        question: nextQuestionText,
      };
    }

    res.status(200).json({
      success: true,
      evaluation: {
        questionNumber,
        technicalScore: evaluation.technicalScore,
        clarityScore: evaluation.clarityScore,
        communicationScore: evaluation.communicationScore,
        feedback: evaluation.feedback,
        strengths: evaluation.strengths,
        weaknesses: evaluation.weaknesses,
      },
      nextQuestion,
      isLastQuestion: !shouldContinue,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete interview and get overall feedback
// @route   POST /api/interviews/:id/complete
// @access  Private
exports.completeInterview = async (req, res, next) => {
  try {
    const session = await InterviewSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Interview session not found',
        code: 'NOT_FOUND',
      });
    }

    // Check ownership
    if (session.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this interview',
        code: 'FORBIDDEN',
      });
    }

    // Check if already completed
    if (session.status === 'completed') {
      return res.status(200).json({
        success: true,
        overallFeedback: session.overallFeedback,
      });
    }

    // Check if at least one question was answered
    const answeredQuestions = session.questions.filter((q) => q.answer);
    if (answeredQuestions.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No questions have been answered',
        code: 'VALIDATION_ERROR',
      });
    }

    // Generate overall feedback
    const overallFeedback = await aiService.generateOverallFeedback(
      session.config,
      answeredQuestions
    );

    // Complete the session
    await session.complete(overallFeedback);

    res.status(200).json({
      success: true,
      overallFeedback,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user statistics
// @route   GET /api/interviews/stats
// @access  Private
exports.getUserStats = async (req, res, next) => {
  try {
    const stats = await InterviewSession.getUserStats(req.user.id);

    res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete interview session
// @route   DELETE /api/interviews/:id
// @access  Private
exports.deleteInterview = async (req, res, next) => {
  try {
    const session = await InterviewSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Interview session not found',
        code: 'NOT_FOUND',
      });
    }

    // Check ownership
    if (session.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this interview',
        code: 'FORBIDDEN',
      });
    }

    await session.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Interview session deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
