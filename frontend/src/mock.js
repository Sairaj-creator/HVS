// Mock data and validation logic for HVS

// SBAR Protocol Checklist Items
export const sbarChecklist = [
  { id: 'patient_id', label: 'Patient Identifier', category: 'Situation', required: true },
  { id: 'diagnosis', label: 'Primary Diagnosis', category: 'Situation', required: true },
  { id: 'chief_complaint', label: 'Chief Complaint', category: 'Situation', required: true },
  { id: 'vital_signs', label: 'Current Vital Signs', category: 'Background', required: true },
  { id: 'allergies', label: 'Allergies', category: 'Background', required: true },
  { id: 'medications', label: 'Current Medications', category: 'Background', required: true },
  { id: 'pain_score', label: 'Pain Score', category: 'Assessment', required: true },
  { id: 'code_status', label: 'Code Status', category: 'Assessment', required: true },
  { id: 'lab_results', label: 'Recent Lab Results', category: 'Assessment', required: false },
  { id: 'recommendations', label: 'Treatment Recommendations', category: 'Recommendation', required: true },
  { id: 'pending_orders', label: 'Pending Orders/Tests', category: 'Recommendation', required: false },
  { id: 'follow_up', label: 'Follow-up Actions', category: 'Recommendation', required: true }
];

// Mock handoff history
export const mockHandoffHistory = [
  {
    id: 'handoff-001',
    patientId: 'PT-2547',
    patientName: 'John Doe',
    date: new Date('2025-01-15T14:30:00'),
    nurseFrom: 'Sarah Johnson',
    nurseTo: 'Michael Chen',
    status: 'completed',
    completeness: 100,
    duration: '8 minutes',
    flaggedItems: []
  },
  {
    id: 'handoff-002',
    patientId: 'PT-2548',
    patientName: 'Jane Smith',
    date: new Date('2025-01-15T14:15:00'),
    nurseFrom: 'Sarah Johnson',
    nurseTo: 'Michael Chen',
    status: 'completed',
    completeness: 92,
    duration: '6 minutes',
    flaggedItems: ['lab_results']
  },
  {
    id: 'handoff-003',
    patientId: 'PT-2549',
    patientName: 'Robert Williams',
    date: new Date('2025-01-15T14:00:00'),
    nurseFrom: 'Sarah Johnson',
    nurseTo: 'Michael Chen',
    status: 'completed',
    completeness: 100,
    duration: '10 minutes',
    flaggedItems: []
  }
];

// AI validation logic (mocked)
export const validateHandoffText = (text) => {
  const lowerText = text.toLowerCase();
  const checkedItems = [];
  const missingItems = [];
  
  // Simple keyword matching for demo
  const keywords = {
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
  };
  
  sbarChecklist.forEach(item => {
    const itemKeywords = keywords[item.id];
    const found = itemKeywords.some(keyword => lowerText.includes(keyword));
    
    if (found) {
      checkedItems.push(item.id);
    } else if (item.required) {
      missingItems.push(item);
    }
  });
  
  const completeness = Math.round((checkedItems.length / sbarChecklist.filter(i => i.required).length) * 100);
  
  return {
    checkedItems,
    missingItems,
    completeness,
    isComplete: missingItems.length === 0
  };
};

// Sample handoff text for demo
export const sampleHandoffText = `Patient is John Doe in Bed 12A, 68-year-old male.

Diagnosed with acute myocardial infarction, admitted 48 hours ago.

Current vitals: BP 128/82, HR 76, Temp 98.6F, O2 sat 96% on room air.

No known drug allergies.

Currently on aspirin 81mg daily, lisinopril 10mg daily, and metoprolol 25mg twice daily.

Patient reports pain score of 2/10, well controlled.

Recent labs show troponin trending down, BNP stable.

Recommend continuing current cardiac medications and monitoring.

Follow up with cardiology consult tomorrow morning.`;