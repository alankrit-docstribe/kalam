# Cancer Workflow Task Mapping

## How Tasks are Categorized

The cancer workflow organizes tasks into **4 main categories** based on the `action_type` field from the API:

### 1. Radiation 🟣
**Icon:** Zap (Lightning bolt)
**Color:** Purple
**Frequency:** Daily

**Mapping Rules:**
- `action_type` contains: "radiation", "rt", "vmat"

**Example from your data:**
```json
{
  "action_type": "radiation",
  "title": "VMAT Planning / Simulation",
  "description": "Generate treatment plan for VMAT to neck nodes"
}
```
✅ **Maps to:** Radiation category

---

### 2. Chemotherapy 🔵
**Icon:** Syringe
**Color:** Blue
**Frequency:** Cyclic

**Mapping Rules:**
- `action_type` contains: "chemo", "chemotherapy"

**Example:**
```json
{
  "action_type": "chemotherapy",
  "title": "Chemo Day (Cycle 4 / 6)"
}
```
✅ **Maps to:** Chemotherapy category

---

### 3. Doctor Review 🟢
**Icon:** Stethoscope
**Color:** Green
**Frequency:** Weekly

**Mapping Rules:**
- `action_type` contains: "doctor", "review", "consultation", "follow-up", "followup"

**Example:**
```json
{
  "action_type": "doctor_review",
  "title": "Weekly doctor review during RT"
}
```
✅ **Maps to:** Doctor Review category

---

### 4. Investigations 🔷
**Icon:** ClipboardList
**Color:** Cyan
**Frequency:** As needed

**Mapping Rules:**
- `action_type` = "investigation" OR anything that doesn't match above categories

**Examples from your data:**
```json
{
  "action_type": "investigation",
  "title": "ECHO",
  "description": "Cardiac evaluation"
}
{
  "action_type": "investigation",
  "title": "Blood Routine",
  "description": "Baseline laboratory evaluation"
}
{
  "action_type": "investigation",
  "title": "Ultrasound Abdomen",
  "description": "Baseline abdomen screening"
}
{
  "action_type": "investigation",
  "title": "CT Head & Neck Plain + Contrast (Planning)",
  "description": "Imaging required for VMAT planning including neck glands"
}
```
✅ **Maps to:** Investigations category

---

## Your Patient's Tasks

Based on the sample API response you provided, here's how the tasks will be displayed:

### Radiation (1 task)
- **VMAT Planning / Simulation**
  - Description: Generate treatment plan for VMAT to neck nodes
  - Priority: High
  - Status: Pending

### Investigations (4 tasks)
- **ECHO**
  - Description: Cardiac evaluation
  - Priority: Medium
  - Status: Pending

- **Blood Routine**
  - Description: Baseline laboratory evaluation
  - Priority: Medium
  - Status: Pending

- **Ultrasound Abdomen**
  - Description: Baseline abdomen screening
  - Priority: Medium
  - Status: Pending

- **CT Head & Neck Plain + Contrast (Planning)**
  - Description: Imaging required for VMAT planning including neck glands
  - Priority: Medium
  - Status: Pending

---

## Task Display Features

Each task shows:
- ✅ Task title
- ✅ Description (if different from title)
- ✅ Status badge (Pending/Scheduled/Completed)
- ✅ Priority indicator (High/Medium/Low) with color coding
- ✅ Click to schedule button
- ✅ Revert and Delete buttons

### Priority Colors:
- 🔴 High → Red
- 🟠 Medium → Orange
- ⚪ Low → Gray

### Status Badges:
- 🟡 Pending → Yellow
- 🔵 Scheduled → Blue
- 🟢 Completed → Green

---

## Empty State

If a category has no tasks, it won't be displayed. If the patient has no tasks at all, shows:
```
"No tasks available for this patient"
```

---

## Benefits

1. **Organized View** - Tasks grouped by clinical category
2. **Visual Distinction** - Each category has unique icon and color
3. **Priority Awareness** - High-priority tasks stand out
4. **Status Tracking** - Quick visual status of all tasks
5. **Actionable** - Click to schedule, revert, or delete tasks
