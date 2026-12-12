export function compressImage(file: File, maxWidth = 800, maxHeight = 600, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Compresses the image, falling back to the original file as a data URL if compression fails. */
export async function readImageAsDataUrl(file: File): Promise<string> {
  try {
    return await compressImage(file);
  } catch {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target?.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}

/** Compressed JPEG for sending to the AI; receipts need more pixels than thumbnails to stay readable. */
export async function fileToAiImage(file: File) {
  const dataUrl = await compressImage(file, 1280, 1280, 0.8);
  return { mimeType: 'image/jpeg', base64: dataUrl.split(',')[1], dataUrl };
}
