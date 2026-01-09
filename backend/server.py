from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import base64
from slugify import slugify
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory
UPLOAD_DIR = ROOT_DIR / 'uploads'
UPLOAD_DIR.mkdir(exist_ok=True)

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Mount uploads directory
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

JWT_SECRET = os.environ.get('JWT_SECRET', 'onexifly-secret-key-2025')
JWT_ALGORITHM = 'HS256'

# Models
class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    whatsapp_support: str = "+90 555 123 4567"

class ContactLink(BaseModel):
    title: str
    url: str

class Comment(BaseModel):
    masked_name: str
    rating: int
    text: str
    created_at: str

class GalleryImage(BaseModel):
    url: str
    active: bool = True
    order: int = 0

class Profile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    name: str
    cover_image: str
    bio: str
    location: str
    tags: List[str] = []
    verified: bool = False
    contact_links: List[ContactLink] = []
    gallery: List[GalleryImage] = []
    comments: List[Comment] = []
    active: bool = True
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ProfileCreate(BaseModel):
    name: str
    cover_image: str
    bio: str
    location: str
    tags: List[str] = []
    verified: bool = False
    slug: Optional[str] = None

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    cover_image: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    tags: Optional[List[str]] = None
    verified: Optional[bool] = None
    active: Optional[bool] = None

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    token: str
    username: str

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(username: str) -> str:
    payload = {
        'sub': username,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload['sub']
    except:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

def mask_name(name: str) -> str:
    parts = name.strip().split()
    masked_parts = []
    for part in parts:
        if len(part) <= 2:
            masked_parts.append(part[0] + '*')
        else:
            masked_parts.append(part[:2].upper() + '*' * (len(part) - 2))
    return ' '.join(masked_parts)

# Public routes
@api_router.get("/profiles", response_model=List[Profile])
async def get_profiles():
    profiles = await db.profiles.find({"active": True}, {"_id": 0}).to_list(1000)
    return profiles

@api_router.get("/profiles/{slug}", response_model=Profile)
async def get_profile(slug: str):
    profile = await db.profiles.find_one({"slug": slug, "active": True}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    return profile

@api_router.get("/settings", response_model=Settings)
async def get_settings():
    settings = await db.settings.find_one({}, {"_id": 0})
    if not settings:
        return Settings()
    return Settings(**settings)

# Admin auth routes
@api_router.post("/admin/login", response_model=LoginResponse)
async def admin_login(request: LoginRequest):
    admin = await db.admins.find_one({"username": request.username}, {"_id": 0})
    if not admin or not verify_password(request.password, admin['password']):
        raise HTTPException(status_code=401, detail="Kullanıcı adı veya şifre yanlış")
    
    token = create_token(request.username)
    return LoginResponse(token=token, username=request.username)

# Admin protected routes
@api_router.post("/admin/upload")
async def upload_file(file: UploadFile = File(...), username: str = Depends(verify_token)):
    try:
        # Generate unique filename
        file_extension = file.filename.split('.')[-1]
        unique_filename = f"{uuid.uuid4()}.{file_extension}"
        file_path = UPLOAD_DIR / unique_filename
        
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Return URL
        return {"url": f"/uploads/{unique_filename}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/admin/profiles", response_model=List[Profile])
async def admin_get_profiles(username: str = Depends(verify_token)):
    profiles = await db.profiles.find({}, {"_id": 0}).to_list(1000)
    return profiles

@api_router.post("/admin/profiles", response_model=Profile)
async def admin_create_profile(profile: ProfileCreate, username: str = Depends(verify_token)):
    slug = profile.slug if profile.slug else slugify(profile.name, max_length=50)
    
    existing = await db.profiles.find_one({"slug": slug})
    if existing:
        slug = f"{slug}-{str(uuid.uuid4())[:8]}"
    
    profile_dict = profile.model_dump()
    profile_obj = Profile(**profile_dict, slug=slug)
    doc = profile_obj.model_dump()
    
    await db.profiles.insert_one(doc)
    return profile_obj

@api_router.put("/admin/profiles/{profile_id}", response_model=Profile)
async def admin_update_profile(profile_id: str, update: ProfileUpdate, username: str = Depends(verify_token)):
    profile = await db.profiles.find_one({"id": profile_id}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    
    # Only update fields that are not None
    update_dict = {k: v for k, v in update.model_dump().items() if v is not None}
    
    if update_dict:
        await db.profiles.update_one({"id": profile_id}, {"$set": update_dict})
    
    updated_profile = await db.profiles.find_one({"id": profile_id}, {"_id": 0})
    return Profile(**updated_profile)

@api_router.post("/admin/profiles/{profile_id}/contact-links")
async def admin_add_contact_link(profile_id: str, link: ContactLink, username: str = Depends(verify_token)):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    
    await db.profiles.update_one(
        {"id": profile_id},
        {"$push": {"contact_links": link.model_dump()}}
    )
    return {"success": True}

@api_router.delete("/admin/profiles/{profile_id}/contact-links/{index}")
async def admin_delete_contact_link(profile_id: str, index: int, username: str = Depends(verify_token)):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    
    links = profile.get('contact_links', [])
    if 0 <= index < len(links):
        links.pop(index)
        await db.profiles.update_one(
            {"id": profile_id},
            {"$set": {"contact_links": links}}
        )
    
    return {"success": True}

@api_router.post("/admin/profiles/{profile_id}/gallery")
async def admin_add_gallery_image(profile_id: str, image: GalleryImage, username: str = Depends(verify_token)):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    
    await db.profiles.update_one(
        {"id": profile_id},
        {"$push": {"gallery": image.model_dump()}}
    )
    return {"success": True}

@api_router.delete("/admin/profiles/{profile_id}/gallery/{index}")
async def admin_delete_gallery_image(profile_id: str, index: int, username: str = Depends(verify_token)):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    
    gallery = profile.get('gallery', [])
    if 0 <= index < len(gallery):
        gallery.pop(index)
        await db.profiles.update_one(
            {"id": profile_id},
            {"$set": {"gallery": gallery}}
        )
    
    return {"success": True}

@api_router.post("/admin/profiles/{profile_id}/comments")
async def admin_add_comment(profile_id: str, comment: Comment, username: str = Depends(verify_token)):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    
    await db.profiles.update_one(
        {"id": profile_id},
        {"$push": {"comments": comment.model_dump()}}
    )
    return {"success": True}

@api_router.delete("/admin/profiles/{profile_id}/comments/{index}")
async def admin_delete_comment(profile_id: str, index: int, username: str = Depends(verify_token)):
    profile = await db.profiles.find_one({"id": profile_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profil bulunamadı")
    
    comments = profile.get('comments', [])
    if 0 <= index < len(comments):
        comments.pop(index)
        await db.profiles.update_one(
            {"id": profile_id},
            {"$set": {"comments": comments}}
        )
    
    return {"success": True}

@api_router.put("/admin/settings", response_model=Settings)
async def admin_update_settings(settings: Settings, username: str = Depends(verify_token)):
    await db.settings.update_one({}, {"$set": settings.model_dump()}, upsert=True)
    return settings

# Initialize admin and seed data
@app.on_event("startup")
async def startup_event():
    admin = await db.admins.find_one({"username": "admin"})
    if not admin:
        hashed = hash_password("mokula")
        await db.admins.insert_one({
            "username": "admin",
            "password": hashed
        })
    
    settings = await db.settings.find_one({})
    if not settings:
        await db.settings.insert_one({
            "whatsapp_support": "+90 555 123 4567"
        })
    
    count = await db.profiles.count_documents({})
    if count == 0:
        seed_profiles = [
            {
                "id": str(uuid.uuid4()),
                "slug": "ayse-yilmaz",
                "name": "Ayşe Yılmaz",
                "cover_image": "https://images.unsplash.com/photo-1589220286904-3dcef62c68ee?crop=entropy&cs=srgb&fm=jpg&q=85",
                "bio": "Merhaba! İstanbul'da yaşayan içerik üreticisiyim. Sizlerle özel içeriklerimi paylaşmaktan mutluluk duyuyorum.",
                "location": "İstanbul, Türkiye",
                "tags": ["Model", "İçerik Üreticisi", "Lifestyle"],
                "verified": True,
                "contact_links": [
                    {"title": "WhatsApp İletişim", "url": "https://wa.me/905551234567"},
                    {"title": "Telegram İletişim", "url": "https://t.me/ayse_yilmaz"}
                ],
                "gallery": [
                    {"url": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400", "active": True, "order": 0},
                    {"url": "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400", "active": True, "order": 1}
                ],
                "comments": [
                    {"masked_name": "ME*** AL***", "rating": 5, "text": "Çok profesyonel ve güvenilir. Kesinlikle tavsiye ederim!", "created_at": "2025-01-10T10:00:00Z"},
                    {"masked_name": "AH*** YI***", "rating": 5, "text": "Harika bir deneyimdi, teşekkürler!", "created_at": "2025-01-12T14:30:00Z"}
                ],
                "active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "slug": "zeynep-kaya",
                "name": "Zeynep Kaya",
                "cover_image": "https://images.unsplash.com/photo-1586710743864-260430279452?crop=entropy&cs=srgb&fm=jpg&q=85",
                "bio": "Ankara merkezli içerik yaratıcısı. Sizinle özel anlarımı paylaşıyorum.",
                "location": "Ankara, Türkiye",
                "tags": ["Model", "Influencer"],
                "verified": True,
                "contact_links": [
                    {"title": "WhatsApp", "url": "https://wa.me/905559876543"}
                ],
                "gallery": [
                    {"url": "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400", "active": True, "order": 0}
                ],
                "comments": [
                    {"masked_name": "CE*** ÖZ***", "rating": 5, "text": "Çok memnun kaldım, teşekkürler!", "created_at": "2025-01-11T16:00:00Z"}
                ],
                "active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "slug": "elif-demir",
                "name": "Elif Demir",
                "cover_image": "https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg",
                "bio": "İzmir'den selamlar! Samimi ve güvenilir içerikler sunuyorum.",
                "location": "İzmir, Türkiye",
                "tags": ["Model", "Creator"],
                "verified": False,
                "contact_links": [
                    {"title": "Telegram", "url": "https://t.me/elif_demir"}
                ],
                "gallery": [],
                "comments": [],
                "active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        await db.profiles.insert_many(seed_profiles)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()