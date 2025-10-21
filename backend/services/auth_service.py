import aiohttp
from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Any
from motor.motor_asyncio import AsyncIOMotorDatabase
from models.user import User, Session, UserResponse

EMERGENT_SESSION_API = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"

class AuthService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.users_collection = db.users
        self.sessions_collection = db.sessions
    
    async def process_session_id(self, session_id: str) -> Dict[str, Any]:
        """Process Emergent OAuth session_id and create user session"""
        
        # Call Emergent API to get session data
        async with aiohttp.ClientSession() as http_session:
            headers = {"X-Session-ID": session_id}
            async with http_session.get(EMERGENT_SESSION_API, headers=headers) as response:
                if response.status != 200:
                    raise Exception(f"Failed to validate session: {response.status}")
                
                session_data = await response.json()
        
        # Extract user data
        user_id = session_data['id']
        email = session_data['email']
        name = session_data['name']
        picture = session_data.get('picture')
        session_token = session_data['session_token']
        
        # Check if user exists
        existing_user = await self.users_collection.find_one({"user_id": user_id})
        
        if not existing_user:
            # Create new user
            user = User(
                user_id=user_id,
                email=email,
                name=name,
                picture=picture,
                role="Registered Nurse"
            )
            await self.users_collection.insert_one(user.dict())
        else:
            # Update last login
            await self.users_collection.update_one(
                {"user_id": user_id},
                {"$set": {"last_login": datetime.utcnow()}}
            )
        
        # Create session
        session = Session(
            user_id=user_id,
            session_token=session_token,
            expires_at=datetime.now(timezone.utc) + timedelta(days=7)
        )
        
        # Store session
        await self.sessions_collection.insert_one(session.dict())
        
        return {
            "user": UserResponse(
                id=user_id,
                email=email,
                name=name,
                picture=picture,
                role=existing_user['role'] if existing_user else "Registered Nurse"
            ).dict(),
            "session_token": session_token
        }
    
    async def get_user_from_token(self, session_token: str) -> Optional[UserResponse]:
        """Get user from session token"""
        
        # Find session
        session = await self.sessions_collection.find_one({"session_token": session_token})
        
        if not session:
            return None
        
        # Check if expired
        if session['expires_at'] < datetime.now(timezone.utc):
            await self.sessions_collection.delete_one({"session_token": session_token})
            return None
        
        # Get user
        user = await self.users_collection.find_one({"user_id": session['user_id']})
        
        if not user:
            return None
        
        return UserResponse(
            id=user['user_id'],
            email=user['email'],
            name=user['name'],
            picture=user.get('picture'),
            role=user['role']
        )
    
    async def logout(self, session_token: str) -> bool:
        """Delete session"""
        result = await self.sessions_collection.delete_one({"session_token": session_token})
        return result.deleted_count > 0