// API client for Python backend

// Use relative path for Vercel deployment, fallback to localhost for development
const API_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.MODE === 'production' ? '' : 'http://localhost:8000');

// Log API URL in development
if (import.meta.env.DEV) {
  console.log('API_URL:', API_URL, 'MODE:', import.meta.env.MODE);
}

export interface ParseResult {
  success: boolean;
  questions?: any[];
  total?: number;
  is_scanned?: boolean;
  use_ai?: boolean;
  error?: string;
  extracted_text?: string;
}

export const parsePDFWithBackend = async (
  file: File,
  useAI: boolean,
  onProgress?: (message: string) => void
): Promise<ParseResult> => {
  try {
    if (onProgress) onProgress('Uploading PDF to server...');
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('use_ai', useAI.toString());
    
    const response = await fetch(`${API_URL}/api/parse-pdf`, {
      method: 'POST',
      body: formData,
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      error: 'Could not connect to backend server. Make sure Python backend is running on port 8000.',
    };
  }
};

export const parseImagesWithBackend = async (
  files: File[],
  useAI: boolean,
  onProgress?: (message: string) => void
): Promise<ParseResult> => {
  try {
    if (onProgress) onProgress(`Uploading ${files.length} images to server...`);
    
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    formData.append('use_ai', useAI.toString());
    
    const response = await fetch(`${API_URL}/api/parse-images`, {
      method: 'POST',
      body: formData,
    });
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      error: 'Could not connect to backend server. Make sure Python backend is running on port 8000.',
    };
  }
};

export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    // Try API root first, fallback to health endpoint
    const endpoint = import.meta.env.MODE === 'production' ? '/api' : `${API_URL}`;
    const response = await fetch(endpoint);
    const data = await response.json();
    return data.status === 'running';
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};

