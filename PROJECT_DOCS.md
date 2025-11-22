# MediQ - Healthcare Assistant Platform

## Project Overview

MediQ is a comprehensive medical web application that provides intelligent symptom analysis, health tracking, and wellness information. Built with FastAPI backend and React frontend, it offers users a professional and trustworthy healthcare assistance platform.

## Table of Contents

1. [Architecture](#architecture)
2. [Setup and Installation](#setup-and-installation)
3. [API Documentation](#api-documentation)
4. [UI/UX Design Rationale](#uiux-design-rationale)
5. [Features](#features)
6. [Database Schema](#database-schema)
7. [Extending the Application](#extending-the-application)
8. [Troubleshooting](#troubleshooting)
9. [Security Considerations](#security-considerations)

---

## Architecture

### Tech Stack

**Backend:**
- FastAPI (Python web framework)
- Motor (Async MongoDB driver)
- PyJWT (JWT authentication)
- Passlib + Bcrypt (Password hashing)
- Python-JOSE (JWT operations)

**Frontend:**
- React 19
- React Router DOM (Navigation)
- Axios (HTTP client)
- Tailwind CSS (Styling)
- shadcn/ui (UI components)
- Lucide React (Icons)
- Sonner (Toast notifications)

**Database:**
- MongoDB (NoSQL database)

### Project Structure

```
/app/
├── backend/
│   ├── server.py              # Main FastAPI application
│   ├── disease_data.json      # Disease database
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment variables
├── frontend/
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/           # shadcn/ui components
│   │   │   └── Sidebar.js    # Navigation sidebar
│   │   ├── context/
│   │   │   └── AuthContext.js # Authentication state
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── SymptomIdentification.js
│   │   │   ├── HealthUpdates.js
│   │   │   ├── LifeTips.js
│   │   │   └── Auth.js
│   │   ├── App.js            # Main app component
│   │   ├── App.css           # Global styles
│   │   └── index.js          # Entry point
│   ├── package.json          # Node dependencies
│   ├── tailwind.config.js    # Tailwind configuration
│   └── .env                  # Environment variables
└── PROJECT_DOCS.md           # This file
```

---

## Setup and Installation

### Prerequisites

- Python 3.11+
- Node.js 18+
- MongoDB 4.4+
- Yarn package manager

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd /app/backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables (.env):**
   ```env
   MONGO_URL="mongodb://localhost:27017"
   DB_NAME="mediq_database"
   CORS_ORIGINS="http://localhost:3000"
   JWT_SECRET_KEY="your-secure-secret-key-change-this"
   ```

5. **Start the backend server:**
   ```bash
   uvicorn server:app --host 0.0.0.0 --port 8001 --reload
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd /app/frontend
   ```

2. **Install dependencies:**
   ```bash
   yarn install
   ```

3. **Configure environment variables (.env):**
   ```env
   REACT_APP_BACKEND_URL=http://localhost:8001
   ```

4. **Start the development server:**
   ```bash
   yarn start
   ```

5. **Access the application:**
   - Open browser and navigate to `http://localhost:3000`

### Production Deployment

1. **Backend:**
   ```bash
   # Install production server
   pip install gunicorn
   
   # Run with gunicorn
   gunicorn server:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8001
   ```

2. **Frontend:**
   ```bash
   # Build production bundle
   yarn build
   
   # Serve with a static file server (e.g., nginx, serve)
   npx serve -s build -p 3000
   ```

3. **Update environment variables for production:**
   - Set `secure=True` for cookies in production
   - Use HTTPS for all connections
   - Change `JWT_SECRET_KEY` to a strong, random value
   - Update `CORS_ORIGINS` to your production domain

---

## API Documentation

### Base URL
```
http://localhost:8001/api
```

### Authentication Endpoints

#### 1. Sign Up
**POST** `/api/signup`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "message": "User created successfully",
  "user": {
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Errors:**
- 400: Email already registered

---

#### 2. Login
**POST** `/api/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Errors:**
- 401: Invalid credentials

---

#### 3. Logout
**POST** `/api/logout`

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

#### 4. Check Auth Status
**GET** `/api/status`

**Response (200):**
```json
{
  "authenticated": true,
  "user": {
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

### Disease Prediction Endpoints

#### 5. Get Categories
**GET** `/api/categories`

**Response (200):**
```json
{
  "categories": [
    "Cardiology",
    "Neurology",
    "Dermatology",
    "Infectious Diseases",
    "Gastroenterology",
    "Respiratory",
    "Endocrinology",
    "Rheumatology",
    "Psychiatry",
    "Nephrology"
  ]
}
```

---

#### 6. Get Symptoms
**GET** `/api/symptoms`

**Response (200):**
```json
{
  "symptoms": [
    "headache",
    "fever",
    "cough",
    "fatigue",
    "..."
  ]
}
```

---

#### 7. Predict Disease
**POST** `/api/predict`

**Authentication Required:** Yes (httpOnly cookie)

**Request Body:**
```json
{
  "symptoms": ["fever", "cough", "fatigue"]
}
```

**Response (200):**
```json
{
  "predictions": [
    {
      "disease": "Influenza",
      "category": "Infectious Diseases",
      "confidence": 85.5,
      "description": "A viral infection that attacks the respiratory system.",
      "cure": "Rest, fluids, antiviral medications if taken early..."
    }
  ]
}
```

**Errors:**
- 401: Authentication required

---

#### 8. Get Prediction History
**GET** `/api/history`

**Authentication Required:** Yes

**Response (200):**
```json
{
  "history": [
    {
      "id": "uuid",
      "user_email": "john@example.com",
      "symptoms": ["fever", "cough"],
      "predictions": [...],
      "timestamp": "2025-01-15T10:30:00"
    }
  ]
}
```

---

#### 9. Get Health Updates
**GET** `/api/health-updates`

**Response (200):**
```json
{
  "updates": [
    {
      "id": "1",
      "title": "New Study Shows...",
      "summary": "Recent research highlights...",
      "date": "2025-01-15",
      "source": "Medical Journal"
    }
  ]
}
```

---

## UI/UX Design Rationale

### Color Palette

**Primary Colors:**
- Teal (#14b8a6, #0d9488): Represents healthcare, cleanliness, and trust
- Cyan (#0ea5e9): Complements teal for depth and freshness
- Blue (#3b82f6): Medical professionalism and reliability

**Accent Colors:**
- Purple/Pink gradients: For mental health and emotional wellness sections
- Rose/Orange: For preventive care and health alerts
- Green: For nutrition and healthy lifestyle

**Background:**
- Light gradients (cyan-50, blue-50, teal-50): Creates a calm, clinical atmosphere
- White glass-morphism cards: Modern, clean, and professional

### Typography

**Fonts:**
- **Manrope**: Headings - Modern, geometric, professional
- **Inter**: Body text - Highly readable, neutral, accessible

**Hierarchy:**
- H1: 4xl-6xl (Main headings)
- H2: 2xl-3xl (Section headings)
- Body: base-lg (Readable content)
- Small: sm-xs (Metadata, labels)

### Design Principles

1. **Trust and Professionalism:**
   - Clean, uncluttered layouts
   - Professional color scheme
   - Medical iconography from Lucide React

2. **Accessibility:**
   - High contrast text
   - Clear focus states
   - Semantic HTML
   - Keyboard navigation support
   - data-testid attributes for testing

3. **Visual Hierarchy:**
   - Glass-morphism cards create depth
   - Gradients used sparingly (<20% viewport)
   - Clear separation between sections
   - Consistent spacing (Tailwind scale)

4. **Interactivity:**
   - Smooth transitions (300ms)
   - Hover states on all interactive elements
   - Loading indicators for async operations
   - Toast notifications for feedback

5. **Responsiveness:**
   - Mobile-first approach
   - Sidebar collapses on mobile
   - Grid layouts adapt to screen size
   - Touch-friendly targets (minimum 44px)

### Component Design

**Cards:**
- Rounded corners (20px) for friendliness
- Subtle shadows for depth
- Backdrop blur for glass effect
- Hover animations for interactivity

**Buttons:**
- Pill-shaped with rounded corners (12px)
- Gradient backgrounds for primary actions
- Clear disabled states
- Icon + text combinations

**Forms:**
- Large input fields (py-3)
- Icon prefixes for context
- Focus ring in brand color
- Clear error states

---

## Features

### 1. Authentication System
- Secure JWT-based authentication
- httpOnly cookies for XSS protection
- Bcrypt password hashing
- Session persistence

### 2. Symptom Checker
- Multi-select symptom interface
- Real-time search filtering
- Confidence-based predictions
- Top 5 disease matches
- Detailed descriptions and treatments

### 3. Dashboard
- User statistics overview
- Recent prediction history
- Quick action cards
- Health score tracking

### 4. Health Updates
- Curated medical news
- Date and source attribution
- Responsive card layout
- External link indicators

### 5. Life Tips
- 8 wellness categories
- Actionable health advice
- Icon-based categorization
- Comprehensive coverage

### 6. Prediction History
- Chronological tracking
- Symptom and result storage
- Per-user isolation
- Easy review of past checks

---

## Database Schema

### Collections

#### users
```javascript
{
  _id: ObjectId,
  id: String (UUID),
  name: String,
  email: String (unique),
  password: String (hashed),
  created_at: ISODate,
  timestamp: String (ISO format)
}
```

#### prediction_history
```javascript
{
  _id: ObjectId,
  id: String (UUID),
  user_email: String,
  symptoms: [String],
  predictions: [
    {
      disease: String,
      category: String,
      confidence: Number,
      description: String,
      cure: String
    }
  ],
  timestamp: String (ISO format)
}
```

### Indexes (Recommended)

```javascript
// Users
db.users.createIndex({ email: 1 }, { unique: true })

// Prediction History
db.prediction_history.createIndex({ user_email: 1, timestamp: -1 })
```

---

## Extending the Application

### Adding New Disease Categories

1. **Edit disease_data.json:**

```json
{
  "New Category": [
    {
      "name": "Disease Name",
      "symptoms": ["symptom1", "symptom2", "symptom3"],
      "description": "Detailed description",
      "cure": "Treatment recommendations"
    }
  ]
}
```

2. **Restart the backend server** to load new data.

### Adding New Symptoms

Simply add symptoms to existing diseases in `disease_data.json`. The `/api/symptoms` endpoint automatically aggregates all unique symptoms.

### Improving Prediction Algorithm

Current algorithm in `server.py` (line ~220):

```python
# Calculate confidence
confidence = len(matched_symptoms) / len(disease_symptoms) * 100
```

**Enhancement ideas:**
- Weight symptoms by severity
- Consider symptom combinations
- Implement machine learning model
- Add demographic factors (age, gender)

### Adding New Features

**Example: BMI Calculator**

1. **Backend - Add endpoint:**
```python
@api_router.post("/calculate-bmi")
async def calculate_bmi(weight: float, height: float):
    bmi = weight / (height ** 2)
    return {"bmi": round(bmi, 2)}
```

2. **Frontend - Create component:**
```javascript
// /app/frontend/src/pages/BMICalculator.js
```

3. **Add route in App.js:**
```javascript
<Route path="/bmi" element={<ProtectedRoute><BMICalculator /></ProtectedRoute>} />
```

4. **Add to sidebar navigation.**

---

## Troubleshooting

### Common Issues

#### 1. Backend won't start

**Error:** `ModuleNotFoundError`
```bash
# Solution: Install missing dependencies
pip install -r requirements.txt
```

**Error:** MongoDB connection failed
```bash
# Solution: Check MongoDB is running
mongod --version
# Start MongoDB
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # macOS
```

#### 2. Frontend won't start

**Error:** `Cannot find module`
```bash
# Solution: Reinstall dependencies
rm -rf node_modules yarn.lock
yarn install
```

**Error:** API calls failing
- Check `REACT_APP_BACKEND_URL` in `.env`
- Ensure backend is running
- Check CORS configuration

#### 3. Authentication Issues

**Problem:** Login succeeds but redirects to login
- Check cookies are being set (browser DevTools → Application → Cookies)
- Verify `withCredentials: true` in axios calls
- Check CORS `allow_credentials: True`

**Problem:** JWT expired
- Token expires after 7 days
- User needs to log in again
- Implement token refresh for longer sessions

#### 4. Prediction not working

**Problem:** No predictions returned
- Verify disease_data.json is loaded
- Check symptom spelling matches data
- Ensure user is authenticated

---

## Security Considerations

### Current Implementation

1. **Password Security:**
   - Bcrypt hashing with salt
   - Never store plain text passwords

2. **JWT Tokens:**
   - httpOnly cookies prevent XSS
   - 7-day expiration
   - Signed with secret key

3. **CORS:**
   - Configured for specific origins
   - Credentials allowed for cookies

4. **Input Validation:**
   - Pydantic models validate input
   - Email format validation
   - Required field enforcement

### Production Recommendations

1. **Environment Variables:**
   - Use strong, random JWT_SECRET_KEY
   - Never commit .env files
   - Use environment-specific configs

2. **HTTPS:**
   - Enable SSL/TLS certificates
   - Set `secure=True` for cookies
   - Use HSTS headers

3. **Rate Limiting:**
   ```python
   from slowapi import Limiter
   limiter = Limiter(key_func=get_remote_address)
   
   @limiter.limit("5/minute")
   @api_router.post("/login")
   async def login(...):
   ```

4. **Database Security:**
   - Use MongoDB authentication
   - Implement role-based access
   - Regular backups

5. **Additional Headers:**
   ```python
   from fastapi.middleware.trustedhost import TrustedHostMiddleware
   from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
   ```

6. **Input Sanitization:**
   - Validate and sanitize all inputs
   - Prevent NoSQL injection
   - Escape special characters

7. **Logging and Monitoring:**
   - Log authentication attempts
   - Monitor for suspicious activity
   - Set up alerts for errors

---

## API Testing

### Using cURL

**Sign Up:**
```bash
curl -X POST http://localhost:8001/api/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test123"}'
```

**Login:**
```bash
curl -X POST http://localhost:8001/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}' \
  -c cookies.txt
```

**Predict (with cookies):**
```bash
curl -X POST http://localhost:8001/api/predict \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"symptoms":["fever","cough","fatigue"]}'
```

### Using Postman

1. Create new collection "MediQ API"
2. Add requests for each endpoint
3. Use "Cookies" tab to manage session
4. Save responses for testing

---

## Performance Optimization

### Backend

1. **Database Indexing:**
   - Index frequently queried fields
   - Compound indexes for complex queries

2. **Caching:**
   - Cache disease data in memory
   - Use Redis for session storage

3. **Async Operations:**
   - Already using Motor (async MongoDB)
   - Consider async background tasks

### Frontend

1. **Code Splitting:**
   - Lazy load routes
   - Dynamic imports for large components

2. **Image Optimization:**
   - Compress images
   - Use WebP format
   - Implement lazy loading

3. **Bundle Size:**
   - Tree shaking unused code
   - Minimize dependencies
   - Use production builds

---

## Development Workflow

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "Add new feature"

# Push and create PR
git push origin feature/new-feature
```

### Testing

**Backend:**
```bash
pytest tests/
```

**Frontend:**
```bash
yarn test
```

### Code Quality

**Backend:**
```bash
# Format
black server.py

# Lint
flake8 server.py

# Type check
mypy server.py
```

**Frontend:**
```bash
# Lint
yarn lint

# Format
yarn format
```

---

## Support and Contribution

### Reporting Issues

When reporting bugs, include:
- Environment details (OS, Python/Node version)
- Steps to reproduce
- Expected vs actual behavior
- Error messages/logs
- Screenshots if applicable

### Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request
5. Await code review

---

## License

This project is provided as-is for educational and commercial purposes.

---

## Contact

For questions or support:
- GitHub Issues: [Project Repository]
- Email: support@mediq.example.com

---

**Built with ❤️ using FastAPI and React**
