import os
import json
from typing import Dict, Any
from models.handoff import ValidationResult, ChecklistItem

# Optional import for Emergent LLM integrations. Fall back gracefully if unavailable.
try:
    from emergentintegrations.llm.chat import LlmChat, UserMessage  # type: ignore
    _EMERGENT_AVAILABLE = True
except Exception:
    LlmChat = None  # type: ignore
    UserMessage = None  # type: ignore
    _EMERGENT_AVAILABLE = False

# SBAR Checklist
SBAR_CHECKLIST = [
    {"id": "patient_id", "label": "Patient Identifier", "category": "Situation", "required": True},
    {"id": "diagnosis", "label": "Primary Diagnosis", "category": "Situation", "required": True},
    {"id": "chief_complaint", "label": "Chief Complaint", "category": "Situation", "required": True},
    {"id": "vital_signs", "label": "Current Vital Signs", "category": "Background", "required": True},
    {"id": "allergies", "label": "Allergies", "category": "Background", "required": True},
    {"id": "medications", "label": "Current Medications", "category": "Background", "required": True},
    {"id": "pain_score", "label": "Pain Score", "category": "Assessment", "required": True},
    {"id": "code_status", "label": "Code Status", "category": "Assessment", "required": True},
    {"id": "lab_results", "label": "Recent Lab Results", "category": "Assessment", "required": False},
    {"id": "recommendations", "label": "Treatment Recommendations", "category": "Recommendation", "required": True},
    {"id": "pending_orders", "label": "Pending Orders/Tests", "category": "Recommendation", "required": False},
    {"id": "follow_up", "label": "Follow-up Actions", "category": "Recommendation", "required": True}
]

class AIValidator:
    def __init__(self):
        # Allow running without the LLM key or library by using a robust fallback
        self.api_key = os.environ.get('EMERGENT_LLM_KEY')
        self.can_use_llm = bool(self.api_key) and _EMERGENT_AVAILABLE
    
    async def validate_handoff(self, handoff_text: str) -> ValidationResult:
        """Validate handoff text using OpenAI GPT-5 when available; fallback otherwise"""
        # If LLM integration is unavailable, use the deterministic keyword-based fallback
        if not self.can_use_llm:
            return self._fallback_validation(handoff_text)

        system_message = """You are a clinical handoff validation assistant following SBAR protocol.
Analyze the provided handoff text and identify which required items are present.

SBAR Checklist:
- Situation: Patient ID, Primary Diagnosis, Chief Complaint
- Background: Vital Signs, Allergies, Current Medications
- Assessment: Pain Score, Code Status, Recent Lab Results (optional)
- Recommendation: Treatment Recommendations, Pending Orders (optional), Follow-up Actions

Return ONLY a valid JSON object (no markdown, no code blocks) with this structure:
{
  "checked_items": ["patient_id", "diagnosis", ...],
  "missing_items": ["code_status", "pain_score", ...],
  "ai_analysis": "Brief feedback on completeness and quality"
}

Be thorough but concise. If code status or pain score is not explicitly mentioned, mark them as missing."""
        
        try:
            # Initialize LLM chat
            chat = LlmChat(  # type: ignore[arg-type]
                api_key=self.api_key,
                session_id=f"validation-{id(handoff_text)}",
                system_message=system_message
            ).with_model("openai", "gpt-5")

            # Create user message
            user_message = UserMessage(
                text=f"Analyze this handoff:\n\n{handoff_text}"
            )

            # Get AI response
            response = await chat.send_message(user_message)

            # Parse response
            response_text = response.strip()

            # Remove markdown code blocks if present
            if response_text.startswith('```'):
                lines = response_text.split('\n')
                response_text = '\n'.join(lines[1:-1]) if len(lines) > 2 else response_text

            response_text = response_text.strip()
            if response_text.startswith('json'):
                response_text = response_text[4:].strip()

            result = json.loads(response_text)

            # Build missing items with full details
            missing_items = []
            for item_id in result.get('missing_items', []):
                item_data = next((item for item in SBAR_CHECKLIST if item['id'] == item_id), None)
                if item_data:
                    missing_items.append(ChecklistItem(**item_data))

            # Calculate completeness (required items only)
            required_items = [item for item in SBAR_CHECKLIST if item['required']]
            checked_count = len([
                item for item in result.get('checked_items', [])
                if any(r['id'] == item for r in required_items)
            ])
            completeness = round((checked_count / len(required_items)) * 100) if required_items else 0

            return ValidationResult(
                checked_items=result.get('checked_items', []),
                missing_items=missing_items,
                completeness=completeness,
                is_complete=len(missing_items) == 0,
                ai_analysis=result.get('ai_analysis', 'Validation completed')
            )

        except json.JSONDecodeError as e:
            # Fallback to basic validation if AI fails
            print(f"JSON decode error: {e}.")
            return self._fallback_validation(handoff_text)
        except Exception as e:
            print(f"AI validation error: {e}")
            return self._fallback_validation(handoff_text)
    
    def _fallback_validation(self, handoff_text: str) -> ValidationResult:
        """Fallback keyword-based validation"""
        lower_text = handoff_text.lower()
        checked_items = []
        
        keywords = {
            'patient_id': ['patient', 'id', 'name', 'bed'],
            'diagnosis': ['diagnosis', 'diagnosed', 'condition'],
            'chief_complaint': ['complaint', 'admitted', 'presenting'],
            'vital_signs': ['vital', 'bp', 'blood pressure', 'heart rate', 'temp', 'temperature', 'o2', 'oxygen'],
            'allergies': ['allergy', 'allergies', 'allergic', 'nkda', 'no known'],
            'medications': ['medication', 'meds', 'drug', 'prescribed'],
            'pain_score': ['pain', 'pain score', 'pain level'],
            'code_status': ['code', 'dnr', 'full code', 'code status'],
            'lab_results': ['lab', 'labs', 'test results', 'bloodwork'],
            'recommendations': ['recommend', 'plan', 'treatment', 'continue'],
            'pending_orders': ['pending', 'ordered', 'scheduled'],
            'follow_up': ['follow', 'monitor', 'watch', 'check']
        }
        
        for item_id, item_keywords in keywords.items():
            if any(keyword in lower_text for keyword in item_keywords):
                checked_items.append(item_id)
        
        required_items = [item for item in SBAR_CHECKLIST if item['required']]
        missing_items = [
            ChecklistItem(**item)
            for item in required_items
            if item['id'] not in checked_items
        ]

        # Only count required items towards completeness
        required_ids = {item['id'] for item in required_items}
        checked_required = sum(1 for cid in checked_items if cid in required_ids)
        completeness = round((checked_required / len(required_items)) * 100) if required_items else 0
        
        return ValidationResult(
            checked_items=checked_items,
            missing_items=missing_items,
            completeness=completeness,
            is_complete=len(missing_items) == 0,
            ai_analysis="Validation completed using keyword matching (AI unavailable)"
        )