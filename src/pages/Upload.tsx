import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload as UploadIcon, FileText, Image as ImageIcon, Loader2, AlertCircle, Edit3, Sparkles, Brain } from 'lucide-react';
import { parsePDFWithBackend, parseImagesWithBackend, checkBackendHealth } from '../utils/apiClient';
import { validateImages } from '../utils/imageParser';
import { useTestStore, MCQQuestion } from '../store/testStore';

type UploadMode = 'pdf' | 'image';

const Upload = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  const [uploadMode, setUploadMode] = useState<UploadMode>('pdf');
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [currentStage, setCurrentStage] = useState('');
  const [error, setError] = useState('');
  const [parsedQuestions, setParsedQuestions] = useState<MCQQuestion[]>([]);
  const [showEditMode, setShowEditMode] = useState(false);
  const [testDuration, setTestDuration] = useState(60); // minutes (will be auto-calculated)
  const [useAI, setUseAI] = useState(false);

  const { setQuestions, setUseAIPredictions, resetTest } = useTestStore();

  const [backendOnline, setBackendOnline] = useState(false);

  useEffect(() => {
    checkBackendHealth().then(setBackendOnline);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    
    if (uploadMode === 'pdf') {
      const pdfFile = selectedFiles[0];
      if (pdfFile && pdfFile.type === 'application/pdf') {
        setFiles([pdfFile]);
        setError('');
        setParsedQuestions([]);
      } else {
        setError('Please select a valid PDF file');
      }
    } else {
      const validation = validateImages(selectedFiles);
      if (validation.valid) {
        setFiles(selectedFiles);
        setError('');
        setParsedQuestions([]);
      } else {
        setError(validation.errors.join('; '));
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    
    if (uploadMode === 'pdf') {
      const pdfFile = droppedFiles[0];
      if (pdfFile && pdfFile.type === 'application/pdf') {
        setFiles([pdfFile]);
        setError('');
        setParsedQuestions([]);
      } else {
        setError('Please drop a valid PDF file');
      }
    } else {
      const validation = validateImages(droppedFiles);
      if (validation.valid) {
        setFiles(droppedFiles);
        setError('');
        setParsedQuestions([]);
      } else {
        setError(validation.errors.join('; '));
      }
    }
  };

  const processPDF = async () => {
    const file = files[0];
    if (!file) return;

    if (!backendOnline) {
      setError('Python backend is not running. Please start the backend server first. See backend/README.md');
      return;
    }

    setIsProcessing(true);
    setError('');
    setProgress(0);
    setCurrentStage('Uploading to server...');
    setProgressMessage('Sending PDF to Python backend...');

    try {
      setProgress(10);
      
      const result = await parsePDFWithBackend(file, useAI, (message) => {
        setProgressMessage(message);
        setProgress(prev => Math.min(prev + 10, 90));
      });

      if (!result.success) {
        setError(result.error || 'Failed to parse PDF');
        if (result.extracted_text) {
          console.log('Extracted text:', result.extracted_text);
        }
        setProgress(0);
        return;
      }

      const questions = result.questions || [];
      
      if (questions.length === 0) {
        setError('No MCQ questions found. Try image upload or check PDF format.');
        setProgress(0);
        return;
      }

      setParsedQuestions(questions);
      
      // Auto-calculate time: 2 minutes per question
      const calculatedTime = questions.length * 2; // 2 min per question
      setTestDuration(calculatedTime);
      
      setProgress(100);
      setProgressMessage(`Successfully parsed ${questions.length} questions! Time: ${questions.length * 2} minutes`);
      
    } catch (err) {
      console.error(err);
      setError('Failed to process PDF. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const processImages = async () => {
    if (files.length === 0) return;

    if (!backendOnline) {
      setError('Python backend is not running. Please start the backend server first. See backend/README.md');
      return;
    }

    setIsProcessing(true);
    setError('');
    setProgress(0);
    setCurrentStage('Uploading images to server...');

    try {
      setProgress(10);
      
      const result = await parseImagesWithBackend(files, useAI, (message) => {
        setProgressMessage(message);
        setProgress(prev => Math.min(prev + 10, 90));
      });

      if (!result.success) {
        setError(result.error || 'Failed to parse images');
        setProgress(0);
        return;
      }

      const questions = result.questions || [];
      
      if (questions.length === 0) {
        setError('No MCQ questions found in images.');
        setProgress(0);
        return;
      }

      setParsedQuestions(questions);
      
      // Auto-calculate time: 2 minutes per question
      const calculatedTime = questions.length * 2; // 2 min per question
      setTestDuration(calculatedTime);
      
      setProgress(100);
      setProgressMessage(`Successfully parsed ${questions.length} questions from ${files.length} images! Time: ${questions.length * 2} minutes`);
      
    } catch (err) {
      console.error(err);
      setError('Failed to process images. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };


  const handleStartTest = () => {
    if (parsedQuestions.length === 0) return;

    resetTest();
    setQuestions(parsedQuestions);
    setUseAIPredictions(useAI);
    navigate('/test', { state: { duration: testDuration * 60 } });
  };

  const handleQuestionEdit = (index: number, field: string, value: string) => {
    const updated = [...parsedQuestions];
    if (field === 'questionText') {
      updated[index].questionText = value;
    } else if (field.startsWith('option-')) {
      const optionIndex = parseInt(field.split('-')[1]);
      updated[index].options[optionIndex].text = value;
    } else if (field === 'correctAnswer') {
      updated[index].correctAnswer = value;
    }
    setParsedQuestions(updated);
  };

  const switchMode = (mode: UploadMode) => {
    setUploadMode(mode);
    setFiles([]);
    setError('');
    setParsedQuestions([]);
    setShowEditMode(false);
  };

  return (
    <div className="min-h-screen py-12 px-6 page-enter">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-slide-down">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-accent/20 border border-accent/30 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-accent-light" />
            <span className="text-sm font-semibold text-accent-light">AI-Powered Analysis</span>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent mb-4 leading-tight">
            Upload Your Question Paper
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Upload PYQ → AI Predicts Answers → Attempt Test → Excel in Exams
          </p>
        </div>

        {/* Mode Selector */}
        {!parsedQuestions.length && (
          <div className="card-glass mb-8 animate-scale-in">
            <div className="flex items-center justify-center space-x-4 mb-8">
              <button
                onClick={() => switchMode('pdf')}
                className={`relative flex items-center space-x-3 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 ${
                  uploadMode === 'pdf'
                    ? 'bg-gradient-to-r from-accent to-accent-dark text-white scale-105 shadow-lg shadow-accent/30'
                    : 'bg-slate-700/50 text-slate-300 border border-slate-600 hover:bg-slate-700 hover:border-slate-500 hover:scale-105'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span>PDF Upload</span>
              </button>
              <button
                onClick={() => switchMode('image')}
                className={`relative flex items-center space-x-3 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 ${
                  uploadMode === 'image'
                    ? 'bg-gradient-to-r from-accent to-accent-dark text-white scale-105 shadow-lg shadow-accent/30'
                    : 'bg-slate-700/50 text-slate-300 border border-slate-600 hover:bg-slate-700 hover:border-slate-500 hover:scale-105'
                }`}
              >
                <ImageIcon className="w-5 h-5" />
                <span>Image Upload</span>
              </button>
            </div>


            {/* AI Toggle */}
            {backendOnline && (
              <div className="flex flex-col items-center justify-center space-y-2 p-4 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 rounded-2xl border border-purple-500/30 backdrop-blur-sm">
                <div className="flex items-center space-x-3">
                  <Brain className="w-5 h-5 text-purple-400" />
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useAI}
                      onChange={(e) => setUseAI(e.target.checked)}
                      className="w-4 h-4 text-purple-500 bg-slate-800 border-slate-600 rounded focus:ring-purple-500 focus:ring-offset-slate-900"
                    />
                    <span className="font-semibold text-purple-200">
                      Use AI to evaluate your answers automatically
                    </span>
                  </label>
                  <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
                </div>
                <p className="text-xs text-purple-300/80 text-center">
                  AI will analyze questions and keep answers hidden. Your test will be evaluated automatically after submission.
                </p>
              </div>
            )}

          </div>
        )}

        {/* Upload Area */}
        {!parsedQuestions.length && (
          <div className="card mb-6">
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
                files.length > 0
                  ? 'border-accent bg-accent/10'
                  : 'border-slate-600 hover:border-accent/60 hover:bg-slate-800/30'
              }`}
            >
              {files.length > 0 ? (
                <div className="space-y-4">
                  {uploadMode === 'pdf' ? (
                    <>
                      <FileText className="w-16 h-16 text-accent mx-auto" />
                      <div>
                        <p className="text-lg font-semibold text-white">{files[0].name}</p>
                        <p className="text-sm text-slate-400">
                          {(files[0].size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-16 h-16 text-accent mx-auto" />
                      <div>
                        <p className="text-lg font-semibold text-white">
                          {files.length} image{files.length > 1 ? 's' : ''} selected
                        </p>
                        <div className="mt-2 max-h-32 overflow-y-auto">
                          {files.map((file, idx) => (
                            <p key={idx} className="text-sm text-slate-400">
                              {idx + 1}. {file.name} ({(file.size / 1024).toFixed(0)} KB)
                            </p>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                  <button
                    onClick={() => setFiles([])}
                    className="text-sm text-accent hover:text-accent-light hover:underline transition-colors"
                  >
                    Remove {uploadMode === 'pdf' ? 'file' : 'files'}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {uploadMode === 'pdf' ? (
                    <>
                      <UploadIcon className="w-16 h-16 text-slate-500 mx-auto" />
                      <div>
                        <p className="text-lg font-semibold text-slate-200 mb-2">
                          Drop your PDF here or click to browse
                        </p>
                        <p className="text-sm text-slate-400">
                          Supports both digital and scanned PDFs
                        </p>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="btn-primary"
                      >
                        Select PDF File
                      </button>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-16 h-16 text-slate-500 mx-auto" />
                      <div>
                        <p className="text-lg font-semibold text-slate-200 mb-2">
                          Drop your images here or click to browse
                        </p>
                        <p className="text-sm text-slate-400">
                          JPG, PNG, WEBP supported • Select multiple images
                        </p>
                      </div>
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        multiple
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <button
                        onClick={() => imageInputRef.current?.click()}
                        className="btn-primary"
                      >
                        Select Images
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {files.length > 0 && !isProcessing && (
              <div className="mt-6 space-y-4">
                <button
                  onClick={uploadMode === 'pdf' ? processPDF : processImages}
                  className="btn-primary w-full"
                >
                  {useAI ? ' Take a Quiz' : 'Process & Extract Questions'}
                </button>
              </div>
            )}

            {/* Processing Status */}
            {isProcessing && (
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-center space-x-3">
                  <Loader2 className="w-6 h-6 text-accent animate-spin" />
                  <div className="text-left">
                    <span className="text-white font-semibold block">{currentStage}</span>
                    <span className="text-slate-400 text-sm">{progressMessage}</span>
                  </div>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-accent to-cyan-400 h-full transition-all duration-300 rounded-full shadow-lg shadow-accent/30"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-center text-sm text-slate-400">
                  {Math.round(progress)}% complete
                </p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-6 p-4 bg-red-500/10 border-l-4 border-red-500 rounded-lg flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-red-300 font-medium">{error}</p>
                  {parsedQuestions.length > 0 && (
                    <button
                      onClick={() => setShowEditMode(true)}
                      className="text-sm text-red-400 hover:text-red-300 hover:underline mt-2 flex items-center space-x-1 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit questions manually</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Parsed Questions Preview */}
        {parsedQuestions.length > 0 && !showEditMode && (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Questions Ready! 
                </h2>
                <p className="text-slate-400 mt-1">
                  Found {parsedQuestions.length} MCQ questions
                  {useAI && (
                    <span className="ml-2 text-purple-400 font-medium">
                       with AI 
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => setShowEditMode(true)}
                className="btn-secondary flex items-center space-x-2"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Questions</span>
              </button>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto mb-6 pr-2">
              {parsedQuestions.slice(0, 10).map((q, idx) => (
                <div key={q.id} className="p-4 bg-slate-700/50 rounded-xl border border-slate-600/50">
                  <p className="font-semibold text-white mb-2">
                    {idx + 1}. {q.questionText}
                  </p>
                  <div className="text-sm text-slate-300 space-y-1">
                    {q.options.map((opt) => (
                      <p key={opt.label}>
                        {opt.label}) {opt.text}
                      </p>
                    ))}
                  </div>
                  {useAI && q.aiPredictedAnswer && (
                    <div className="mt-3 flex items-center space-x-2 flex-wrap gap-2">
                      <span className="text-xs font-medium text-purple-300 bg-purple-500/20 border border-purple-500/30 px-2 py-1 rounded">
                        AI Evaluated (Hidden until submission)
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        q.aiConfidence === 'high' ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
                        q.aiConfidence === 'medium' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
                        'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                      }`}>
                        {q.aiConfidence} confidence
                      </span>
                    </div>
                  )}
                </div>
              ))}
              {parsedQuestions.length > 10 && (
                <p className="text-center text-slate-500 text-sm py-2">
                  ...and {parsedQuestions.length - 10} more questions
                </p>
              )}
            </div>

            {useAI && parsedQuestions.some(q => q.aiPredictedAnswer) && (
              <div className="mb-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl">
                <p className="text-sm text-purple-300 text-center">
                  ✨ {parsedQuestions.filter(q => q.aiPredictedAnswer).length} questions evaluated by AI
                </p>
              </div>
            )}

            <div className="space-y-3">
              {/* Time Display */}
              <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 p-4 rounded-xl border border-blue-500/30">
                <p className="text-center text-xl font-bold text-blue-300">
                    Total Time: {testDuration} minutes
                </p>
                <p className="text-center text-sm text-blue-400/80 mt-1">
                  ({Math.floor(testDuration / 60)} hours {testDuration % 60} minutes)
                </p>
              </div>
              
              <button onClick={handleStartTest} className="btn-primary w-full text-xl py-4 font-bold shadow-lg shadow-accent/30">
                 START TEST - ALL {parsedQuestions.length} QUESTIONS ({testDuration} min)
              </button>
            </div>
          </div>
        )}

        {/* Edit Mode */}
        {showEditMode && parsedQuestions.length > 0 && (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                Edit Questions
              </h2>
              <button
                onClick={() => setShowEditMode(false)}
                className="btn-secondary"
              >
                Done Editing
              </button>
            </div>

            <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
              {parsedQuestions.map((q, idx) => (
                <div key={q.id} className="p-4 bg-slate-700/50 rounded-xl border border-slate-600/50 space-y-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                      Question {idx + 1}
                    </label>
                    <textarea
                      value={q.questionText}
                      onChange={(e) =>
                        handleQuestionEdit(idx, 'questionText', e.target.value)
                      }
                      className="input-field"
                      rows={2}
                    />
                  </div>
                  {q.options.map((opt, optIdx) => (
                    <div key={opt.label}>
                      <label className="block text-xs font-medium text-slate-400 mb-1">
                        Option {opt.label}
                      </label>
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) =>
                          handleQuestionEdit(idx, `option-${optIdx}`, e.target.value)
                        }
                        className="input-field"
                      />
                    </div>
                  ))}
                  {!useAI && (
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">
                        Correct Answer (Optional - only if you know it)
                      </label>
                      <select
                        value={q.correctAnswer || ''}
                        onChange={(e) =>
                          handleQuestionEdit(idx, 'correctAnswer', e.target.value)
                        }
                        className="input-field"
                      >
                        <option value="">Not specified</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                      </select>
                    </div>
                  )}
                  {useAI && q.aiPredictedAnswer && (
                    <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                      <p className="text-xs text-purple-300">
                        🤖 This question will be evaluated by AI after you submit the test
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={handleStartTest}
              className="btn-primary w-full text-lg mt-6"
            >
              🚀 Start Test ({testDuration} minutes)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;

