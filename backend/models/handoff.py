from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Dict, Any
import uuid

class ChecklistItem(BaseModel):
    id: str
    label: str
    category: str
    required: bool

class ValidationResult(BaseModel):
    checked_items: List[str]
    missing_items: List[ChecklistItem]
    completeness: int  # 0-100
    is_complete: bool
    ai_analysis: str

class HandoffSession(BaseModel):
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    patient_id: str
    patient_name: str
    nurse_from: str
    nurse_to: str
    handoff_text: str
    validation_result: ValidationResult
    status: str = "completed"  # in_progress, completed, flagged
    duration_seconds: Optional[int] = None
    start_time: datetime
    end_time: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class HandoffCreate(BaseModel):
    patient_id: str
    patient_name: str
    nurse_from: str
    nurse_to: str
    handoff_text: str
    duration_seconds: Optional[int] = None
    start_time: datetime

class ValidateHandoffRequest(BaseModel):
    handoff_text: str