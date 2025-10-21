# HVS Backend Implementation Contract

## Overview
This document outlines the backend implementation for the Hand-Off Validation System (HVS), detailing API contracts, data models, and integration points between frontend and backend.

## Technology Stack
- **AI/LLM**: OpenAI GPT-5 (via emergentintegrations with EMERGENT_LLM_KEY)
- **Authentication**: Emergent Google OAuth
- **Database**: MongoDB (Motor async driver)
- **Framework**: FastAPI

## Data Models

### User Model
```python
{
    "_id": ObjectId,
    "user_id": str,  # From Emergent auth
    "email": str,
    "name": str,
    "picture": str,
    "role": str,  # "Registered Nurse", "Doctor", etc.
    "created_at": datetime,
    "last_login": datetime
}
```

### Session Model (Authentication)
```python
{
    "_id": ObjectId,
    "user_id": str,
    "session_token": str,  # From Emergent auth
    "expires_at": datetime,  # 7 days from creation
    "created_at": datetime
}
```

### HandoffSession Model
```python
{
    "_id": ObjectId,
    "session_id": str,  # Unique handoff session ID
    "user_id": str,  # Clinician who created it
    "patient_id": str,
    "patient_name": str,
    "nurse_from": str,
    "nurse_to": str,
    "handoff_text": str,  # Full handoff conversation
    "validation_result": {
        "checked_items": [str],  # List of checklist item IDs
        "missing_items": [
            {
                "id": str,
                "label": str,
                "category": str,
                "required": bool
            }
        ],
        "completeness": int,  # 0-100
        "is_complete": bool,
        "ai_analysis": str  # Detailed AI feedback
    },
    "status": str,  # "in_progress", "completed", "flagged"
    "duration_seconds": int,
    "start_time": datetime,
    "end_time": datetime,
    "created_at": datetime,
    "updated_at": datetime
}
```

## API Endpoints

### Authentication Endpoints

#### POST /api/auth/session
Process Emergent OAuth session_id and create user session
**Request Headers**: 
- X-Session-ID: {session_id from Emergent}
**Response**: 
```json
{
    "user": {
        "id": "user-123",
        "email": "sarah@hospital.com",
        "name": "Dr. Sarah Johnson",
        "picture": "https://...",
        "role": "Registered Nurse"
    },
    "session_token": "token-xyz"
}
```
**Sets Cookie**: session_token (httpOnly, secure, 7 days)

#### GET /api/auth/me
Get current authenticated user
**Request**: Cookie or Authorization header
**Response**: User object

#### POST /api/auth/logout
Logout and clear session
**Response**: {"message": "Logged out successfully"}

### Handoff Endpoints

#### POST /api/handoffs/validate
Validate handoff text using AI (real-time validation)
**Request**:
```json
{
    "handoff_text": "Patient John Doe..."
}
```
**Response**:
```json
{
    "checked_items": ["patient_id", "diagnosis", ...],
    "missing_items": [...],
    "completeness": 85,
    "is_complete": false,
    "ai_analysis": "The handoff includes most critical information. Missing: Code status not mentioned..."
}
```

#### POST /api/handoffs
Create/save a handoff session
**Request**:
```json
{
    "patient_id": "PT-2547",
    "patient_name": "John Doe",
    "nurse_from": "Sarah Johnson",
    "nurse_to": "Michael Chen",
    "handoff_text": "Patient is...",
    "duration_seconds": 480,
    "start_time": "2025-01-15T14:30:00Z"
}
```
**Response**: HandoffSession object

#### GET /api/handoffs
Get user's handoff history
**Query Params**: 
- limit (default: 50)
- skip (default: 0)
- status (optional filter)
**Response**: List of HandoffSession objects

#### GET /api/handoffs/{session_id}
Get specific handoff session details
**Response**: HandoffSession object

## AI Validation Logic

### System Prompt for GPT-5
```
You are a clinical handoff validation assistant following SBAR protocol.
Analyze the provided handoff text and identify which required items are present.

SBAR Checklist:
- Situation: Patient ID, Primary Diagnosis, Chief Complaint
- Background: Vital Signs, Allergies, Current Medications
- Assessment: Pain Score, Code Status, Recent Lab Results (optional)
- Recommendation: Treatment Recommendations, Pending Orders (optional), Follow-up Actions

Return a JSON response with:
1. checked_items: Array of item IDs found
2. missing_items: Array of missing required items
3. ai_analysis: Brief feedback on completeness and quality
```

## Frontend Integration Changes

### Remove Mock Data
- Delete keyword matching from `validateHandoffText()` in mock.js
- Remove mock login logic from Login.jsx

### Add API Calls
1. **Login.jsx**: Call Emergent OAuth URL, process session_id, call /api/auth/session
2. **Dashboard.jsx**: Check auth on mount, call /api/auth/me
3. **HandoffSession.jsx**: 
   - Real-time validation: Call /api/handoffs/validate as user types (debounced)
   - Save handoff: Call POST /api/handoffs on completion
4. **HandoffHistory.jsx**: Fetch from /api/handoffs

### Environment Variables
Frontend already has REACT_APP_BACKEND_URL configured.

## Implementation Order
1. Install emergentintegrations library
2. Add EMERGENT_LLM_KEY to backend/.env
3. Create database models (models/)
4. Implement authentication routes (routes/auth.py)
5. Implement handoff routes with AI validation (routes/handoffs.py)
6. Create AI validation service (services/ai_validator.py)
7. Update frontend to use real APIs
8. Test authentication flow
9. Test handoff creation and validation
10. Test history retrieval

## Security Notes
- All handoff data contains PHI - ensure HIPAA compliance
- Use httpOnly cookies for session tokens
- Validate all inputs
- Log access to handoff records for audit trails
