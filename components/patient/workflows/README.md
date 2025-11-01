# Workflow-Based Patient Profile Components

This directory contains workflow-specific patient profile components. Each workflow has its own set of components organized in separate folders.

## Structure

```
workflows/
├── cancer_workflow/
│   ├── DealHeader.tsx       # Cancer-specific header with Care Plan section
│   ├── LeftPanel.tsx        # Patient details panel
│   ├── RightPanel.tsx       # Tabs for prescriptions, tasks, etc.
│   ├── PatientProfile.tsx   # Main cancer workflow profile component
│   └── index.ts             # Exports
│
├── default_workflow/
│   ├── DealHeader.tsx       # Standard header with IP Potential badge
│   ├── LeftPanel.tsx        # Patient details panel
│   ├── RightPanel.tsx       # Tabs for prescriptions, tasks, etc.
│   ├── PatientProfile.tsx   # Main default workflow profile component
│   └── index.ts             # Exports
│
├── shared/                  # Shared components (future use)
├── WorkflowResolver.tsx     # Dynamic workflow component loader
├── index.ts                 # Main exports
└── README.md               # This file
```

## How It Works

### 1. API Response
The patient profile API returns a `workflow_type` field:
```json
{
  "patient_id": "123",
  "workflow_type": "cancer_workflow",
  ...
}
```

### 2. Workflow Resolver
The `WorkflowResolver` component reads the `workflow_type` and dynamically imports the appropriate profile component:

```tsx
<WorkflowResolver patient={patientData} />
```

### 3. Component Rendering
Based on the `workflow_type`, the resolver loads:
- `cancer_workflow` → `CancerWorkflowProfile`
- `default_workflow` → `DefaultWorkflowProfile`
- (fallback) → `DefaultWorkflowProfile`

## Adding a New Workflow

To add a new workflow (e.g., `diabetes_workflow`):

### Step 1: Create Folder Structure
```bash
mkdir components/patient/workflows/diabetes_workflow
```

### Step 2: Create Components
Create the following files in `diabetes_workflow/`:
- `DealHeader.tsx` - Workflow-specific header
- `LeftPanel.tsx` - Patient details (can copy from another workflow and customize)
- `RightPanel.tsx` - Tabs and content (can copy from another workflow and customize)
- `PatientProfile.tsx` - Main profile component
- `index.ts` - Exports

### Step 3: Create index.ts
```typescript
export { PatientProfile as DiabetesWorkflowProfile } from "./PatientProfile";
export { DealHeader } from "./DealHeader";
export { LeftPanel } from "./LeftPanel";
export { RightPanel } from "./RightPanel";
```

### Step 4: Update WorkflowResolver
Add the new workflow to `WorkflowResolver.tsx`:

```typescript
const DiabetesWorkflowProfile = dynamic(
  () => import("./diabetes_workflow").then((mod) => mod.DiabetesWorkflowProfile),
  {
    loading: () => <div>Loading Diabetes Workflow...</div>,
  }
);

// In the switch statement:
switch (workflowType) {
  case "cancer_workflow":
    return CancerWorkflowProfile;

  case "diabetes_workflow":
    return DiabetesWorkflowProfile;

  case "default_workflow":
  default:
    return DefaultWorkflowProfile;
}
```

### Step 5: Update Main Exports
Add to `workflows/index.ts`:
```typescript
export { DiabetesWorkflowProfile } from "./diabetes_workflow";
```

## Workflow-Specific Customization

Each workflow can have completely different:
- **UI Components**: Different layouts, sections, badges
- **Data Fields**: Show/hide specific patient information
- **Tabs**: Different tabs in the right panel
- **Business Logic**: Workflow-specific validations, calculations

## Example: Cancer Workflow vs Default Workflow

### Cancer Workflow Features:
- ✅ Care Plan section with treatment details
- ✅ Stage, Fraction, Cycle badges
- ✅ Treatment pathway visualization
- ❌ No IP Potential badge

### Default Workflow Features:
- ✅ IP Potential badge
- ✅ Standard patient information
- ❌ No Care Plan section
- ❌ No cancer-specific fields

## Benefits

1. **Clean Separation**: Each workflow has its own components
2. **Easy Maintenance**: Changes to one workflow don't affect others
3. **Scalability**: Add new workflows without touching existing code
4. **Code Splitting**: Dynamic imports reduce initial bundle size
5. **Type Safety**: Full TypeScript support across all workflows

## Usage in Pages

```tsx
import { PatientProfileV2 } from "@/components/patient/v2/patient-profilev2";

export default function PatientPage({ patientData }) {
  return <PatientProfileV2 patient={patientData} />;
}
```

The `PatientProfileV2` component automatically uses `WorkflowResolver` to render the correct workflow.
