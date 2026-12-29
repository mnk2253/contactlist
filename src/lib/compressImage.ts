const MAX_FILE_SIZE = 100 * 1024;
const MAX_DIMENSION = 1920;
const MIN_DIMENSION = 64;
const MIN_QUALITY = 0.25;
const MAX_QUALITY = 0.92;
const QUALITY_SEARCH_STEPS = 8;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('The selected file could not be read as an image.'));
    };
    image.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('The selected image could not be compressed.'));
      }
    }, type, quality);
  });
}

export async function compressImage(file: File): Promise<File> {
  const image = await loadImage(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
  let width = Math.max(1, Math.round(image.naturalWidth * scale));
  let height = Math.max(1, Math.round(image.naturalHeight * scale));

  while (Math.max(width, height) >= MIN_DIMENSION) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image compression is not supported by this browser.');
    context.drawImage(image, 0, 0, width, height);

    const jpegCanvas = document.createElement('canvas');
    jpegCanvas.width = width;
    jpegCanvas.height = height;
    const jpegContext = jpegCanvas.getContext('2d');
    if (!jpegContext) throw new Error('Image compression is not supported by this browser.');
    jpegContext.fillStyle = '#fff';
    jpegContext.fillRect(0, 0, width, height);
    jpegContext.drawImage(image, 0, 0, width, height);

    let lowQuality = MIN_QUALITY;
    let highQuality = MAX_QUALITY;
    let bestBlob: Blob | undefined;

    for (let step = 0; step < QUALITY_SEARCH_STEPS; step += 1) {
      const quality = (lowQuality + highQuality) / 2;
      const webpBlob = await canvasToBlob(canvas, 'image/webp', quality);
      const blob = webpBlob.type === 'image/webp'
        ? webpBlob
        : await canvasToBlob(jpegCanvas, 'image/jpeg', quality);

      if (blob.size <= MAX_FILE_SIZE) {
        bestBlob = blob;
        lowQuality = quality;
      } else {
        highQuality = quality;
      }
    }

    if (bestBlob) {
      const extension = bestBlob.type === 'image/webp' ? 'webp' : 'jpg';
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
      return new File([bestBlob], `${baseName}.${extension}`, {
        type: bestBlob.type,
        lastModified: Date.now(),
      });
    }

    width = Math.floor(width * 0.8);
    height = Math.floor(height * 0.8);
  }

  throw new Error('Could not compress this image below 100 KB. Please choose another image.');
}
