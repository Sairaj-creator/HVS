from fastapi import APIRouter, HTTPException, Header, Response, Cookie, Request
from typing import Optional
from services.auth_service import AuthService
from models.user import UserResponse
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter()

def get_auth_service(db: AsyncIOMotorDatabase) -> AuthService:
    return AuthService(db)

@router.post("/session")
async def process_session(
    request: Request,
    response: Response,
    x_session_id: Optional[str] = Header(None, alias="X-Session-ID")
):
    """Process Emergent OAuth session_id and create user session"""
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-ID header required")
    
    try:
        db = request.app.state.db
        auth_service = get_auth_service(db)
        result = await auth_service.process_session_id(x_session_id)
        
        # Set httpOnly cookie
        response.set_cookie(
            key="session_token",
            value=result['session_token'],
            httponly=True,
            secure=True,
            samesite="none",
            max_age=7 * 24 * 60 * 60,  # 7 days
            path="/"
        )
        
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/me", response_model=UserResponse)
async def get_current_user(
    request: Request,
    session_token: Optional[str] = Cookie(None),
    authorization: Optional[str] = Header(None)
):
    """Get current authenticated user"""
    
    # Try cookie first, then Authorization header
    token = session_token
    if not token and authorization:
        if authorization.startswith("Bearer "):
            token = authorization[7:]
        else:
            token = authorization
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    db = request.app.state.db
    auth_service = get_auth_service(db)
    user = await auth_service.get_user_from_token(token)
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    
    return user

@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    session_token: Optional[str] = Cookie(None)
):
    """Logout and clear session"""
    if session_token:
        db = request.app.state.db
        auth_service = get_auth_service(db)
        await auth_service.logout(session_token)
    
    # Clear cookie
    response.delete_cookie(
        key="session_token",
        path="/",
        samesite="none",
        secure=True
    )
    
    return {"message": "Logged out successfully"}