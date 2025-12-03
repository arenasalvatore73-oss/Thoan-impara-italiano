import React, { useState, useEffect } from 'react';
import { AppView } from './types';
import LessonView from './components/LessonView';
import ChatView from './components/ChatView';
import { GraduationCap, MessageCircle, Settings, Award, Smartphone, Share, Download } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.LESSON);
  const [day, setDay] = useState(1);
  const [completedDays, setCompletedDays] = useState<number>(0);

  // Simple persist logic (in a real app, use local storage or DB)
  useEffect(() => {
    const savedDay = localStorage.getItem('impara_day');
    if (savedDay) setDay(parseInt(savedDay));
    const savedCompleted = localStorage.getItem('impara_completed');
    if (savedCompleted) setCompletedDays(parseInt(savedCompleted));
  }, []);

  const handleNextDay = () => {
    const nextDay = day + 1;
    setDay(nextDay);
    setCompletedDays(prev => prev + 1);
    localStorage.setItem('impara_day', nextDay.toString());
    localStorage.setItem('impara_completed', (completedDays + 1).toString());
    window.scrollTo(0,0);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 font-sans text-gray-900">
      
      {/* Top Bar for Lesson View */}
      {currentView === AppView.LESSON && (
        <div className="bg-white px-4 py-3 shadow-sm border-b flex justify-between items-center sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1">
               <div className="w-3 h-3 rounded-full bg-italy-green"></div>
               <div className="w-3 h-3 rounded-full bg-italy-white border border-gray-200"></div>
               <div className="w-3 h-3 rounded-full bg-italy-red"></div>
            </div>
            <span className="font-bold text-gray-800 tracking-tight">Impara Con Me</span>
          </div>
          <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
            <Award size={16} className="text-yellow-600" />
            <span className="text-sm font-bold text-yellow-700">{completedDays} Ngày</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {currentView === AppView.LESSON && (
          <>
            <LessonView day={day} />
            <div className="fixed bottom-24 right-4 z-20">
                <button 
                  onClick={handleNextDay}
                  className="bg-gray-800 text-white px-6 py-3 rounded-full shadow-xl font-bold flex items-center gap-2 hover:bg-gray-900 transition transform hover:-translate-y-1"
                >
                  Bài tiếp theo (Domani) →
                </button>
            </div>
          </>
        )}
        
        {currentView === AppView.CHAT && <ChatView />}
        
        {currentView === AppView.PROFILE && (
          <div className="p-6 text-center space-y-6">
            <h2 className="text-2xl font-bold">Profilo Utente</h2>
            
            {/* Profile Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 inline-block w-full max-w-sm">
                <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl">👩🏻</div>
                <h3 className="text-xl font-bold">Futura Cittadina</h3>
                <p className="text-gray-500 mb-6">Obiettivo: Cittadinanza B1</p>
                <div className="space-y-4 text-left">
                   <div className="flex justify-between border-b pb-2">
                     <span className="text-gray-600">Level</span>
                     <span className="font-bold text-primary-600">B1 - Intermedio</span>
                   </div>
                   <div className="flex justify-between border-b pb-2">
                     <span className="text-gray-600">Ngày học</span>
                     <span className="font-bold">{day}</span>
                   </div>
                   <div className="pt-4">
                     <button 
                        onClick={() => {
                            if(confirm("Bạn có chắc muốn xóa dữ liệu không?")) {
                                localStorage.clear();
                                window.location.reload();
                            }
                        }}
                        className="w-full py-2 text-red-500 border border-red-100 bg-red-50 rounded-lg hover:bg-red-100 text-sm"
                     >
                        Reset Progress
                     </button>
                   </div>
                </div>
            </div>

            {/* Mobile Install Instructions */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl shadow-sm border border-blue-100 inline-block w-full max-w-sm text-left">
                <div className="flex items-center gap-2 mb-4">
                    <Smartphone className="text-blue-600" size={24} />
                    <h3 className="text-lg font-bold text-blue-800">Cài đặt trên điện thoại</h3>
                </div>
                <p className="text-sm text-blue-700 mb-4">
                    Để sử dụng ứng dụng này như một App thật sự (toàn màn hình), hãy làm theo hướng dẫn sau:
                </p>
                
                <div className="space-y-4">
                    <div className="flex gap-3">
                        <div className="bg-white p-2 rounded-lg h-fit shadow-sm">
                            <Share size={20} className="text-blue-500" />
                        </div>
                        <div>
                            <p className="font-bold text-sm text-gray-800">iPhone (iOS)</p>
                            <p className="text-xs text-gray-600">Mở bằng <strong>Safari</strong> → Bấm nút <strong>Chia sẻ</strong> (Share) → Chọn <strong>Thêm vào MH chính</strong> (Add to Home Screen).</p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <div className="bg-white p-2 rounded-lg h-fit shadow-sm">
                            <Download size={20} className="text-green-500" />
                        </div>
                        <div>
                            <p className="font-bold text-sm text-gray-800">Android</p>
                            <p className="text-xs text-gray-600">Mở bằng <strong>Chrome</strong> → Bấm menu <strong>3 chấm</strong> → Chọn <strong>Cài đặt ứng dụng</strong> (Install App).</p>
                        </div>
                    </div>
                </div>
            </div>

          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-gray-200 pb-safe pt-2 px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-30">
        <div className="flex justify-around items-center h-16">
          <button
            onClick={() => setCurrentView(AppView.LESSON)}
            className={`flex flex-col items-center gap-1 w-16 transition ${
              currentView === AppView.LESSON ? 'text-italy-green' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <GraduationCap size={24} strokeWidth={currentView === AppView.LESSON ? 2.5 : 2} />
            <span className="text-xs font-medium">Bài học</span>
          </button>

          <button
            onClick={() => setCurrentView(AppView.CHAT)}
            className={`flex flex-col items-center gap-1 w-16 transition ${
              currentView === AppView.CHAT ? 'text-primary-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <MessageCircle size={24} strokeWidth={currentView === AppView.CHAT ? 2.5 : 2} />
            <span className="text-xs font-medium">Trò chuyện</span>
          </button>

          <button
            onClick={() => setCurrentView(AppView.PROFILE)}
            className={`flex flex-col items-center gap-1 w-16 transition ${
              currentView === AppView.PROFILE ? 'text-gray-800' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Settings size={24} strokeWidth={currentView === AppView.PROFILE ? 2.5 : 2} />
            <span className="text-xs font-medium">Hồ sơ</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default App;