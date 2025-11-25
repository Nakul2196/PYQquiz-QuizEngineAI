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
      'w-full text-left p-4 rounded-lg border-2 transition-all duration-200';

    if (reviewMode && showCorrectAnswer && answerKey) {
      // Normalize for comparison (case-insensitive, trimmed)
      const normalizedLabel = optionLabel.toUpperCase().trim();
      const normalizedAnswer = answerKey.toUpperCase().trim();
      const normalizedSelected = selectedOption?.toUpperCase().trim();
      
      const isCorrect = normalizedLabel === normalizedAnswer;
      const isSelected = normalizedLabel === normalizedSelected;

      if (isCorrect) {
        return `${baseClass} bg-green-100 border-green-600 text-green-900 font-semibold`;
      }
      if (isSelected && !isCorrect) {
        return `${baseClass} bg-red-100 border-red-600 text-red-900 font-semibold`;
      }
      return `${baseClass} border-gray-300 bg-gray-50 text-gray-600`;
    }

    if (selectedOption === optionLabel) {
      return `${baseClass} bg-primary border-primary text-white font-semibold`;
    }

    return `${baseClass} border-gray-200 hover:border-primary hover:bg-primary/5`;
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
          <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
            Question {questionIndex + 1} of {totalQuestions}
          </span>
          {reviewMode && showCorrectAnswer && selectedOption && answerKey && (
            <span
              className={`text-sm font-semibold px-3 py-1 rounded-full ${
                selectedOption.toUpperCase().trim() === answerKey.toUpperCase().trim()
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {selectedOption.toUpperCase().trim() === answerKey.toUpperCase().trim() ? '✓ Correct' : '✗ Incorrect'}
            </span>
          )}
        </div>
        
        <h3 className="text-lg md:text-xl font-medium text-gray-900 leading-relaxed">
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
                      : 'text-primary'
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
          <div className={`p-4 border-l-4 rounded ${
            showAIPrediction && question.aiPredictedAnswer
              ? 'bg-purple-50 border-purple-500'
              : 'bg-blue-50 border-blue-500'
          }`}>
            <p className={`text-sm font-semibold ${
              showAIPrediction && question.aiPredictedAnswer
                ? 'text-purple-900'
                : 'text-blue-900'
            }`}>
              {showAIPrediction && question.aiPredictedAnswer ? (
                <>
                   Evaluated Answer: Option {question.aiPredictedAnswer}
                  {question.aiConfidence && (
                    <span className={`ml-2 text-xs px-2 py-1 rounded ${
                      question.aiConfidence === 'high' ? 'bg-green-100 text-green-700' :
                      question.aiConfidence === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-orange-100 text-orange-700'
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
              <p className="text-xs text-purple-700 mt-2">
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

