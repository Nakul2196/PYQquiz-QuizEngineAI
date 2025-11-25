import * as pdfjsLib from 'pdfjs-dist';

export interface PDFParseResult {
  text: string;
  success: boolean;
  pageCount: number;
  isScanned: boolean;
}

// Configure PDF.js worker
const configurePdfWorker = () => {
  if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
  }
};

export const extractTextFromPDF = async (
  file: File,
  onProgress?: (progress: number) => void
): Promise<PDFParseResult> => {
  configurePdfWorker();
  
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    const pageCount = pdf.numPages;
    let fullText = '';
    let totalChars = 0;

    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      
      fullText += pageText + '\n\n';
      totalChars += pageText.length;
      
      if (onProgress) {
        onProgress((i / pageCount) * 100);
      }
    }

    // Determine if PDF is scanned (very little text extracted)
    const isScanned = totalChars < 100 || fullText.trim().length < 50;

    return {
      text: fullText,
      success: true,
      pageCount,
      isScanned,
    };
  } catch (error) {
    console.error('PDF parsing error:', error);
    return {
      text: '',
      success: false,
      pageCount: 0,
      isScanned: true, // Assume scanned if parsing fails
    };
  }
};

export const convertPDFToImages = async (file: File): Promise<string[]> => {
  configurePdfWorker();
  
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    const images: string[] = [];
    const pageCount = pdf.numPages;

    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2.0 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      if (!context) continue;
      
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport: viewport,
      }).promise;

      images.push(canvas.toDataURL('image/png'));
    }

    return images;
  } catch (error) {
    console.error('PDF to image conversion error:', error);
    return [];
  }
};

