from fastapi import FastAPI, APIRouter, HTTPException, Response, Request, Depends
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import json
from passlib.context import CryptContext
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Load disease data
DISEASE_DATA_PATH = ROOT_DIR / 'disease_data.json'
with open(DISEASE_DATA_PATH, 'r') as f:
    DISEASE_DATA = json.load(f)

# Models
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PredictionInput(BaseModel):
    symptoms: List[str]

class PredictionResult(BaseModel):
    disease: str
    category: str
    confidence: float
    description: str
    cure: str

class PredictionHistory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_email: str
    symptoms: List[str]
    predictions: List[Dict[str, Any]]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper Functions
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.JWTError:
        return None

async def get_current_user(request: Request) -> Optional[str]:
    token = request.cookies.get("access_token")
    if not token:
        return None
    payload = decode_token(token)
    if not payload:
        return None
    return payload.get("sub")

# Authentication Endpoints
@api_router.post("/signup")
async def signup(user: UserSignup, response: Response):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    user_obj = User(name=user.name, email=user.email)
    user_dict = user_obj.model_dump()
    user_dict['timestamp'] = user_dict['created_at'].isoformat()
    user_dict['password'] = hashed_password
    
    await db.users.insert_one(user_dict)
    
    # Create token
    access_token = create_access_token(data={"sub": user.email})
    
    # Set httpOnly cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        samesite="lax",
        secure=False  # Set to True in production with HTTPS
    )
    
    return {"message": "User created successfully", "user": {"name": user.name, "email": user.email}}

@api_router.post("/login")
async def login(user: UserLogin, response: Response):
    # Find user
    db_user = await db.users.find_one({"email": user.email})
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password
    if not verify_password(user.password, db_user['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Create token
    access_token = create_access_token(data={"sub": user.email})
    
    # Set httpOnly cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        samesite="lax",
        secure=False
    )
    
    return {"message": "Login successful", "user": {"name": db_user['name'], "email": db_user['email']}}

@api_router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(key="access_token")
    return {"message": "Logged out successfully"}

@api_router.get("/status")
async def status(request: Request):
    user_email = await get_current_user(request)
    if not user_email:
        return {"authenticated": False, "user": None}
    
    db_user = await db.users.find_one({"email": user_email})
    if not db_user:
        return {"authenticated": False, "user": None}
    
    return {
        "authenticated": True,
        "user": {"name": db_user['name'], "email": db_user['email']}
    }

# Disease Prediction Endpoints
@api_router.get("/categories")
async def get_categories():
    categories = list(DISEASE_DATA.keys())
    return {"categories": categories}

@api_router.get("/symptoms")
async def get_symptoms():
    all_symptoms = set()
    for category_data in DISEASE_DATA.values():
        for disease in category_data:
            all_symptoms.update(disease['symptoms'])
    return {"symptoms": sorted(list(all_symptoms))}

@api_router.post("/predict")
async def predict(prediction_input: PredictionInput, request: Request):
    user_email = await get_current_user(request)
    if not user_email:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    symptoms = set(prediction_input.symptoms)
    predictions = []
    
    # Calculate confidence for each disease
    for category, diseases in DISEASE_DATA.items():
        for disease in diseases:
            disease_symptoms = set(disease['symptoms'])
            matched_symptoms = symptoms.intersection(disease_symptoms)
            
            if matched_symptoms:
                confidence = len(matched_symptoms) / len(disease_symptoms) * 100
                predictions.append({
                    "disease": disease['name'],
                    "category": category,
                    "confidence": round(confidence, 2),
                    "description": disease['description'],
                    "cure": disease['cure']
                })
    
    # Sort by confidence
    predictions.sort(key=lambda x: x['confidence'], reverse=True)
    
    # Take top 5 predictions
    top_predictions = predictions[:5]
    
    # Save to history
    history_obj = PredictionHistory(
        user_email=user_email,
        symptoms=prediction_input.symptoms,
        predictions=top_predictions
    )
    history_dict = history_obj.model_dump()
    history_dict['timestamp'] = history_dict['timestamp'].isoformat()
    
    await db.prediction_history.insert_one(history_dict)
    
    return {"predictions": top_predictions}

@api_router.get("/history")
async def get_history(request: Request):
    user_email = await get_current_user(request)
    if not user_email:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    history = await db.prediction_history.find(
        {"user_email": user_email},
        {"_id": 0}
    ).sort("timestamp", -1).to_list(50)
    
    return {"history": history}

@api_router.get("/health-updates")
async def get_health_updates():
    # Mocked health updates
    updates = [
        {
            "id": "1",
            "title": "New Study Shows Importance of Regular Exercise",
            "summary": "Recent research highlights that 30 minutes of daily exercise can reduce heart disease risk by 40%.",
            "date": "2025-01-15",
            "source": "Medical Journal"
        },
        {
            "id": "2",
            "title": "Breakthrough in Diabetes Treatment",
            "summary": "Scientists have developed a new medication that significantly improves insulin sensitivity.",
            "date": "2025-01-12",
            "source": "Health News Today"
        },
        {
            "id": "3",
            "title": "Mental Health Awareness Month",
            "summary": "Understanding the signs of anxiety and depression can lead to earlier intervention and better outcomes.",
            "date": "2025-01-10",
            "source": "Global Health Organization"
        },
        {
            "id": "4",
            "title": "Vitamin D Deficiency on the Rise",
            "summary": "Health experts recommend regular sun exposure and supplementation for optimal health.",
            "date": "2025-01-08",
            "source": "Nutrition Today"
        },
        {
            "id": "5",
            "title": "Importance of Sleep Hygiene",
            "summary": "Quality sleep is crucial for immune function, mental health, and overall well-being.",
            "date": "2025-01-05",
            "source": "Sleep Research Institute"
        }
    ]
    return {"updates": updates}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()