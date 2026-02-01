# Database Schema Documentation

## Overview

MongoDB database with 2 main collections: Users and InterviewSessions

## Collections

### 1. Users Collection

Stores user account information and authentication data.

```javascript
{
  _id: ObjectId,                    // MongoDB auto-generated ID
  email: String,                    // Unique, required, lowercase
  password: String,                 // Bcrypt hashed, required for local auth
  name: String,                     // User's full name, required
  authProvider: String,             // 'local' | 'google'
  googleId: String,                 // Google OAuth ID (if applicable)
  role: String,                     // 'candidate' (future: 'recruiter', 'admin')
  profileImage: String,             // URL to profile image
  preferences: {
    defaultJobRole: String,         // Last selected job role
    defaultExperienceLevel: String, // Last selected experience level
    theme: String                   // 'light' | 'dark'
  },
  createdAt: Date,                  // Auto-generated timestamp
  updatedAt: Date                   // Auto-updated timestamp
}
```

**Indexes:**
- `email: 1` (unique)
- `googleId: 1` (sparse, unique)
- `createdAt: -1`

**Validation Rules:**
- Email must be valid format
- Password minimum 8 characters (hashed before storage)
- Name minimum 2 characters
- authProvider must be enum value

**Sample Document:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "email": "john.doe@example.com",
  "password": "$2b$10$XQ5zQ5zQ5zQ5zQ5zQ5zQ5u...",
  "name": "John Doe",
  "authProvider": "local",
  "role": "candidate",
  "preferences": {
    "defaultJobRole": "Full Stack Developer",
    "defaultExperienceLevel": "3-5 years",
    "theme": "light"
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

---

### 2. InterviewSessions Collection

Stores complete interview sessions with questions, answers, and evaluations.

```javascript
{
  _id: ObjectId,                    // MongoDB auto-generated ID
  userId: ObjectId,                 // Reference to Users collection
  config: {
    jobRole: String,                // e.g., "Frontend Developer"
    experienceLevel: String,        // "Fresher" | "1-3 years" | "3-5 years" | "5+ years"
    interviewType: String,          // "Technical" | "HR" | "Behavioral"
    difficulty: String              // Auto-calculated based on experience
  },
  questions: [
    {
      questionNumber: Number,       // 1, 2, 3, etc.
      question: String,             // The question asked by AI
      answer: String,               // User's response
      answerMethod: String,         // 'text' | 'voice'
      evaluation: {
        technicalScore: Number,     // 0-10 scale
        clarityScore: Number,       // 0-10 scale
        communicationScore: Number, // 0-10 scale
        feedback: String,           // Detailed feedback for this answer
        strengths: [String],        // Specific strengths in this answer
        weaknesses: [String]        // Specific weaknesses in this answer
      },
      followUpContext: String,      // Context for next question generation
      timestamp: Date,              // When this Q&A occurred
      timeTaken: Number             // Seconds taken to answer
    }
  ],
  overallFeedback: {
    strengths: [String],            // Overall session strengths
    weaknesses: [String],           // Overall session weaknesses
    modelAnswers: [
      {
        question: String,
        modelAnswer: String,        // Ideal answer example
        keyPoints: [String]         // Important points to cover
      }
    ],
    improvementSuggestions: [String], // Actionable improvement tips
    overallScore: {
      technical: Number,            // Average technical score
      clarity: Number,              // Average clarity score
      communication: Number,        // Average communication score
      overall: Number               // Weighted average
    },
    summary: String,                // AI-generated performance summary
    nextSteps: [String]             // Recommended next steps
  },
  status: String,                   // 'in-progress' | 'completed' | 'abandoned'
  metadata: {
    totalQuestions: Number,         // Total questions asked
    questionsAnswered: Number,      // Questions actually answered
    averageResponseTime: Number,    // Average time per question (seconds)
    sessionDuration: Number         // Total session time (seconds)
  },
  startedAt: Date,                  // Session start timestamp
  completedAt: Date,                // Session completion timestamp
  createdAt: Date,                  // Auto-generated timestamp
  updatedAt: Date                   // Auto-updated timestamp
}
```

**Indexes:**
- `userId: 1, createdAt: -1` (compound index for user history)
- `status: 1`
- `config.jobRole: 1`
- `completedAt: -1`

**Validation Rules:**
- userId must reference valid User
- jobRole must be from predefined list
- experienceLevel must be enum value
- interviewType must be enum value
- Scores must be 0-10 range
- status must be enum value

**Sample Document:**
```json
{
  "_id": "507f191e810c19729de860ea",
  "userId": "507f1f77bcf86cd799439011",
  "config": {
    "jobRole": "Full Stack Developer",
    "experienceLevel": "3-5 years",
    "interviewType": "Technical",
    "difficulty": "intermediate"
  },
  "questions": [
    {
      "questionNumber": 1,
      "question": "Can you explain the difference between REST and GraphQL APIs?",
      "answer": "REST uses multiple endpoints for different resources while GraphQL uses a single endpoint...",
      "answerMethod": "text",
      "evaluation": {
        "technicalScore": 8,
        "clarityScore": 7,
        "communicationScore": 8,
        "feedback": "Good understanding of core concepts. Could improve by mentioning specific use cases.",
        "strengths": ["Clear explanation", "Good examples"],
        "weaknesses": ["Missing performance considerations"]
      },
      "followUpContext": "Candidate showed good REST knowledge, probe deeper on GraphQL optimization",
      "timestamp": "2024-01-15T10:35:00.000Z",
      "timeTaken": 120
    }
  ],
  "overallFeedback": {
    "strengths": [
      "Strong grasp of fundamental concepts",
      "Clear communication style",
      "Good use of real-world examples"
    ],
    "weaknesses": [
      "Could provide more depth on scalability topics",
      "Sometimes misses edge cases",
      "Limited discussion of performance optimization"
    ],
    "modelAnswers": [
      {
        "question": "Can you explain the difference between REST and GraphQL APIs?",
        "modelAnswer": "REST and GraphQL are both API paradigms but differ fundamentally...",
        "keyPoints": [
          "Endpoint structure differences",
          "Data fetching patterns",
          "Over-fetching and under-fetching",
          "Caching strategies",
          "Use case scenarios"
        ]
      }
    ],
    "improvementSuggestions": [
      "Study advanced caching strategies for APIs",
      "Practice explaining performance trade-offs",
      "Review scalability patterns for distributed systems"
    ],
    "overallScore": {
      "technical": 7.8,
      "clarity": 7.5,
      "communication": 8.2,
      "overall": 7.8
    },
    "summary": "Strong intermediate-level performance with good fundamentals...",
    "nextSteps": [
      "Deep dive into system design patterns",
      "Practice behavioral interview questions",
      "Review company-specific technologies"
    ]
  },
  "status": "completed",
  "metadata": {
    "totalQuestions": 8,
    "questionsAnswered": 8,
    "averageResponseTime": 135,
    "sessionDuration": 1080
  },
  "startedAt": "2024-01-15T10:30:00.000Z",
  "completedAt": "2024-01-15T10:48:00.000Z",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:48:00.000Z"
}
```

---

## Predefined Enums

### Job Roles
```javascript
const JOB_ROLES = [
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
  'UI/UX Designer'
];
```

### Experience Levels
```javascript
const EXPERIENCE_LEVELS = [
  'Fresher',
  '1-3 years',
  '3-5 years',
  '5+ years'
];
```

### Interview Types
```javascript
const INTERVIEW_TYPES = [
  'Technical',
  'HR',
  'Behavioral'
];
```

---

## Relationships

```
Users (1) ----< (Many) InterviewSessions
```

One user can have multiple interview sessions.
Each interview session belongs to exactly one user.

---

## Migration Scripts

### Initial Setup
```javascript
// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ googleId: 1 }, { unique: true, sparse: true });
db.users.createIndex({ createdAt: -1 });

db.interviewsessions.createIndex({ userId: 1, createdAt: -1 });
db.interviewsessions.createIndex({ status: 1 });
db.interviewsessions.createIndex({ 'config.jobRole': 1 });
db.interviewsessions.createIndex({ completedAt: -1 });
```

### Sample Data Generation
```javascript
// Create test user
db.users.insertOne({
  email: "test@example.com",
  password: "$2b$10$hashedpassword",
  name: "Test User",
  authProvider: "local",
  role: "candidate",
  createdAt: new Date(),
  updatedAt: new Date()
});
```

---

## Performance Considerations

1. **Compound Indexes**: userId + createdAt for efficient history queries
2. **Sparse Indexes**: googleId only indexed when present
3. **TTL Indexes**: Consider adding TTL for abandoned sessions
4. **Document Size**: Monitor questions array growth, consider archiving old sessions
5. **Query Optimization**: Use projection to limit fields returned

---

## Data Retention Policy

- Active sessions: Indefinite
- Completed sessions: Retain for 2 years
- Abandoned sessions (status = 'abandoned'): Delete after 30 days
- Deleted user accounts: Anonymize associated sessions

---

## Backup Strategy

- Daily full backups
- Continuous oplog for point-in-time recovery
- Quarterly archive to cold storage
- Test restoration monthly
