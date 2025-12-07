import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, RotateCcw, Eye, Trophy, Clock, Target } from 'lucide-react';
import { useTestStore } from '../store/testStore';
import QuestionCard from '../components/QuestionCard';
import ReportCharts from '../components/ReportCharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Results = () => {
  const navigate = useNavigate();
  const {
    questions,
    userAnswers,
    testStartTime,
    testEndTime,
    useAIPredictions,
    getScore,
    resetTest,
  } = useTestStore();

  const [reviewMode, setReviewMode] = useState(false);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (questions.length === 0 || !testEndTime) {
      navigate('/');
    }
  }, [questions, testEndTime, navigate]);

  if (questions.length === 0 || !testStartTime || !testEndTime) {
    return null;
  }

  const score = getScore();
  const totalTime = Math.floor((testEndTime - testStartTime) / 1000);
  const unanswered = questions.length - userAnswers.size;
  const incorrect = score.total - score.correct - unanswered;
  
  // Count AI predictions
  const aiPredictedCount = questions.filter(q => q.aiPredictedAnswer).length;

  // Calculate time per question
  const answeredQuestions = Array.from(userAnswers.values());
  const totalTimeSpent = answeredQuestions.reduce((sum, ans) => sum + ans.timeSpent, 0);
  const averageTimePerQuestion = answeredQuestions.length > 0 
    ? totalTimeSpent / answeredQuestions.length 
    : 0;

  const handleRetry = () => {
    const confirm = window.confirm(
      'This will reset your test and take you back to the upload page. Continue?'
    );
    if (confirm) {
      resetTest();
      navigate('/');
    }
  };

  const handleReviewAnswers = () => {
    setReviewMode(true);
    setCurrentReviewIndex(0);
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const reportElement = document.getElementById('results-report');
      if (!reportElement) return;

      const canvas = await html2canvas(reportElement, {
        scale: 2,
        logging: false,
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`PYQ-AutoTest-Report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  if (reviewMode) {
    const currentQuestion = questions[currentReviewIndex];
    const userAnswer = userAnswers.get(currentQuestion.id);

    return (
      <div className="min-h-screen py-8">
        <div className="max-w-5xl mx-auto px-4">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Review Answers</h2>
            <button
              onClick={() => setReviewMode(false)}
              className="btn-secondary"
            >
              Back to Results
            </button>
          </div>

          <QuestionCard
            question={currentQuestion}
            questionIndex={currentReviewIndex}
            totalQuestions={questions.length}
            selectedOption={userAnswer?.selectedOption}
            onOptionSelect={() => {}}
            reviewMode={true}
            showCorrectAnswer={true}
            showAIPrediction={useAIPredictions}
          />

          <div className="mt-6 flex items-center justify-between max-w-4xl mx-auto">
            <button
              onClick={() => setCurrentReviewIndex(Math.max(0, currentReviewIndex - 1))}
              disabled={currentReviewIndex === 0}
              className="btn-secondary disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-slate-400">
              {currentReviewIndex + 1} of {questions.length}
            </span>
            <button
              onClick={() =>
                setCurrentReviewIndex(
                  Math.min(questions.length - 1, currentReviewIndex + 1)
                )
              }
              disabled={currentReviewIndex === questions.length - 1}
              className="btn-secondary disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Results Report */}
        <div id="results-report" className="card p-8 mb-8">
          {/* Header */}
          <div className="text-center mb-8 pb-8 border-b border-slate-700/50">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-accent/20 border border-accent/30 rounded-full mb-4">
              <Trophy className="w-10 h-10 text-accent-light" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Test Completed!
            </h1>
            <p className="text-slate-400">
              Here's your performance summary
            </p>
          </div>

          {/* AI Mode Badge */}
          {useAIPredictions && aiPredictedCount > 0 && (
            <div className="mb-6 p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/30 rounded-xl">
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">🤖</span>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-purple-300">
                      AI-Evaluated Test
                    </p>
                    <p className="text-xs text-purple-400">
                      {aiPredictedCount} questions evaluated by Gemini AI
                    </p>
                  </div>
                  <span className="text-2xl">✨</span>
                </div>
                <p className="text-xs text-purple-400/80 text-center max-w-xl">
                  Your answers were automatically evaluated by AI. Review below to see AI's predictions and your performance.
                </p>
              </div>
            </div>
          )}

          {/* Score Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-accent to-accent-dark rounded-2xl p-6 text-white shadow-lg shadow-accent/20">
              <div className="flex items-center space-x-3">
                <Target className="w-8 h-8" />
                <div>
                  <p className="text-sm opacity-90">Score</p>
                  <p className="text-3xl font-bold">
                    {score.correct}/{score.total}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg shadow-green-500/20">
              <div className="flex items-center space-x-3">
                <Trophy className="w-8 h-8" />
                <div>
                  <p className="text-sm opacity-90">Accuracy</p>
                  <p className="text-3xl font-bold">
                    {score.percentage.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/20">
              <div className="flex items-center space-x-3">
                <Clock className="w-8 h-8" />
                <div>
                  <p className="text-sm opacity-90">Time Taken</p>
                  <p className="text-3xl font-bold">
                    {Math.floor(totalTime / 60)}m
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg shadow-orange-500/20">
              <div className="flex items-center space-x-3">
                <Clock className="w-8 h-8" />
                <div>
                  <p className="text-sm opacity-90">Avg/Question</p>
                  <p className="text-3xl font-bold">
                    {Math.floor(averageTimePerQuestion)}s
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Breakdown */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-4">
              Performance Breakdown
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-green-500/10 rounded-xl border border-green-500/30">
                <p className="text-2xl font-bold text-green-400">{score.correct}</p>
                <p className="text-sm text-green-400/80">Correct</p>
              </div>
              <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/30">
                <p className="text-2xl font-bold text-red-400">{incorrect}</p>
                <p className="text-sm text-red-400/80">Incorrect</p>
              </div>
              <div className="p-4 bg-slate-700/50 rounded-xl border border-slate-600">
                <p className="text-2xl font-bold text-slate-300">{unanswered}</p>
                <p className="text-sm text-slate-400">Unanswered</p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <ReportCharts
            correct={score.correct}
            incorrect={incorrect}
            unanswered={unanswered}
            totalTime={totalTime}
            averageTimePerQuestion={averageTimePerQuestion}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={handleReviewAnswers}
            className="btn-primary flex items-center space-x-2"
          >
            <Eye className="w-5 h-5" />
            <span>Review Answers</span>
          </button>

          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="btn-secondary flex items-center space-x-2"
          >
            {isExporting ? (
              <>
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                <span>Export Report</span>
              </>
            )}
          </button>

          <button
            onClick={handleRetry}
            className="btn-secondary flex items-center space-x-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Try Another Test</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;

