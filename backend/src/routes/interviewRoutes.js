const express = require('express');
const { body } = require('express-validator');
const {
  createInterview,
  getInterviews,
  getInterview,
  submitAnswer,
  completeInterview,
  getUserStats,
  deleteInterview,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

const router = express.Router();

// Validation rules
const createInterviewValidation = [
  body('jobRole')
    .isIn([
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
    ])
    .withMessage('Invalid job role'),
  body('experienceLevel')
    .isIn(['Fresher', '1-3 years', '3-5 years', '5+ years'])
    .withMessage('Invalid experience level'),
  body('interviewType')
    .isIn(['Technical', 'HR', 'Behavioral'])
    .withMessage('Invalid interview type'),
];

const submitAnswerValidation = [
  body('questionNumber').isInt({ min: 1 }).withMessage('Question number must be a positive integer'),
  body('answer').trim().notEmpty().withMessage('Answer cannot be empty'),
  body('timeTaken').optional().isInt({ min: 0 }).withMessage('Time taken must be a non-negative integer'),
  body('answerMethod').optional().isIn(['text', 'voice']).withMessage('Invalid answer method'),
];

// All routes require authentication
router.use(protect);

// Routes
router.get('/stats', getUserStats);
router.post('/', createInterviewValidation, validate, createInterview);
router.get('/', getInterviews);
router.get('/:id', getInterview);
router.post('/:id/answer', submitAnswerValidation, validate, submitAnswer);
router.post('/:id/complete', completeInterview);
router.delete('/:id', deleteInterview);

module.exports = router;
