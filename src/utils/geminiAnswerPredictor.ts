import { GoogleGenerativeAI } from '@google/generative-ai';
import { MCQQuestion } from '../store/testStore';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export interface AIPredictionResult {
  questionId: string;
  predictedAnswer: string;
  confidence: 'high' | 'medium' | 'low' | 'unsure';
  reasoning?: string;
}

export const isGeminiConfigured = (): boolean => {
  return Boolean(GEMINI_API_KEY && GEMINI_API_KEY.length > 0);
};

export const predictAnswer = async (question: MCQQuestion): Promise<AIPredictionResult> => {
  if (!isGeminiConfigured()) {
    return {
      questionId: question.id,
      predictedAnswer: '',
      confidence: 'unsure',
      reasoning: 'Gemini API key not configured',
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Solve the following multiple choice question and respond ONLY with the correct option letter (A, B, C, or D).

Question: ${question.questionText}

Options:
A: ${question.options[0].text}
B: ${question.options[1].text}
C: ${question.options[2].text}
D: ${question.options[3].text}

Answer:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim().toUpperCase();

    // Extract just the letter (A, B, C, or D)
    const match = text.match(/[ABCD]/);
    const predictedAnswer = match ? match[0] : '';

    if (!predictedAnswer) {
      return {
        questionId: question.id,
        predictedAnswer: '',
        confidence: 'unsure',
        reasoning: 'Could not parse AI response',
      };
    }

    // Simple confidence heuristic based on response clarity
    let confidence: 'high' | 'medium' | 'low' | 'unsure' = 'medium';
    if (text.length <= 5 && text.match(/^[ABCD]$/)) {
      confidence = 'high';
    } else if (text.length > 100) {
      confidence = 'low';
    }

    return {
      questionId: question.id,
      predictedAnswer,
      confidence,
      reasoning: text.substring(0, 200), // Store first 200 chars
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    return {
      questionId: question.id,
      predictedAnswer: '',
      confidence: 'unsure',
      reasoning: 'API error: ' + (error as Error).message,
    };
  }
};

export const predictAnswersForQuestions = async (
  questions: MCQQuestion[],
  onProgress?: (current: number, total: number) => void
): Promise<Map<string, AIPredictionResult>> => {
  const predictions = new Map<string, AIPredictionResult>();

  for (let i = 0; i < questions.length; i++) {
    const prediction = await predictAnswer(questions[i]);
    predictions.set(questions[i].id, prediction);

    if (onProgress) {
      onProgress(i + 1, questions.length);
    }

    // Small delay to avoid rate limiting
    if (i < questions.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return predictions;
};


