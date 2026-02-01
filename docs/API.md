# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Routes

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "candidate"
  }
}
```

**Errors:**
- `400` - Validation error (email exists, weak password)
- `500` - Server error

---

### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "candidate"
  }
}
```

**Errors:**
- `401` - Invalid credentials
- `500` - Server error

---

### Google OAuth Login
```http
GET /auth/google
```

Redirects to Google OAuth consent screen.

**Callback:**
```http
GET /auth/google/callback?code=...
```

Redirects to frontend with token in query params.

---

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "candidate",
    "preferences": {
      "defaultJobRole": "Full Stack Developer",
      "defaultExperienceLevel": "3-5 years"
    }
  }
}
```

**Errors:**
- `401` - Invalid/expired token
- `404` - User not found

---

## Interview Routes

### Create Interview Session
```http
POST /interviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "jobRole": "Full Stack Developer",
  "experienceLevel": "3-5 years",
  "interviewType": "Technical"
}
```

**Response (201):**
```json
{
  "success": true,
  "session": {
    "id": "507f191e810c19729de860ea",
    "userId": "507f1f77bcf86cd799439011",
    "config": {
      "jobRole": "Full Stack Developer",
      "experienceLevel": "3-5 years",
      "interviewType": "Technical",
      "difficulty": "intermediate"
    },
    "status": "in-progress",
    "questions": [],
    "startedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Errors:**
- `400` - Invalid configuration
- `401` - Unauthorized
- `500` - Server error

---

### Get Interview History
```http
GET /interviews?page=1&limit=10&status=completed
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number, default 1
- `limit` (optional): Items per page, default 10
- `status` (optional): Filter by status

**Response (200):**
```json
{
  "success": true,
  "interviews": [
    {
      "id": "507f191e810c19729de860ea",
      "config": {
        "jobRole": "Full Stack Developer",
        "experienceLevel": "3-5 years",
        "interviewType": "Technical"
      },
      "status": "completed",
      "overallScore": 7.8,
      "startedAt": "2024-01-15T10:30:00.000Z",
      "completedAt": "2024-01-15T10:48:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 25,
    "itemsPerPage": 10
  }
}
```

---

### Get Interview Details
```http
GET /interviews/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "interview": {
    "id": "507f191e810c19729de860ea",
    "config": {
      "jobRole": "Full Stack Developer",
      "experienceLevel": "3-5 years",
      "interviewType": "Technical"
    },
    "questions": [
      {
        "questionNumber": 1,
        "question": "Explain REST vs GraphQL",
        "answer": "REST uses multiple endpoints...",
        "evaluation": {
          "technicalScore": 8,
          "clarityScore": 7,
          "communicationScore": 8,
          "feedback": "Good understanding..."
        }
      }
    ],
    "overallFeedback": {
      "strengths": ["Clear communication", "Good examples"],
      "weaknesses": ["Could improve depth"],
      "overallScore": {
        "technical": 7.8,
        "clarity": 7.5,
        "communication": 8.2,
        "overall": 7.8
      }
    },
    "status": "completed"
  }
}
```

**Errors:**
- `401` - Unauthorized
- `403` - Forbidden (not owner)
- `404` - Interview not found

---

### Get Next Question
```http
POST /interviews/:id/question
Authorization: Bearer <token>
Content-Type: application/json

{
  "previousAnswer": "REST uses multiple endpoints while GraphQL uses a single endpoint..."
}
```

**For first question, send empty body:**
```json
{}
```

**Response (200):**
```json
{
  "success": true,
  "question": {
    "questionNumber": 2,
    "question": "Can you explain how you would optimize a React application for performance?",
    "isLastQuestion": false
  }
}
```

**Errors:**
- `400` - Session already completed
- `401` - Unauthorized
- `404` - Session not found
- `500` - AI service error

---

### Submit Answer
```http
POST /interviews/:id/answer
Authorization: Bearer <token>
Content-Type: application/json

{
  "questionNumber": 1,
  "answer": "REST uses multiple endpoints while GraphQL...",
  "answerMethod": "text",
  "timeTaken": 120
}
```

**Response (200):**
```json
{
  "success": true,
  "evaluation": {
    "questionNumber": 1,
    "technicalScore": 8,
    "clarityScore": 7,
    "communicationScore": 8,
    "feedback": "Good understanding of core concepts. Consider mentioning caching strategies.",
    "strengths": ["Clear explanation", "Good examples"],
    "weaknesses": ["Missing performance considerations"]
  },
  "nextQuestion": {
    "questionNumber": 2,
    "question": "How would you handle state management in a large React application?"
  }
}
```

**Errors:**
- `400` - Invalid answer data
- `401` - Unauthorized
- `404` - Session not found
- `500` - AI evaluation error

---

### Complete Interview
```http
POST /interviews/:id/complete
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "overallFeedback": {
    "strengths": [
      "Strong grasp of fundamental concepts",
      "Clear communication style"
    ],
    "weaknesses": [
      "Could provide more depth on scalability",
      "Sometimes misses edge cases"
    ],
    "modelAnswers": [
      {
        "question": "Explain REST vs GraphQL",
        "modelAnswer": "REST and GraphQL are both API paradigms...",
        "keyPoints": ["Endpoint structure", "Data fetching", "Caching"]
      }
    ],
    "improvementSuggestions": [
      "Study advanced caching strategies",
      "Practice system design questions"
    ],
    "overallScore": {
      "technical": 7.8,
      "clarity": 7.5,
      "communication": 8.2,
      "overall": 7.8
    },
    "summary": "Strong intermediate-level performance...",
    "nextSteps": [
      "Deep dive into system design",
      "Practice behavioral questions"
    ]
  }
}
```

**Errors:**
- `400` - No questions answered
- `401` - Unauthorized
- `404` - Session not found
- `500` - AI service error

---

## Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message description",
  "code": "ERROR_CODE"
}
```

### Common Error Codes

- `VALIDATION_ERROR` - Invalid input data
- `UNAUTHORIZED` - Missing or invalid token
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `DUPLICATE_ENTRY` - Resource already exists
- `AI_SERVICE_ERROR` - AI API failure
- `SERVER_ERROR` - Internal server error

---

## Rate Limiting

- **Auth endpoints**: 5 requests per minute
- **Interview creation**: 10 requests per hour
- **Question/Answer**: 60 requests per hour
- **History**: 100 requests per hour

Rate limit headers included in response:
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1610000000
```

---

## Pagination

List endpoints support pagination via query parameters:

```http
GET /interviews?page=2&limit=20
```

Response includes pagination metadata:
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 2,
    "totalPages": 5,
    "totalItems": 95,
    "itemsPerPage": 20,
    "hasNextPage": true,
    "hasPrevPage": true
  }
}
```

---

## Best Practices

1. **Always check token expiration** - Refresh if needed
2. **Handle rate limits** - Implement exponential backoff
3. **Validate input client-side** - Reduce server load
4. **Use appropriate HTTP methods** - RESTful conventions
5. **Handle errors gracefully** - Show user-friendly messages
6. **Store sensitive data securely** - Never log tokens
7. **Implement request timeout** - Set reasonable limits (30s)
8. **Use HTTPS in production** - Encrypt data in transit

---

## Sample Integration (JavaScript)

```javascript
// API client setup
const API_BASE = 'http://localhost:5000/api';
let authToken = null;

// Login
async function login(email, password) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  if (data.success) {
    authToken = data.token;
    localStorage.setItem('token', authToken);
  }
  return data;
}

// Create interview
async function createInterview(config) {
  const response = await fetch(`${API_BASE}/interviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify(config)
  });
  
  return await response.json();
}

// Get next question
async function getNextQuestion(sessionId, previousAnswer = null) {
  const response = await fetch(`${API_BASE}/interviews/${sessionId}/question`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify({ previousAnswer })
  });
  
  return await response.json();
}

// Submit answer
async function submitAnswer(sessionId, questionNumber, answer, timeTaken) {
  const response = await fetch(`${API_BASE}/interviews/${sessionId}/answer`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify({
      questionNumber,
      answer,
      answerMethod: 'text',
      timeTaken
    })
  });
  
  return await response.json();
}
```

---

## WebSocket Support (Future Enhancement)

Real-time interview progress:
```javascript
const socket = io('http://localhost:5000', {
  auth: { token: authToken }
});

socket.on('question:new', (question) => {
  console.log('New question:', question);
});

socket.on('evaluation:complete', (evaluation) => {
  console.log('Answer evaluated:', evaluation);
});
```
