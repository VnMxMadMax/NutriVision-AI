from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import base64
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
import json
from io import BytesIO
from PIL import Image

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class UserSignup(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    email: EmailStr
    name: str
    dietary_goal: Optional[str] = None
    preferences: Optional[str] = None
    restrictions: Optional[str] = None

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    dietary_goal: Optional[str] = None
    preferences: Optional[str] = None
    restrictions: Optional[str] = None

class FoodItem(BaseModel):
    name: str
    portion: str
    cooking_method: Optional[str] = None

class Macros(BaseModel):
    protein: float
    carbs: float
    fat: float

class MealAnalysis(BaseModel):
    food_items: List[FoodItem]
    total_calories: float
    macros: Macros
    reasoning: str
    suggestions: List[str]

class Meal(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    image_base64: Optional[str] = None
    description: Optional[str] = None
    analysis: Optional[MealAnalysis] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MealResponse(BaseModel):
    id: str
    user_id: str
    description: Optional[str] = None
    analysis: Optional[MealAnalysis] = None
    timestamp: datetime
    has_image: bool

class Token(BaseModel):
    access_token: str
    token_type: str

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

def image_to_base64(image_bytes: bytes) -> str:
    """Convert image bytes to base64 string and ensure it's a valid format"""
    try:
        # Open the image to validate and potentially convert
        img = Image.open(BytesIO(image_bytes))
        
        # Convert RGBA to RGB if necessary
        if img.mode == 'RGBA':
            background = Image.new('RGB', img.size, (255, 255, 255))
            background.paste(img, mask=img.split()[3])
            img = background
        elif img.mode not in ['RGB', 'L']:
            img = img.convert('RGB')
        
        # Save to bytes
        output = BytesIO()
        img.save(output, format='JPEG', quality=85)
        image_bytes = output.getvalue()
        
        return base64.b64encode(image_bytes).decode('utf-8')
    except Exception as e:
        logging.error(f"Error converting image: {e}")
        raise HTTPException(status_code=400, detail="Invalid image format")

async def analyze_meal_with_ai(image_base64: Optional[str], description: Optional[str], user_profile: dict) -> MealAnalysis:
    """Analyze meal using GPT-5.2 with vision"""
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=str(uuid.uuid4()),
            system_message="You are an expert nutrition coach. Analyze meals and provide accurate, evidence-based nutritional information. Be transparent about assumptions and never hallucinate ingredients."
        )
        chat.with_model("openai", "gpt-5.2")
        
        # Build prompt
        prompt_parts = []
        
        if user_profile.get('dietary_goal'):
            prompt_parts.append(f"User's goal: {user_profile['dietary_goal']}")
        if user_profile.get('preferences'):
            prompt_parts.append(f"Dietary preferences: {user_profile['preferences']}")
        if user_profile.get('restrictions'):
            prompt_parts.append(f"Dietary restrictions: {user_profile['restrictions']}")
        
        prompt = """Analyze this meal and provide a detailed nutritional breakdown.

" + "\n".join(prompt_parts) + ""

Please respond in the following JSON format:
{
  "food_items": [
    {"name": "item name", "portion": "estimated portion", "cooking_method": "if visible"}
  ],
  "total_calories": number,
  "macros": {"protein": number, "carbs": number, "fat": number},
  "reasoning": "explain your analysis and assumptions",
  "suggestions": ["personalized improvement suggestions based on user's goals"]
}

Be specific about what you can see and what you're estimating."""
        
        if description:
            prompt += f"\n\nUser's description: {description}"
        
        # Create message with image if provided
        file_contents = []
        if image_base64:
            file_contents.append(ImageContent(image_base64=image_base64))
        
        user_message = UserMessage(
            text=prompt,
            file_contents=file_contents if file_contents else None
        )
        
        response = await chat.send_message(user_message)
        
        # Parse JSON response
        response_text = response.strip()
        if response_text.startswith('```json'):
            response_text = response_text[7:]
        if response_text.endswith('```'):
            response_text = response_text[:-3]
        
        analysis_data = json.loads(response_text.strip())
        
        return MealAnalysis(**analysis_data)
    
    except json.JSONDecodeError as e:
        logging.error(f"Failed to parse AI response: {e}")
        # Provide a fallback response
        return MealAnalysis(
            food_items=[{"name": "Unable to analyze", "portion": "N/A"}],
            total_calories=0,
            macros={"protein": 0, "carbs": 0, "fat": 0},
            reasoning="Failed to parse AI analysis. Please try again.",
            suggestions=["Try uploading a clearer image or providing more details"]
        )
    except Exception as e:
        logging.error(f"AI analysis error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to analyze meal: {str(e)}")

# Auth routes
@api_router.post("/auth/signup", response_model=Token)
async def signup(user_data: UserSignup):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password_hash": hash_password(user_data.password),
        "name": user_data.name,
        "dietary_goal": None,
        "preferences": None,
        "restrictions": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    # Create token
    access_token = create_access_token(data={"sub": user_id})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user["id"]})
    return {"access_token": access_token, "token_type": "bearer"}

# Profile routes
@api_router.get("/profile", response_model=UserProfile)
async def get_profile(current_user: dict = Depends(get_current_user)):
    return UserProfile(
        email=current_user["email"],
        name=current_user["name"],
        dietary_goal=current_user.get("dietary_goal"),
        preferences=current_user.get("preferences"),
        restrictions=current_user.get("restrictions")
    )

@api_router.put("/profile", response_model=UserProfile)
async def update_profile(profile_data: UserProfileUpdate, current_user: dict = Depends(get_current_user)):
    update_fields = {k: v for k, v in profile_data.model_dump().items() if v is not None}
    
    if update_fields:
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$set": update_fields}
        )
    
    updated_user = await db.users.find_one({"id": current_user["id"]}, {"_id": 0})
    
    return UserProfile(
        email=updated_user["email"],
        name=updated_user["name"],
        dietary_goal=updated_user.get("dietary_goal"),
        preferences=updated_user.get("preferences"),
        restrictions=updated_user.get("restrictions")
    )

# Meal routes
@api_router.post("/meals/analyze")
async def analyze_meal(
    image: Optional[UploadFile] = File(None),
    description: Optional[str] = Form(None),
    current_user: dict = Depends(get_current_user)
):
    if not image and not description:
        raise HTTPException(status_code=400, detail="Please provide either an image or description")
    
    # Process image
    image_base64 = None
    if image:
        image_bytes = await image.read()
        image_base64 = image_to_base64(image_bytes)
    
    # Analyze meal
    analysis = await analyze_meal_with_ai(image_base64, description, current_user)
    
    # Save meal
    meal = Meal(
        user_id=current_user["id"],
        image_base64=image_base64,
        description=description,
        analysis=analysis
    )
    
    meal_doc = meal.model_dump()
    meal_doc['timestamp'] = meal_doc['timestamp'].isoformat()
    if meal_doc.get('analysis'):
        meal_doc['analysis'] = meal_doc['analysis']
    
    await db.meals.insert_one(meal_doc)
    
    return {
        "id": meal.id,
        "analysis": analysis,
        "timestamp": meal.timestamp
    }

@api_router.get("/meals", response_model=List[MealResponse])
async def get_meals(current_user: dict = Depends(get_current_user)):
    meals = await db.meals.find(
        {"user_id": current_user["id"]},
        {"_id": 0, "image_base64": 0}
    ).sort("timestamp", -1).limit(50).to_list(50)
    
    for meal in meals:
        if isinstance(meal.get('timestamp'), str):
            meal['timestamp'] = datetime.fromisoformat(meal['timestamp'])
        meal['has_image'] = 'image_base64' in meal
    
    return meals

@api_router.get("/meals/{meal_id}")
async def get_meal(meal_id: str, current_user: dict = Depends(get_current_user)):
    meal = await db.meals.find_one(
        {"id": meal_id, "user_id": current_user["id"]},
        {"_id": 0}
    )
    
    if not meal:
        raise HTTPException(status_code=404, detail="Meal not found")
    
    if isinstance(meal.get('timestamp'), str):
        meal['timestamp'] = datetime.fromisoformat(meal['timestamp'])
    
    return meal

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