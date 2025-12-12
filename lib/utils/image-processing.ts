/**
 * Pure JavaScript blur detection using Canvas API
 * No external libraries needed - works reliably in all modern browsers
 *
 * Algorithm: Calculates edge variance using Laplacian-like operator
 * - Sharp images have high variance (lots of edges)
 * - Blurry images have low variance (soft edges)
 */

/**
 * Detects if an image is blurry using canvas-based edge detection
 *
 * @param file - The image file to check
 * @param threshold - Blur threshold (lower = more strict). Default: 150
 * @returns Promise with isBlurry status and variance score
 *
 * Threshold guide (ULTRA STRICT MODE):
 * - < 80: extremely blurry
 * - 80-120: very blurry
 * - 120-150: slightly blurry (will be rejected)
 * - > 150: sharp/clear (accepted)
 *
 * Set to 150 to catch even the slightest blur
 */
export const isImageBlurry = async (
  file: File,
  threshold = 150
): Promise<{ isBlurry: boolean; score: number }> => {
  // Skip non-image files
  if (!file.type.startsWith('image/')) {
    console.log(`[Blur Check] Skipping non-image file: ${file.name}`);
    return { isBlurry: false, score: Infinity };
  }

  const startTime = performance.now();
  console.log(`[Blur Check] Starting blur detection for: ${file.name}`);

  try {
    // Load image
    const imageBitmap = await createImageBitmap(file);
    console.log(`[Blur Check] Image loaded: ${imageBitmap.width}x${imageBitmap.height}`);

    // Resize to optimal size for blur detection
    // Using larger size for ULTRA STRICT detection
    const MAX_SIZE = 600;
    const scale = Math.min(1, MAX_SIZE / Math.max(imageBitmap.width, imageBitmap.height));
    const width = Math.floor(imageBitmap.width * scale);
    const height = Math.floor(imageBitmap.height * scale);

    console.log(`[Blur Check] Processing at: ${width}x${height} (scale: ${scale.toFixed(2)})`);

    // Create canvas and draw resized image
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    ctx.drawImage(imageBitmap, 0, 0, width, height);
    imageBitmap.close();

    // Get image data
    const imageData = ctx.getImageData(0, 0, width, height);
    const pixels = imageData.data;

    // Convert to grayscale and calculate Laplacian variance
    console.log('[Blur Check] Calculating blur score (ULTRA STRICT MODE)...');
    const variance = calculateLaplacianVariance(pixels, width, height);

    const endTime = performance.now();
    const isBlurry = variance < threshold;

    console.log(`[Blur Check] ✓ Complete in ${(endTime - startTime).toFixed(0)}ms`);
    console.log(`[Blur Check] Score: ${variance.toFixed(2)} | Threshold: ${threshold} (ULTRA STRICT)`);
    console.log(`[Blur Check] Result: ${isBlurry ? '❌ REJECTED - Image too blurry' : '✅ ACCEPTED - Image is sharp'}`);

    if (isBlurry) {
      const deficit = (threshold - variance).toFixed(2);
      console.log(`[Blur Check] ⚠️ Image needs ${deficit} more sharpness points to pass`);
    }

    return {
      isBlurry,
      score: variance,
    };
  } catch (error) {
    console.error('[Blur Check] ✗ Detection failed:', error);
    console.error('[Blur Check] Error details:', {
      message: error instanceof Error ? error.message : String(error),
      fileName: file.name,
      fileType: file.type,
      fileSize: `${(file.size / 1024).toFixed(2)} KB`,
    });

    // Fail-safe: allow upload if detection fails
    return { isBlurry: false, score: Infinity };
  }
};

/**
 * Calculates blur score using Laplacian variance method
 * Higher variance = sharper image (more edges)
 * Lower variance = blurrier image (softer edges)
 */
function calculateLaplacianVariance(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
): number {
  // Convert to grayscale first for better performance
  const gray = new Float32Array(width * height);

  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    // Standard grayscale conversion (weighted RGB)
    gray[i] = 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
  }

  // Apply enhanced Laplacian operator (detects edges more sensitively)
  // Using full 3x3 kernel for better blur detection:
  // Kernel: [ 1,  1,  1]
  //         [ 1, -8,  1]
  //         [ 1,  1,  1]
  const laplacian = new Float32Array(width * height);
  let sum = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;

      const center = gray[idx];
      const topLeft = gray[(y - 1) * width + (x - 1)];
      const top = gray[(y - 1) * width + x];
      const topRight = gray[(y - 1) * width + (x + 1)];
      const left = gray[y * width + (x - 1)];
      const right = gray[y * width + (x + 1)];
      const bottomLeft = gray[(y + 1) * width + (x - 1)];
      const bottom = gray[(y + 1) * width + x];
      const bottomRight = gray[(y + 1) * width + (x + 1)];

      // Enhanced Laplacian value (includes diagonals for better edge detection)
      const lap = Math.abs(
        -8 * center +
        topLeft + top + topRight +
        left + right +
        bottomLeft + bottom + bottomRight
      );
      laplacian[idx] = lap;
      sum += lap;
    }
  }

  // Calculate mean
  const count = (width - 2) * (height - 2);
  const mean = sum / count;

  // Calculate variance with enhanced sensitivity
  let variance = 0;
  let maxLap = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const diff = laplacian[idx] - mean;
      variance += diff * diff;

      // Track maximum edge strength
      if (laplacian[idx] > maxLap) {
        maxLap = laplacian[idx];
      }
    }
  }

  variance = variance / count;

  // Enhanced scoring that weighs both variance and edge strength
  // This catches subtle blur that might have decent variance but weak edges
  const varianceScore = Math.sqrt(variance);
  const edgeScore = maxLap / 255; // Normalize max edge strength

  // Combine both metrics (70% variance, 30% edge strength)
  // This makes detection more sensitive to slight blur
  const finalScore = (varianceScore * 0.7) + (edgeScore * 30);

  return finalScore;
}
