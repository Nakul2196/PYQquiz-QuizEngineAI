import { extractTextFromImages } from './ocrHandler';
import { parseMCQs } from './mcqParser';
import { MCQQuestion } from '../store/testStore';

export interface ImageParseResult {
  questions: MCQQuestion[];
  success: boolean;
  totalImages: number;
  extractedText: string;
}

export const parseImagestoMCQs = async (
  images: File[],
  onProgress?: (stage: string, progress: number, current?: number, total?: number) => void
): Promise<ImageParseResult> => {
  try {
    // Stage 1: Convert images to data URLs
    if (onProgress) onProgress('Converting images...', 0);
    
    const imageUrls: string[] = [];
    for (let i = 0; i < images.length; i++) {
      const url = await fileToDataURL(images[i]);
      imageUrls.push(url);
      if (onProgress) {
        onProgress('Converting images...', ((i + 1) / images.length) * 100, i + 1, images.length);
      }
    }

    // Stage 2: Extract text from images using OCR
    if (onProgress) onProgress('Extracting text from images...', 0);
    
    let fullText = '';
    for (let i = 0; i < imageUrls.length; i++) {
      const text = await extractTextFromImages([imageUrls[i]], (progress) => {
        if (onProgress) {
          const overallProgress = ((i + progress / 100) / imageUrls.length) * 100;
          onProgress('Extracting text from images...', overallProgress, i + 1, imageUrls.length);
        }
      });
      fullText += text + '\n\n';
    }

    // Stage 3: Parse MCQs from extracted text
    if (onProgress) onProgress('Parsing questions...', 90);
    
    const questions = parseMCQs(fullText);

    if (onProgress) onProgress('Complete!', 100);

    return {
      questions,
      success: questions.length > 0,
      totalImages: images.length,
      extractedText: fullText,
    };
  } catch (error) {
    console.error('Image parsing error:', error);
    return {
      questions: [],
      success: false,
      totalImages: images.length,
      extractedText: '',
    };
  }
};

const fileToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const validateImages = (files: File[]): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10MB per image

  files.forEach((file, index) => {
    if (!validTypes.includes(file.type)) {
      errors.push(`File ${index + 1} (${file.name}): Invalid type. Only JPG, PNG, and WEBP are supported.`);
    }
    if (file.size > maxSize) {
      errors.push(`File ${index + 1} (${file.name}): Too large. Maximum 10MB per image.`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
};

