from fastapi import APIRouter, HTTPException, Depends, Request, Cookie, Header
from typing import Optional, List
from models.handoff import HandoffSession, HandoffCreate, ValidateHandoffRequest, ValidationResult
from services.ai_validator import AIValidator
from services.auth_service import AuthService
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter()

async def get_current_user_id(request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)) -> str:
    """Get current authenticated user ID"""
    token = session_token
    if not token and authorization:
        if authorization.startswith("Bearer "):
            token = authorization[7:]
        else:
            token = authorization
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    db = request.app.state.db
    auth_service = AuthService(db)
    user = await auth_service.get_user_from_token(token)
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    
    return user.id

@router.post("/validate", response_model=ValidationResult)
async def validate_handoff(request: ValidateHandoffRequest):
    """Validate handoff text using AI (real-time validation)"""
    try:
        validator = AIValidator()
        result = await validator.validate_handoff(request.handoff_text)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Validation failed: {str(e)}")

@router.post("", response_model=HandoffSession)
async def create_handoff(
    request: Request,
    handoff: HandoffCreate,
    user_id: str = Depends(get_current_user_id)
):
    """Create/save a handoff session"""
    try:
        # Validate handoff text
        validator = AIValidator()
        validation_result = await validator.validate_handoff(handoff.handoff_text)
        
        # Create handoff session
        handoff_session = HandoffSession(
            user_id=user_id,
            patient_id=handoff.patient_id,
            patient_name=handoff.patient_name,
            nurse_from=handoff.nurse_from,
            nurse_to=handoff.nurse_to,
            handoff_text=handoff.handoff_text,
            validation_result=validation_result,
            duration_seconds=handoff.duration_seconds,
            start_time=handoff.start_time,
            status="completed" if validation_result.is_complete else "flagged"
        )
        
        # Save to database
        db = request.app.state.db
        await db.handoffs.insert_one(handoff_session.dict())
        
        return handoff_session
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create handoff: {str(e)}")

@router.get("", response_model=List[HandoffSession])
async def get_handoffs(
    request: Request,
    user_id: str = Depends(get_current_user_id),
    limit: int = 50,
    skip: int = 0,
    status: Optional[str] = None
):
    """Get user's handoff history"""
    try:
        db = request.app.state.db
        
        # Build query
        query = {"user_id": user_id}
        if status:
            query["status"] = status
        
        # Get handoffs
        cursor = db.handoffs.find(query).sort("created_at", -1).skip(skip).limit(limit)
        handoffs = await cursor.to_list(length=limit)
        
        return [HandoffSession(**handoff) for handoff in handoffs]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve handoffs: {str(e)}")

@router.get("/{session_id}", response_model=HandoffSession)
async def get_handoff(
    request: Request,
    session_id: str,
    user_id: str = Depends(get_current_user_id)
):
    """Get specific handoff session details"""
    try:
        db = request.app.state.db
        handoff = await db.handoffs.find_one({"session_id": session_id, "user_id": user_id})
        
        if not handoff:
            raise HTTPException(status_code=404, detail="Handoff not found")
        
        return HandoffSession(**handoff)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve handoff: {str(e)}")