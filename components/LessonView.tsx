import React, { useState, useEffect } from 'react';
import { DailyLesson } from '../types';
import { generateLesson } from '../services/gemini';
import { BookOpen, CheckCircle, RefreshCw, Volume2 } from 'lucide-react';

interface LessonViewProps {
  day: number;
}

const LessonView: React.FC<LessonViewProps> = ({ day }) => {
  const [lesson, setLesson] = useState<DailyLesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [quizSelection, setQuizSelection] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    loadLesson();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  const loadLesson = async () => {
    setLoading(true);
    setLesson(null);
    setQuizSelection(null);
    setQuizSubmitted(false);
    
    // In a real app, we might cache this based on the day
    const data = await generateLesson(day);
    setLesson(data);
    setLoading(false);
  };

  const speak = (text: string, lang: string = 'it-IT') => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.9; // Slightly slower for learning
      window.speechSynthesis.speak(utterance);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-pulse">
        <div className="w-16 h-16 border-4 border-italy-green border-t-italy-red rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-bold text-gray-700">Đang chuẩn bị bài học...</h2>
        <p className="text-gray-500">Generazione della lezione in corso</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <p className="text-red-500 mb-4">Có lỗi xảy ra khi tải bài học.</p>
        <button 
          onClick={loadLesson}
          className="bg-italy-green text-white px-6 py-2 rounded-full flex items-center gap-2 shadow-lg active:scale-95 transition"
        >
          <RefreshCw size={20} /> Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 max-w-2xl mx-auto space-y-6">
      
      {/* Header */}
      <header className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-sm font-bold text-italy-green uppercase tracking-wider">Giorno {day}</span>
            <h1 className="text-2xl font-bold text-gray-800 mt-1">{lesson.titleItalian}</h1>
            <h2 className="text-lg text-gray-500 font-medium">{lesson.titleVietnamese}</h2>
          </div>
          <div className="bg-blue-50 p-2 rounded-full text-blue-600">
            <BookOpen size={24} />
          </div>
        </div>
      </header>

      {/* Vocabulary */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="w-2 h-6 bg-italy-green rounded-full"></span> Vocabolario (Từ vựng)
        </h3>
        <div className="space-y-4">
          {lesson.vocabulary.map((word, idx) => (
            <div key={idx} className="bg-gray-50 rounded-xl p-4 transition hover:bg-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-lg text-primary-700">{word.italian}</p>
                  <p className="text-gray-600 italic">{word.vietnamese}</p>
                </div>
                <button 
                  onClick={() => speak(word.italian)}
                  className="p-2 text-gray-400 hover:text-italy-green transition"
                  aria-label="Listen"
                >
                  <Volume2 size={20} />
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-2 border-l-2 border-gray-300 pl-2">
                "{word.example}"
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Grammar */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="w-2 h-6 bg-italy-white border border-gray-300 rounded-full"></span> Grammatica (Ngữ pháp)
        </h3>
        <div className="prose prose-blue max-w-none text-gray-700">
          <p className="whitespace-pre-wrap leading-relaxed">{lesson.grammarExplanationVietnamese}</p>
        </div>
      </section>

      {/* Reading */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span className="w-2 h-6 bg-italy-red rounded-full"></span> Lettura (Đọc hiểu)
        </h3>
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 mb-4">
            <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-amber-600 uppercase">Italiano</span>
                <button onClick={() => speak(lesson.readingTextItalian)} className="text-amber-600 hover:text-amber-800">
                    <Volume2 size={18} />
                </button>
            </div>
          <p className="text-gray-800 leading-relaxed font-medium">
            {lesson.readingTextItalian}
          </p>
        </div>
        <details className="group">
          <summary className="cursor-pointer text-sm text-gray-500 hover:text-primary-600 flex items-center gap-1">
             Xem giải thích tiếng Việt
          </summary>
          <p className="mt-2 text-gray-600 text-sm pl-4 border-l-2 border-gray-200">
            {lesson.readingComprehensionVietnamese}
          </p>
        </details>
      </section>

      {/* Quiz */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Quiz (Bài tập nhỏ)</h3>
        {lesson.quiz.map((q, qIdx) => (
          <div key={qIdx} className="space-y-4">
            <p className="font-medium text-gray-800">{q.question}</p>
            <div className="space-y-2">
              {q.options.map((opt, oIdx) => {
                let btnClass = "w-full text-left p-3 rounded-xl border-2 transition relative ";
                if (quizSubmitted) {
                  if (oIdx === q.correctAnswerIndex) btnClass += "border-green-500 bg-green-50 text-green-700 font-bold ";
                  else if (quizSelection === oIdx) btnClass += "border-red-300 bg-red-50 text-red-700 ";
                  else btnClass += "border-gray-100 text-gray-400 ";
                } else {
                  if (quizSelection === oIdx) btnClass += "border-primary-500 bg-primary-50 text-primary-700 ";
                  else btnClass += "border-gray-100 hover:bg-gray-50 text-gray-700 ";
                }

                return (
                  <button
                    key={oIdx}
                    disabled={quizSubmitted}
                    onClick={() => setQuizSelection(oIdx)}
                    className={btnClass}
                  >
                    {opt}
                    {quizSubmitted && oIdx === q.correctAnswerIndex && (
                        <CheckCircle className="absolute right-3 top-3 text-green-600" size={20} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        
        {!quizSubmitted && (
          <button 
            onClick={() => setQuizSubmitted(true)}
            disabled={quizSelection === null}
            className="w-full mt-6 bg-italy-green text-white font-bold py-3 rounded-xl shadow-lg disabled:opacity-50 disabled:shadow-none hover:bg-green-700 transition"
          >
            Kiểm tra (Verifica)
          </button>
        )}
      </section>

    </div>
  );
};

export default LessonView;