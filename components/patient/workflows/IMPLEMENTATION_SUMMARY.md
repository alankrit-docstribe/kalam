# Workflow-Based Patient Profile - Implementation Summary

## ✅ What Was Built

A complete workflow-based patient profile system that **automatically detects and renders** the appropriate UI based on the patient's workflow type from the API response.

---

## 📊 How Workflow Detection Works

The system uses **smart detection** with fallback mechanisms:

### Priority 1: workflows Array (PRIMARY)
```json
{
  "patient": {
    "workflows": [
      {
        "workflow_code": "cancer_workflow"  // ← This is used first!
      }
    ]
  }
}
```

### Priority 2: workflow_type Field
```json
{
  "patient": {
    "workflow_type": "cancer_workflow"  // ← Fallback if workflows array not available
  }
}
```

### Priority 3: Clinical Data Analysis
If both above are null/empty, the system analyzes:
- Primary diagnosis (e.g., "Secondary neck metastasis", "Ca cervix")
- Care pathway (e.g., "radiation therapy (vmat)")
- Department (e.g., "Radiation Oncology")
- Task actions source (e.g., "cancer_care_plan")

### Priority 4: Default Fallback
If nothing matches → Uses `default_workflow`

---

## 🎯 For Your Patient Example

Based on the JSON you provided:
```json
{
  "workflow_type": null,  // ← This is null
  "workflows": [
    {
      "workflow_code": "cancer_workflow"  // ✅ This will be used!
    }
  ],
  "clinical_summary": {
    "patient_profile": {
      "primary_diagnosis": "Secondary neck metastasis",
      "care_pathway": "radiation therapy (vmat)",
      "department": "Radiation Oncology"
    }
  }
}
```

**Detection Result:** `cancer_workflow` ✅

**Fallback Detection:** Even if `workflows` array was missing, the system would detect `cancer_workflow` from:
- Diagnosis contains "metasta"
- Care pathway contains "radiation"
- Department is "Radiation Oncology"

---

## 🎨 What Renders for Each Workflow

### Cancer Workflow (cancer_workflow)
**Components Loaded:** `components/patient/workflows/cancer_workflow/`

**DealHeader Shows:**
- Patient name
- Risk Level badge
- **Care Plan section** with:
  - Heart icon + "Care Plan:" label
  - Treatment Type badge (Radio + Chemo)
  - Diagnosis (Dx: Secondary neck metastasis)
  - (Stage, Fraction, Cycle if available)

### Default Workflow (default_workflow)
**Components Loaded:** `components/patient/workflows/default_workflow/`

**DealHeader Shows:**
- Patient name
- **IP Potential** badge
- Risk Level badge
- **No Care Plan section**

---

## 📁 File Structure Created

```
components/patient/workflows/
├── cancer_workflow/
│   ├── DealHeader.tsx          # Cancer-specific header
│   ├── LeftPanel.tsx           # Patient details
│   ├── RightPanel.tsx          # Tabs
│   ├── PatientProfile.tsx      # Main component
│   └── index.ts
│
├── default_workflow/
│   ├── DealHeader.tsx          # Standard header
│   ├── LeftPanel.tsx           # Patient details
│   ├── RightPanel.tsx          # Tabs
│   ├── PatientProfile.tsx      # Main component
│   └── index.ts
│
├── WorkflowResolver.tsx        # 🔑 Smart component loader
├── index.ts
└── README.md

lib/utils/
└── workflow-detector.ts        # 🧠 Smart detection logic

lib/types/
└── patient.types.ts            # Updated with WorkflowConfig interface
```

---

## 🚀 Usage

**In your page/component:**
```tsx
import { PatientProfileV2 } from "@/components/patient/v2/patient-profilev2";

export default function PatientPage({ patientData }) {
  return <PatientProfileV2 patient={patientData} />;
}
```

That's it! The system automatically:
1. Reads `patient.workflows[0].workflow_code`
2. Detects the workflow type
3. Loads the correct components
4. Renders the appropriate UI

---

## 🔍 Console Logs (For Debugging)

When you open a patient, check the browser console:

```
✅ Using workflow_code from workflows array: cancer_workflow
Patient workflow_type: null
Detected workflow: cancer_workflow
Patient diagnosis: Secondary neck metastasis – unknown primary
Patient department: Radiation Oncology
```

---

## ➕ Adding New Workflows (Future)

1. Create folder: `workflows/diabetes_workflow/`
2. Copy components from existing workflow
3. Customize the UI
4. Update `WorkflowResolver.tsx`:
```tsx
const DiabetesWorkflowProfile = dynamic(
  () => import("./diabetes_workflow").then((mod) => mod.DiabetesWorkflowProfile)
);

// Add to switch:
case "diabetes_workflow":
  return DiabetesWorkflowProfile;
```
5. Done! No changes to existing workflows needed

---

## ✨ Key Features

✅ **Automatic Detection** - No manual configuration needed
✅ **Multiple Fallbacks** - Works even if primary data is missing
✅ **Type Safe** - Full TypeScript support
✅ **Code Splitting** - Dynamic imports reduce bundle size
✅ **Clean Separation** - Each workflow has its own components
✅ **Easy to Extend** - Add new workflows without touching existing code
✅ **Smart Matching** - Detects cancer patients from diagnosis/department

---

## 🎯 Real-World Example

Your patient "Mr Raman Narpanathan":
- Has `workflow_code: "cancer_workflow"` in workflows array
- Will render the **Cancer Workflow UI** with Care Plan section
- Shows VMAT treatment details
- Displays radiation therapy badges
- Everything happens automatically! 🚀
