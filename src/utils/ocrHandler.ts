import Tesseract from 'tesseract.js';

export const extractTextFromImage = async (
  imageUrl: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  try {
    const result = await Tesseract.recognize(imageUrl, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(m.progress * 100);
        }
      },
    });

    return result.data.text;
  } catch (error) {
    console.error('OCR error:', error);
    return '';
  }
};

export const extractTextFromImages = async (
  images: string[],
  onProgress?: (progress: number, pageNum: number) => void
): Promise<string> => {
  let fullText = '';

  for (let i = 0; i < images.length; i++) {
    const text = await extractTextFromImage(images[i], (progress) => {
      if (onProgress) {
        onProgress(progress, i + 1);
      }
    });
    fullText += text + '\n\n';
  }

  return fullText;
};

