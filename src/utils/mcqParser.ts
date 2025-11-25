import { MCQQuestion, MCQOption } from '../store/testStore';

export const parseMCQs = (text: string): MCQQuestion[] => {
  const questions: MCQQuestion[] = [];
  
  // Clean up the text but preserve line breaks
  const cleanedText = text
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .trim();

  // Try multiple parsing strategies
  
  // Strategy 1: Line-by-line parsing (most robust)
  const lineByLineQuestions = parseLineByLine(cleanedText);
  if (lineByLineQuestions.length > 0) {
    return lineByLineQuestions;
  }

  // Strategy 2: Pattern matching with flexible spacing
  const patternQuestions = parseWithPatterns(cleanedText);
  if (patternQuestions.length > 0) {
    return patternQuestions;
  }

  return questions;
};

// Strategy 1: Parse line by line
function parseLineByLine(text: string): MCQQuestion[] {
  const questions: MCQQuestion[] = [];
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  interface TempQuestion {
    questionNumber?: number;
    questionText?: string;
    correctAnswer?: string;
  }
  
  let currentQuestion: TempQuestion | null = null;
  let optionsBuffer: MCQOption[] = [];
  let questionCounter = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Detect question start - various formats
    // Matches: "Q1", "Q1.", "1.", "1)", "Q.1", etc.
    const questionMatch = line.match(/^(?:Q\.?\s*)?(\d+)[\.\):\s]\s*(.+)|^Q(\d+)\s+(.+)/i);
    if (questionMatch) {
      // Save previous question if complete
      if (currentQuestion && 'questionText' in currentQuestion && 'questionNumber' in currentQuestion && 
          currentQuestion.questionText && currentQuestion.questionNumber !== undefined && optionsBuffer.length === 4) {
        const qNum = currentQuestion.questionNumber;
        const qText = currentQuestion.questionText;
        questions.push({
          id: `q-${qNum}-${Date.now()}-${questionCounter++}`,
          questionNumber: qNum,
          questionText: qText,
          options: optionsBuffer,
          correctAnswer: currentQuestion.correctAnswer,
        });
      }
      
      // Start new question
      const qNum = questionMatch[1] || questionMatch[3];
      const qText = questionMatch[2] || questionMatch[4];
      currentQuestion = {
        questionNumber: parseInt(qNum),
        questionText: qText.trim(),
      };
      optionsBuffer = [];
      continue;
    }

    // Detect options - various formats
    // Matches: "(A)", "A)", "a)", "(a)", "A.", etc.
    const optionMatch = line.match(/^\(?\s*([A-Da-d])\s*\)?[\.\):\s]\s*(.+)/);
    if (optionMatch && currentQuestion) {
      const label = optionMatch[1].toUpperCase();
      const text = optionMatch[2].trim();
      
      // Add option if text is meaningful (more than 1 char)
      if (text.length > 0) {
        // Only add if it's A, B, C, or D in reasonable order
        if ((label === 'A' && optionsBuffer.length === 0) ||
            (label === 'B' && optionsBuffer.length <= 1) ||
            (label === 'C' && optionsBuffer.length <= 2) ||
            (label === 'D' && optionsBuffer.length <= 3)) {
          optionsBuffer.push({ label, text });
        }
      }
      continue;
    }

    // Detect answer key - various formats
    // Matches: "Answer: A", "Ans: A", "Correct: A", etc.
    const answerMatch = line.match(/(?:Answer|Ans|Correct|Solution)\s*[:\-]?\s*\(?([A-Da-d])\)?/i);
    if (answerMatch && currentQuestion) {
      currentQuestion.correctAnswer = answerMatch[1].toUpperCase();
      continue;
    }

    // If line is continuation of question text
    if (currentQuestion && currentQuestion.questionText && optionsBuffer.length === 0 && line.length > 10) {
      currentQuestion.questionText += ' ' + line;
    }
  }

  // Save last question
  if (currentQuestion && 'questionText' in currentQuestion && 'questionNumber' in currentQuestion &&
      currentQuestion.questionText && currentQuestion.questionNumber !== undefined && optionsBuffer.length === 4) {
    const qNum = currentQuestion.questionNumber;
    const qText = currentQuestion.questionText;
    questions.push({
      id: `q-${qNum}-${Date.now()}-${questionCounter}`,
      questionNumber: qNum,
      questionText: qText,
      options: optionsBuffer,
      correctAnswer: currentQuestion.correctAnswer,
    });
  }

  return questions;
}

// Strategy 2: Pattern matching
function parseWithPatterns(text: string): MCQQuestion[] {
  const questions: MCQQuestion[] = [];
  
  // Normalize spacing for pattern matching
  const normalizedText = text.replace(/\s+/g, ' ').trim();

  // Pattern 1: Questions with format "1. Question? (A) option (B) option..."
  const pattern1 = /(\d+)\.\s*(.+?)\s*\(A\)\s*(.+?)\s*\(B\)\s*(.+?)\s*\(C\)\s*(.+?)\s*\(D\)\s*(.+?)(?=\d+\.|Answer|Ans|$)/gis;
  
  // Pattern 2: Questions with format "Q1. Question? A) option B) option..."
  const pattern2 = /Q?(\d+)\.\s*(.+?)\s*A\)\s*(.+?)\s*B\)\s*(.+?)\s*C\)\s*(.+?)\s*D\)\s*(.+?)(?=Q?\d+\.|Answer|Ans|$)/gis;

  // Pattern 3: More flexible - with optional parentheses
  const pattern3 = /(\d+)[\.\)]\s*(.+?)\s*\(?A\)?\s*(.+?)\s*\(?B\)?\s*(.+?)\s*\(?C\)?\s*(.+?)\s*\(?D\)?\s*(.+?)(?=\d+[\.\)]|Answer|Ans|$)/gis;

  // Try patterns in order
  let matches = [...normalizedText.matchAll(pattern1)];
  
  if (matches.length === 0) {
    matches = [...normalizedText.matchAll(pattern2)];
  }

  if (matches.length === 0) {
    matches = [...normalizedText.matchAll(pattern3)];
  }

  const answerPattern = /(?:Answer|Ans|Correct|Solution)\s*[:\-]?\s*\(?([A-D])\)?/gi;
  const answerMatches = [...normalizedText.matchAll(answerPattern)];
  
  matches.forEach((match, index) => {
    const questionNumber = parseInt(match[1]);
    const questionText = match[2].trim();
    
    const options: MCQOption[] = [
      { label: 'A', text: match[3].trim() },
      { label: 'B', text: match[4].trim() },
      { label: 'C', text: match[5].trim() },
      { label: 'D', text: match[6].trim() },
    ];

    // Try to find the correct answer
    let correctAnswer: string | undefined;
    if (answerMatches[index]) {
      correctAnswer = answerMatches[index][1].toUpperCase();
    }

    questions.push({
      id: `q-${questionNumber}-${Date.now()}-${index}`,
      questionNumber,
      questionText,
      options,
      correctAnswer,
    });
  });

  return questions;
}

export const validateMCQs = (questions: MCQQuestion[]): {
  valid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (questions.length === 0) {
    errors.push('No questions were parsed from the document.');
  }

  questions.forEach((q, index) => {
    if (!q.questionText || q.questionText.length < 5) {
      errors.push(`Question ${index + 1}: Invalid question text.`);
    }

    if (q.options.length !== 4) {
      errors.push(`Question ${index + 1}: Must have exactly 4 options.`);
    }

    const uniqueLabels = new Set(q.options.map(o => o.label));
    if (uniqueLabels.size !== 4) {
      errors.push(`Question ${index + 1}: Duplicate option labels.`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
};

