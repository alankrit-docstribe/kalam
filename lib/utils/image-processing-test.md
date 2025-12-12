# Blur Detection Testing Guide

## How to Test

1. Open your app and go to the prescription upload screen
2. Try uploading different images (sharp, slightly blurry, very blurry)
3. Check the browser console (F12) for detailed logs

## What You'll See in Console

```
[Blur Check] Starting blur detection for: prescription.jpg
[Blur Check] Image loaded: 3024x4032
[Blur Check] Processing at: 450x600 (scale: 0.15)
[Blur Check] Calculating blur score (ULTRA STRICT MODE)...
[Blur Check] ✓ Complete in 210ms
[Blur Check] Score: 162.45 | Threshold: 150 (ULTRA STRICT)
[Blur Check] Result: ✅ ACCEPTED - Image is sharp
```

## Current Settings (🔴 ULTRA STRICT MODE)

- **Threshold: 150** (Rejects images scoring below 150 - catches even slight blur!)
- **Image Size: 600px max** (Higher accuracy)
- **Algorithm: Enhanced 3x3 Laplacian + Edge Strength Analysis**
- **Dual Metric Scoring**: Combines edge variance + maximum edge strength

## Tuning the Sensitivity

Edit `kalam_frontend/lib/utils/image-processing.ts` line 27:

### 🔴 Ultra Strict (Current - Rejects even slight blur)
```typescript
threshold = 150  // Only pristine images pass
```

### 🟡 Strict (More lenient)
```typescript
threshold = 120  // Catches most blur
```

### 🟢 Moderate (Lenient)
```typescript
threshold = 90   // Only obvious blur
```

## Score Ranges You'll See (ULTRA STRICT MODE)

Based on enhanced algorithm with dual metrics:

| Score Range | Quality | Will Be Accepted? |
|------------|---------|-------------------|
| < 80 | Extremely blurry | ❌ Rejected |
| 80-120 | Very blurry | ❌ Rejected |
| 120-150 | Slightly blurry | ❌ Rejected (ULTRA STRICT) |
| 150-200 | Clear/Sharp | ✅ Accepted |
| 200+ | Very Sharp | ✅ Accepted |

## Tips for Testing

1. **Sharp Test Images**: Take clear photos with good lighting
2. **Blurry Test Images**: Move camera while taking photo
3. **Edge Cases**: Test with low light, text documents, prescription papers

## If Images Are Being Rejected Too Much

Lower the threshold to 90-100:
```typescript
export const isImageBlurry = async (
  file: File,
  threshold = 90  // ← Change this
): Promise<{ isBlurry: boolean; score: number }> => {
```

## If Images Are Passing When They Shouldn't

Raise the threshold to 140-150:
```typescript
export const isImageBlurry = async (
  file: File,
  threshold = 140  // ← Change this
): Promise<{ isBlurry: boolean; score: number }> => {
```
