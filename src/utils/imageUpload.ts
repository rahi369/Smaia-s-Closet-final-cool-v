export interface ImageCompressOptions {
  maxDimension?: number;
  quality?: number;
}

/**
 * Compresses and resizes a user-selected gallery image file into a compact Data URL
 * suitable for immediate preview and localStorage persistence across phone and desktop browsers.
 */
export function compressGalleryImage(
  file: File,
  options: ImageCompressOptions = {}
): Promise<string> {
  const { maxDimension = 960, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selected file is not an image.'));
      return;
    }

    // Keep SVGs lossless as direct Data URLs
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read SVG file.'));
        }
      };
      reader.onerror = () => reject(new Error('Unable to read image file.'));
      reader.readAsDataURL(file);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const origW = img.naturalWidth || img.width;
        const origH = img.naturalHeight || img.height;

        let targetW = origW;
        let targetH = origH;

        if (origW > maxDimension || origH > maxDimension) {
          if (origW >= origH) {
            targetW = maxDimension;
            targetH = Math.max(1, Math.round((origH * maxDimension) / origW));
          } else {
            targetH = maxDimension;
            targetW = Math.max(1, Math.round((origW * maxDimension) / origH));
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable.'));
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Preserve transparency for PNG logos if needed, otherwise encode compact JPEG/WebP
        const outputMime =
          file.type === 'image/png' && maxDimension <= 512 ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outputMime, quality);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      // Graceful fallback to direct FileReader if browser image decoder rejects exotic format
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Unable to process gallery image.'));
        }
      };
      reader.onerror = () => reject(new Error('Unable to read gallery image.'));
      reader.readAsDataURL(file);
    };

    img.src = objectUrl;
  });
}
