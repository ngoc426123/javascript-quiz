import React, { useState, useEffect, useCallback } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark as theme } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { QuizQuestion } from './types';
import { generateQuizQuestions } from './services/geminiService';
import LoadingSpinner from './components/LoadingSpinner';
import CodeBlock from './components/CodeBlock';

const App: React.FC = () => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rawQuestions = await generateQuizQuestions();
      
      const formattedQuestions = rawQuestions.map(q => ({
        ...q,
        question: q.question.replace(/\\n/g, '\n'),
        codeSnippet: q.codeSnippet ? q.codeSnippet.replace(/\\n/g, '\n') : null,
        options: q.options.map(opt => opt.replace(/\\n/g, '\n')),
        explanation: q.explanation.replace(/\\n/g, '\n'),
      }));

      setQuestions(formattedQuestions);
      setCurrentQuestionIndex(0);
      setUserAnswers(Array(formattedQuestions.length).fill(null));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã có lỗi không xác định xảy ra.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleAnswerSelect = (selectedIndex: number) => {
    if (userAnswers[currentQuestionIndex] !== null) return;
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = selectedIndex;
    setUserAnswers(newAnswers);
  };

  const handleQuestionSelect = (index: number) => {
    setCurrentQuestionIndex(index);
  };
  
  const handleNext = () => {
      const isLastQuestion = currentQuestionIndex === questions.length - 1;
      if (isLastQuestion) {
          fetchQuestions();
      } else {
          setCurrentQuestionIndex(prev => prev + 1);
      }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const selectedAnswer = userAnswers[currentQuestionIndex];
  const showExplanation = selectedAnswer !== null;

  const getOptionButtonClass = (index: number): string => {
    const base = 'border-2';
    if (selectedAnswer === null) {
      return `${base} border-transparent hover:border-blue-500`;
    }
    const isCorrect = index === currentQuestion?.correctAnswerIndex;
    const isSelected = index === selectedAnswer;

    if (isCorrect) return `${base} border-green-600 scale-105`;
    if (isSelected && !isCorrect) return `${base} border-red-600`;
    return `${base} border-transparent opacity-60`;
  };

  const getNavigatorButtonClass = (index: number): string => {
    const base = 'w-10 h-10 flex items-center justify-center rounded-full font-bold transition-all duration-200';
    const answer = userAnswers[index];
    
    if (index === currentQuestionIndex) {
        return `${base} bg-blue-500 text-white scale-110 shadow-lg`;
    }
    if (answer !== null) {
        const isCorrect = answer === questions[index].correctAnswerIndex;
        return isCorrect ? `${base} bg-green-600/50 text-green-200` : `${base} bg-red-600/50 text-red-200`;
    }
    return `${base} bg-gray-700 text-gray-300 hover:bg-gray-600`;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <main className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-6">
          <h1 className="text-4xl md:text-5xl font-extrabold leading-snug text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            Trắc Nghiệm JavaScript Pro
          </h1>
          <p className="text-gray-400 mt-2 text-lg">Rèn luyện kỹ năng JavaScript của bạn với mỗi câu hỏi.</p>
        </header>

        {loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
              <LoadingSpinner />
              <p className="mt-4 text-gray-300">Đang tạo 10 thử thách mới...</p>
            </div>
        ) : error ? (
            <div className="text-center text-red-400 bg-gray-800 rounded-xl p-8">
              <p className="text-2xl mb-4">Ôi! Đã có lỗi xảy ra.</p>
              <p>{error}</p>
              <button
                onClick={fetchQuestions}
                className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-transform transform hover:scale-105"
              >
                Thử Lại
              </button>
            </div>
        ) : questions.length > 0 && currentQuestion ? (
            <>
                <div className="flex justify-center items-center gap-2 mb-6 flex-wrap">
                    {questions.map((_, index) => (
                        <button key={index} onClick={() => handleQuestionSelect(index)} className={getNavigatorButtonClass(index)}>
                            {index + 1}
                        </button>
                    ))}
                </div>

                <div className="bg-gray-800 shadow-2xl rounded-xl p-6 sm:p-8 transition-all duration-300 min-h-[400px] flex flex-col justify-between">
                    <div>
                        <h2 className="text-xl md:text-2xl font-semibold text-gray-100 mb-4 break-words">{currentQuestion.question}</h2>
                        {currentQuestion.codeSnippet && <CodeBlock code={currentQuestion.codeSnippet} />}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            {currentQuestion.options.map((option, index) => (
                            <button
                                key={index}
                                onClick={() => handleAnswerSelect(index)}
                                disabled={selectedAnswer !== null}
                                className={`w-full rounded-lg text-left transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 ${getOptionButtonClass(index)} ${selectedAnswer === null ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                            >
                                <div className="shadow-inner rounded-md bg-gray-900 p-4 flex items-start h-full">
                                <span className="font-mono text-sm font-bold text-gray-400 mr-3 select-none">{String.fromCharCode(65 + index)}.</span>
                                <SyntaxHighlighter
                                    language="javascript"
                                    style={theme}
                                    customStyle={{
                                    backgroundColor: 'transparent',
                                    padding: '0',
                                    margin: '0',
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                    flex: 1,
                                    }}
                                    codeTagProps={{
                                        className: 'font-mono text-sm'
                                    }}
                                >
                                    {option}
                                </SyntaxHighlighter>
                                </div>
                            </button>
                            ))}
                        </div>
                        {showExplanation && (
                            <div className="mt-6 p-4 bg-gray-900/50 rounded-lg border border-blue-500/30 animate-fade-in">
                            <h3 className="font-bold text-lg text-blue-300">Giải Thích</h3>
                            <p className="mt-2 text-gray-300 whitespace-pre-wrap">{currentQuestion.explanation}</p>
                            </div>
                        )}
                    </div>
                </div>
            </>
        ) : null}
        
        <footer className="mt-8 text-center">
            <button
                onClick={handleNext}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-wait"
            >
                {loading ? 'Đang tải...' : (currentQuestionIndex === questions.length - 1 ? 'Tải 10 Câu Hỏi Mới' : 'Câu Hỏi Tiếp Theo')}
            </button>
        </footer>
      </main>
        <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
          }
        `}</style>
    </div>
  );
};

export default App;
