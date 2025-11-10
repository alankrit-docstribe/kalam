# Count API Issue Debugging Guide

## Issue
The count API returns correct data, but buckets show zero counts in the UI.

## API Response Structure
```json
{
  "data": {
    "task_types": {
      "medication": {"FRESH": 0, "PENDING": 0, ...},
      "lab_test": {"FRESH": 1, "PENDING": 1, ...},
      "follow_up": {"FRESH": 0, "PENDING": 0, ...},
      ...
    }
  },
  "success": true
}
```

## Debugging Steps

### 1. Check Browser Console Logs
Look for these log messages in the browser console:
- `🔢 [BUCKET COUNTS] workflowKey: ipd`
- `🔢 [BUCKET COUNTS] activeTaskCategory:` (should show the selected task type ID)
- `🔢 [BUCKET COUNTS] taskTypeName:` (should show the task type name in lowercase)
- `🔢 [BUCKET COUNTS] taskTypeData:` (should show the bucket counts for the task type)
- `🔢 [BUCKET] name: ... bucket_code: ... count: ...` (one for each bucket)

### 2. Potential Issues

#### Issue 1: Task Type Name Mismatch
The code looks up task types by name (lowercase):
```typescript
const taskTypeName = taskType?.name?.toLowerCase() || ""
const taskTypeData = taskTypes[taskTypeName] || taskTypes[taskTypeCode] || {}
```

If the task type name is "Lab Test" in the database but "lab_test" in the API, it won't match.

#### Issue 2: Bucket Code Mismatch
The code matches buckets by uppercase code:
```typescript
const bucketCode = (b.bucket_code || b.name)?.toUpperCase()
const count = taskTypeData[bucketCode] ?? 0
```

If bucket_code is "Fresh" but API returns "FRESH", it should match. But if bucket_code is null or different, it won't match.

### 3. Solution Options

Option A: Check task type names in workflow data
- Open browser DevTools
- Look for log: `🟦 [CURRENT WORKFLOW] task_types count:`
- Compare task type names with API response keys

Option B: Check bucket codes in workflow data
- Look for log: `🟨 [STATUS ITEMS] Bucket codes:`
- Compare bucket codes with API response keys (FRESH, PENDING, etc.)

