import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { useTestStore } from '../store/testStore';
import QuestionCard from '../components/QuestionCard';
import Timer from '../components/Timer';

const Test = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const duration = location.state?.duration || 3600;

  const {
    questions,
    userAnswers,
    currentQuestionIndex,
    testStartTime,
    isTestActive,
    setAnswer,
    setCurrentQuestion,
    startTest,
    endTest,
  } = useTestStore();

  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  useEffect(() => {
    if (questions.length === 0) {
      navigate('/');
      return;
    }

    if (!isTestActive) {
      startTest(duration);
    }
  }, []);

  useEffect(() => {
    setQuestionStartTime(Date.now());
  }, [currentQuestionIndex]);

  const handleTimeUp = useCallback(() => {
    // Auto-submit when time expires
    alert('Time is up! Your test will be submitted automatically.');
    endTest();
    navigate('/results');
  }, [endTest, navigate]);

  const handleOptionSelect = (optionLabel: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
    setAnswer(currentQuestion.id, optionLabel, timeSpent);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestion(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestion(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = () => {
    const unanswered = questions.length - userAnswers.size;
    const confirmSubmit = window.confirm(
      unanswered > 0
        ? `You have ${unanswered} unanswered questions. Are you sure you want to submit?`
        : 'Are you sure you want to submit the test?'
    );

    if (confirmSubmit) {
      endTest();
      navigate('/results');
    }
  };

  if (questions.length === 0 || !testStartTime) {
    return null;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const selectedOption = userAnswers.get(currentQuestion.id)?.selectedOption;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <div className="min-h-screen pb-8">
      {/* Top Bar */}
      <div className="glass-effect border-b border-slate-700/40 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-semibold text-white">
                PYQ Test in Progress
              </h2>
              <span className="text-sm text-slate-400">
                {userAnswers.size} of {questions.length} answered
              </span>
              <span className="text-xs text-green-400 font-semibold ml-3 px-2 py-1 bg-green-500/20 border border-green-500/30 rounded">
                 ALL {questions.length} questions included
              </span>
            </div>
            <Timer
              startTime={testStartTime}
              duration={duration}
              onTimeUp={handleTimeUp}
            />
          </div>
        </div>
      </div>

      {/* Question Area */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <QuestionCard
          question={currentQuestion}
          questionIndex={currentQuestionIndex}
          totalQuestions={questions.length}
          selectedOption={selectedOption}
          onOptionSelect={handleOptionSelect}
        />

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between max-w-4xl mx-auto">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="btn-secondary flex items-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center space-x-2">
            {/* Question Navigator Dots */}
            <div className="hidden md:flex items-center space-x-1">
              {questions.slice(0, 10).map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestion(idx)}
                  className={`w-8 h-8 rounded-full text-xs font-semibold transition-all ${
                    idx === currentQuestionIndex
                      ? 'bg-accent text-white ring-2 ring-accent ring-offset-2 ring-offset-slate-900'
                      : userAnswers.has(q.id)
                      ? 'bg-green-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              {questions.length > 10 && (
                <span className="text-slate-500 px-2">...</span>
              )}
            </div>
          </div>

          {isLastQuestion ? (
            <button
              onClick={handleSubmit}
              className="btn-primary flex items-center space-x-2 !bg-green-600 hover:!bg-green-700"
            >
              <CheckCircle className="w-5 h-5" />
              <span>Submit Test</span>
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="btn-primary flex items-center space-x-2"
            >
              <span>Next</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Question Grid Navigator */}
        <div className="mt-8 card max-w-4xl mx-auto">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">
            Question Navigator
          </h3>
          <div className="grid grid-cols-10 gap-2">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestion(idx)}
                className={`aspect-square rounded-lg text-sm font-semibold transition-all ${
                  idx === currentQuestionIndex
                    ? 'bg-accent text-white ring-2 ring-accent ring-offset-2 ring-offset-slate-800'
                    : userAnswers.has(q.id)
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center space-x-6 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-slate-400">Answered</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-slate-700 rounded"></div>
              <span className="text-slate-400">Not Answered</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-accent rounded"></div>
              <span className="text-slate-400">Current</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Test;

