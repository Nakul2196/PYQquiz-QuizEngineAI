import { MCQQuestion } from '../store/testStore';
import { CheckCircle2 } from 'lucide-react';

interface QuestionCardProps {
  question: MCQQuestion;
  questionIndex: number;
  totalQuestions: number;
  selectedOption: string | undefined;
  onOptionSelect: (optionLabel: string) => void;
  reviewMode?: boolean;
  showCorrectAnswer?: boolean;
  showAIPrediction?: boolean;
}

const QuestionCard = ({
  question,
  questionIndex,
  totalQuestions,
  selectedOption,
  onOptionSelect,
  reviewMode = false,
  showCorrectAnswer = false,
  showAIPrediction = false,
}: QuestionCardProps) => {
  // Determine the answer key based on AI prediction or correct answer
  const answerKey = showAIPrediction && question.aiPredictedAnswer
    ? question.aiPredictedAnswer.toUpperCase().trim()
    : question.correctAnswer?.toUpperCase().trim();
  
  // Debug logging in development
  if (reviewMode && showCorrectAnswer && import.meta.env.DEV) {
    console.log('Question:', questionIndex + 1, {
      questionText: question.questionText.substring(0, 50),
      answerKey,
      selectedOption,
      aiPredictedAnswer: question.aiPredictedAnswer,
      correctAnswer: question.correctAnswer,
      showAIPrediction,
      optionLabels: question.options.map(o => o.label)
    });
  }
  
  const getOptionClassName = (optionLabel: string) => {
    const baseClass =
      'w-full text-left p-4 rounded-xl border-2 transition-all duration-200';

    if (reviewMode && showCorrectAnswer && answerKey) {
      // Normalize for comparison (case-insensitive, trimmed)
      const normalizedLabel = optionLabel.toUpperCase().trim();
      const normalizedAnswer = answerKey.toUpperCase().trim();
      const normalizedSelected = selectedOption?.toUpperCase().trim();
      
      const isCorrect = normalizedLabel === normalizedAnswer;
      const isSelected = normalizedLabel === normalizedSelected;

      if (isCorrect) {
        return `${baseClass} bg-green-500/20 border-green-500 text-green-300 font-semibold`;
      }
      if (isSelected && !isCorrect) {
        return `${baseClass} bg-red-500/20 border-red-500 text-red-300 font-semibold`;
      }
      return `${baseClass} border-slate-600 bg-slate-700/30 text-slate-400`;
    }

    if (selectedOption === optionLabel) {
      return `${baseClass} bg-accent border-accent text-white font-semibold shadow-lg shadow-accent/30`;
    }

    return `${baseClass} border-slate-600 bg-slate-700/30 text-slate-300 hover:border-accent/60 hover:bg-slate-700/50`;
  };

  const renderOptionIcon = (optionLabel: string) => {
    if (!reviewMode || !showCorrectAnswer || !answerKey) {
      return null;
    }

    // Normalize for comparison
    const normalizedLabel = optionLabel.toUpperCase().trim();
    const normalizedAnswer = answerKey.toUpperCase().trim();
    const normalizedSelected = selectedOption?.toUpperCase().trim();
    
    const isCorrect = normalizedLabel === normalizedAnswer;
    if (isCorrect) {
      return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    }

    const isSelected = normalizedLabel === normalizedSelected;
    if (isSelected && !isCorrect) {
      return (
        <span className="w-5 h-5 text-red-600 font-bold text-xl">×</span>
      );
    }

    return null;
  };

  return (
    <div className="card max-w-4xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-semibold text-accent-light bg-accent/20 border border-accent/30 px-3 py-1 rounded-full">
            Question {questionIndex + 1} of {totalQuestions}
          </span>
          {reviewMode && showCorrectAnswer && selectedOption && answerKey && (
            <span
              className={`text-sm font-semibold px-3 py-1 rounded-full ${
                selectedOption.toUpperCase().trim() === answerKey.toUpperCase().trim()
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}
            >
              {selectedOption.toUpperCase().trim() === answerKey.toUpperCase().trim() ? '✓ Correct' : '✗ Incorrect'}
            </span>
          )}
        </div>
        
        <h3 className="text-lg md:text-xl font-medium text-white leading-relaxed">
          {question.questionText}
        </h3>
      </div>

      <div className="space-y-3">
        {question.options.map((option) => (
          <button
            key={option.label}
            onClick={() => !reviewMode && onOptionSelect(option.label)}
            className={getOptionClassName(option.label)}
            disabled={reviewMode}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-start space-x-3 flex-1">
                <span
                  className={`font-bold text-base ${
                    selectedOption === option.label && !reviewMode
                      ? 'text-white'
                      : 'text-accent-light'
                  }`}
                >
                  {option.label}.
                </span>
                <span className="flex-1 text-base">{option.text}</span>
              </div>
              {renderOptionIcon(option.label)}
            </div>
          </button>
        ))}
      </div>

      {reviewMode && showCorrectAnswer && answerKey && (
        <div className="mt-6 space-y-3">
          <div className={`p-4 border-l-4 rounded-lg ${
            showAIPrediction && question.aiPredictedAnswer
              ? 'bg-purple-500/10 border-purple-500'
              : 'bg-blue-500/10 border-blue-500'
          }`}>
            <p className={`text-sm font-semibold ${
              showAIPrediction && question.aiPredictedAnswer
                ? 'text-purple-300'
                : 'text-blue-300'
            }`}>
              {showAIPrediction && question.aiPredictedAnswer ? (
                <>
                   Evaluated Answer: Option {question.aiPredictedAnswer}
                  {question.aiConfidence && (
                    <span className={`ml-2 text-xs px-2 py-1 rounded ${
                      question.aiConfidence === 'high' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                      question.aiConfidence === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                      'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                    }`}>
                      {question.aiConfidence} confidence
                    </span>
                  )}
                </>
              ) : (
                `Correct Answer: Option ${answerKey}`
              )}
            </p>
            {showAIPrediction && question.aiPredictedAnswer && (
              <p className="text-xs text-purple-400/80 mt-2">
                This answer was determined by AI after analyzing the question.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;

