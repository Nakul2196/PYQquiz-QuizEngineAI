import { create } from 'zustand';

export interface MCQOption {
  label: string;
  text: string;
}

export interface MCQQuestion {
  id: string;
  questionNumber: number;
  questionText: string;
  options: MCQOption[];
  correctAnswer?: string;
  imageUrl?: string;
  aiPredictedAnswer?: string;
  aiConfidence?: 'high' | 'medium' | 'low' | 'unsure';
}

export interface UserAnswer {
  questionId: string;
  selectedOption: string;
  timeSpent: number;
}

export interface TestState {
  questions: MCQQuestion[];
  userAnswers: Map<string, UserAnswer>;
  currentQuestionIndex: number;
  testStartTime: number | null;
  testEndTime: number | null;
  testDuration: number; // in seconds
  isTestActive: boolean;
  useAIPredictions: boolean;
  
  // Actions
  setQuestions: (questions: MCQQuestion[]) => void;
  setAnswer: (questionId: string, selectedOption: string, timeSpent: number) => void;
  setCurrentQuestion: (index: number) => void;
  startTest: (duration: number) => void;
  endTest: () => void;
  resetTest: () => void;
  setUseAIPredictions: (use: boolean) => void;
  updateQuestionWithAIPrediction: (questionId: string, answer: string, confidence: 'high' | 'medium' | 'low' | 'unsure') => void;
  getScore: () => { correct: number; total: number; percentage: number; aiCorrect?: number };
  getUserAnswers: () => UserAnswer[];
}

export const useTestStore = create<TestState>()((set, get) => ({
  questions: [],
  userAnswers: new Map(),
  currentQuestionIndex: 0,
  testStartTime: null,
  testEndTime: null,
  testDuration: 3600, // 1 hour default
  isTestActive: false,
  useAIPredictions: false,

  setQuestions: (questions) => set({ questions }),

  setUseAIPredictions: (use) => set({ useAIPredictions: use }),

  updateQuestionWithAIPrediction: (questionId, answer, confidence) =>
    set((state) => {
      const updatedQuestions = state.questions.map((q) =>
        q.id === questionId
          ? { ...q, aiPredictedAnswer: answer, aiConfidence: confidence }
          : q
      );
      return { questions: updatedQuestions };
    }),

  setAnswer: (questionId, selectedOption, timeSpent) =>
    set((state) => {
      const newAnswers = new Map(state.userAnswers);
      newAnswers.set(questionId, { questionId, selectedOption, timeSpent });
      return { userAnswers: newAnswers };
    }),

  setCurrentQuestion: (index) => set({ currentQuestionIndex: index }),

  startTest: (duration) =>
    set({
      testStartTime: Date.now(),
      testDuration: duration,
      isTestActive: true,
      testEndTime: null,
    }),

  endTest: () =>
    set({
      testEndTime: Date.now(),
      isTestActive: false,
    }),

  resetTest: () =>
    set({
      questions: [],
      userAnswers: new Map(),
      currentQuestionIndex: 0,
      testStartTime: null,
      testEndTime: null,
      testDuration: 3600,
      isTestActive: false,
    }),

  getScore: () => {
    const { questions, userAnswers, useAIPredictions } = get();
    let correct = 0;
    let aiCorrect = 0;
    const total = questions.length;

    questions.forEach((q) => {
      const userAnswer = userAnswers.get(q.id);
      const answerKey = useAIPredictions ? q.aiPredictedAnswer : q.correctAnswer;

      if (userAnswer && answerKey && userAnswer.selectedOption === answerKey) {
        correct++;
      }

      // Count AI accuracy if both manual and AI answers exist
      if (q.correctAnswer && q.aiPredictedAnswer && q.correctAnswer === q.aiPredictedAnswer) {
        aiCorrect++;
      }
    });

    return {
      correct,
      total,
      percentage: total > 0 ? (correct / total) * 100 : 0,
      aiCorrect: useAIPredictions ? aiCorrect : undefined,
    };
  },

  getUserAnswers: () => {
    return Array.from(get().userAnswers.values());
  },
}));

