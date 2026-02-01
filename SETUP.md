# Complete Setup Guide - AI Interview Platform

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Database Configuration](#database-configuration)
4. [Backend Setup](#backend-setup)
5. [Frontend Setup](#frontend-setup)
6. [Running the Application](#running-the-application)
7. [Testing](#testing)
8. [Production Deployment](#production-deployment)
9. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 9.0.0 or higher
- **MongoDB**: Version 6.0 or higher
- **Git**: For version control

### API Keys Needed
- **Anthropic API Key**: Get from https://console.anthropic.com
- **Google OAuth Credentials** (Optional): Get from https://console.cloud.google.com

### Verify Prerequisites
```bash
node --version  # Should show v18.0.0 or higher
npm --version   # Should show 9.0.0 or higher
mongod --version # Should show 6.0.0 or higher
```

---

## Initial Setup

### 1. Clone/Download the Project
```bash
# If using git
git clone <repository-url>
cd ai-interview-platform

# Or if you have the folder
cd ai-interview-platform
```

### 2. Project Structure Overview
```
ai-interview-platform/
├── backend/          # Node.js Express API
├── frontend/         # React TypeScript UI
├── docs/            # Documentation
└── README.md        # This file
```

---

## Database Configuration

### 1. Install MongoDB

**macOS (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community@6.0
```

**Ubuntu/Debian:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
```

**Windows:**
Download installer from https://www.mongodb.com/try/download/community

### 2. Start MongoDB

**macOS:**
```bash
brew services start mongodb-community@6.0
```

**Linux:**
```bash
sudo systemctl start mongod
sudo systemctl enable mongod  # Auto-start on boot
```

**Windows:**
MongoDB service should start automatically after installation

### 3. Verify MongoDB is Running
```bash
mongosh
# You should see MongoDB shell

# Test command
show dbs
exit
```

### 4. Create Database (Optional - auto-created on first run)
```bash
mongosh
use ai-interview-platform
db.createCollection("users")
db.createCollection("interviewsessions")
exit
```

---

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Install Dependencies
```bash
npm install
```

This will install:
- Express.js (Web framework)
- Mongoose (MongoDB ORM)
- Anthropic SDK (AI integration)
- JWT & Passport (Authentication)
- And other dependencies

**Installation time:** ~2-3 minutes

### 3. Configure Environment Variables

Create `.env` file in `backend/` directory:
```bash
cp .env.example .env
```

Edit `.env` with your actual values:
```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database - Use your MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/ai-interview-platform

# JWT Secret - Generate a secure random string
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
JWT_EXPIRE=7d

# AI API Keys - REQUIRED
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx  # Get from https://console.anthropic.com

# Google OAuth (Optional - can skip if not using Google login)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# CORS
FRONTEND_URL=http://localhost:3000
```

**How to get Anthropic API Key:**
1. Go to https://console.anthropic.com
2. Sign up / Log in
3. Navigate to API Keys section
4. Create new API key
5. Copy and paste into `.env` file

**Generate Secure JWT Secret:**
```bash
# On macOS/Linux
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 4. Verify Backend Setup
```bash
# Test that dependencies are installed
npm list express mongoose

# Check environment variables are loaded
node -e "require('dotenv').config(); console.log('API Key exists:', !!process.env.ANTHROPIC_API_KEY)"
```

---

## Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd ../frontend  # From backend directory
# Or from root: cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

This will install:
- React 18
- TypeScript
- Tailwind CSS
- Vite (Build tool)
- Zustand (State management)
- And other dependencies

**Installation time:** ~2-3 minutes

### 3. Configure Environment Variables

Create `.env` file in `frontend/` directory:
```bash
echo "VITE_API_URL=http://localhost:5000/api" > .env
```

Or create manually:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

### Option 1: Run Backend and Frontend Separately (Recommended for Development)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

You should see:
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v5.1.0  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**Access the application:**
Open your browser and go to: **http://localhost:3000**

### Option 2: Using Concurrently (Run Both Together)

From root directory, you can create a script:

Create `package.json` in root:
```json
{
  "name": "ai-interview-platform",
  "scripts": {
    "dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm run dev\"",
    "install-all": "cd backend && npm install && cd ../frontend && npm install"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

Then run:
```bash
npm install
npm run dev
```

---

## Testing

### Backend Testing

```bash
cd backend

# Test database connection
node -e "require('./src/config/database')(); console.log('DB Connected')"

# Test API endpoints
curl http://localhost:5000/health
# Expected: {"success":true,"message":"Server is running"}

# Test authentication (should fail without valid data)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Frontend Testing

```bash
cd frontend

# Build for production (checks for errors)
npm run build

# Preview production build
npm run preview
```

### Full Application Test Workflow

1. **Register a new user**
   - Go to http://localhost:3000
   - Click "Register"
   - Enter email, password, name
   - Should redirect to dashboard

2. **Create interview**
   - Click "Start New Interview"
   - Select job role, experience level, type
   - Click "Start Interview"

3. **Answer questions**
   - Type or use voice input
   - Submit answer
   - See evaluation scores

4. **Complete interview**
   - Answer all questions
   - View comprehensive feedback
   - Check history

---

## Production Deployment

### Backend Deployment (Example: Heroku/Railway)

1. **Prepare for deployment:**
```bash
cd backend

# Ensure production dependencies are listed
npm install --production
```

2. **Set environment variables on your platform:**
```
NODE_ENV=production
MONGODB_URI=<your-production-mongodb-uri>
JWT_SECRET=<secure-secret>
ANTHROPIC_API_KEY=<your-key>
FRONTEND_URL=https://your-frontend-domain.com
```

3. **Deploy:**
```bash
# Heroku example
heroku create ai-interview-api
heroku config:set MONGODB_URI=<uri>
heroku config:set ANTHROPIC_API_KEY=<key>
git push heroku main
```

### Frontend Deployment (Example: Vercel/Netlify)

1. **Build production bundle:**
```bash
cd frontend
npm run build
```

2. **Deploy `dist/` folder to your platform**

**Vercel:**
```bash
npm install -g vercel
vercel --prod
```

**Netlify:**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

3. **Update environment variable:**
```
VITE_API_URL=https://your-backend-domain.com/api
```

### Database - MongoDB Atlas (Production)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Update `MONGODB_URI` in backend environment

---

## Troubleshooting

### Issue: MongoDB Connection Error

**Error:** `MongoServerError: connect ECONNREFUSED 127.0.0.1:27017`

**Solution:**
```bash
# Check if MongoDB is running
pgrep mongod

# If not running, start it
brew services start mongodb-community@6.0  # macOS
sudo systemctl start mongod  # Linux
```

### Issue: Anthropic API Key Invalid

**Error:** `AI_SERVICE_ERROR: Failed to generate question`

**Solution:**
- Verify API key is correct in `.env`
- Check API key is active on Anthropic console
- Ensure you have API credits

### Issue: Port Already in Use

**Error:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or use different port in .env
PORT=5001
```

### Issue: Frontend Can't Connect to Backend

**Error:** Network errors, CORS errors

**Solution:**
- Verify backend is running on port 5000
- Check `VITE_API_URL` in frontend `.env`
- Verify `FRONTEND_URL` in backend `.env` matches frontend
- Check browser console for specific errors

### Issue: Dependencies Installation Fails

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: Build Errors

**Solution:**
```bash
# TypeScript errors - check tsconfig.json
npm run build -- --verbose

# Missing dependencies
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

---

## Useful Commands

### Backend
```bash
# Development with auto-reload
npm run dev

# Production mode
npm start

# Run tests
npm test

# Check for code issues
npm run lint
```

### Frontend
```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Type checking
tsc --noEmit
```

### Database
```bash
# MongoDB shell
mongosh

# Export data
mongodump --db ai-interview-platform --out backup/

# Import data
mongorestore --db ai-interview-platform backup/ai-interview-platform/

# View logs
tail -f /usr/local/var/log/mongodb/mongo.log
```

---

## Performance Tips

1. **Enable MongoDB indexing** - Already configured in models
2. **Use environment-specific configs** - Check NODE_ENV
3. **Enable compression** - Add compression middleware
4. **Implement caching** - Redis for API responses
5. **Monitor API usage** - Track Anthropic API calls

---

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Use HTTPS in production
- [ ] Enable rate limiting (already configured)
- [ ] Sanitize user inputs (already configured)
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets
- [ ] Enable CORS only for trusted domains
- [ ] Hash passwords (already using bcrypt)
- [ ] Validate all API inputs (already configured)

---

## Next Steps

1. **Customize the platform** - Add your branding
2. **Add more features** - Video interviews, team accounts
3. **Integrate analytics** - Track user behavior
4. **Add more AI models** - OpenAI GPT-4, Gemini
5. **Mobile app** - React Native version

---

## Support

For issues:
1. Check this troubleshooting guide
2. Review server logs
3. Check browser console
4. Review API documentation in `/docs`

---

## License

MIT License - See LICENSE file for details
