import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, 
  Plus, 
  Wand2, 
  Layout, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  MonitorPlay,
  Menu,
  RotateCcw,
  Save,
  Trash2,
  FilePlus2
} from 'lucide-react';
import { Slide, SlideType, SlideContent } from './types';
import { SlideRenderer } from './components/SlideViews';
import { generateLessonPlan } from './services/geminiService';

// --- BỘ DỮ LIỆU MẪU: CHỦ ĐỀ QUANG HỢP ---
const SAMPLE_LESSON: Slide[] = [
  {
    id: 'sample-1',
    type: SlideType.WARM_UP,
    content: {
      title: "Khởi động: Bí mật của lá cây",
      body: "Hãy quan sát hai chậu cây: Một chậu được đặt ngoài ban công đầy nắng, chậu còn lại bị nhốt trong tủ kín suốt 1 tuần. Theo em, chuyện gì sẽ xảy ra với chúng?",
      question: "Tại sao thực vật lại cần ánh sáng mặt trời? Chúng 'ăn' nắng để làm gì?",
      imageUrl: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=1000",
      imageCaption: "Ánh nắng mặt trời là nguồn năng lượng diệu kỳ"
    }
  },
  {
    id: 'sample-2',
    type: SlideType.KNOWLEDGE,
    content: {
      title: "Quang hợp là gì?",
      body: "Quang hợp là quá trình lá cây sử dụng năng lượng ánh sáng mặt trời để tổng hợp chất hữu cơ (đường) từ khí carbonic và nước, đồng thời giải phóng khí Oxy.",
      bulletPoints: [
        "Phương trình: Nước + CO₂ + Ánh sáng ➔ Đường + Oxy",
        "Vị trí: Diễn ra chủ yếu tại lục lạp (chứa diệp lục) trong lá cây",
        "Vai trò: Cung cấp thức ăn cho sinh vật và Oxy cho khí quyển"
      ],
      imageUrl: "https://images.unsplash.com/photo-1518118238797-500670da52d0?auto=format&fit=crop&q=80&w=1000"
    }
  },
  {
    id: 'sample-3',
    type: SlideType.PRACTICE,
    content: {
      title: "Thử thách tư duy",
      body: "Một bạn học sinh nói: 'Ban đêm cây vẫn quang hợp vì đèn đường vẫn sáng'. Theo em, ý kiến này đúng hay sai? Tại sao?",
      question: "Điều kiện kiên quyết để quá trình quang hợp diễn ra tự nhiên là gì?",
      answer: "Ý kiến này chưa chính xác hoàn toàn. Tuy cây có thể quang hợp dưới ánh sáng đèn chuyên dụng, nhưng ánh sáng đèn đường thường không đủ cường độ và quang phổ phù hợp. Trong tự nhiên, cây cần ánh sáng mặt trời để quang hợp hiệu quả nhất."
    }
  },
  {
    id: 'sample-4',
    type: SlideType.APPLICATION,
    content: {
      title: "Tổng kết & Ứng dụng thực tế",
      body: "Hiểu biết về quang hợp giúp chúng ta ứng dụng vào trồng trọt để tăng năng suất (trồng rau trong nhà kính, đèn LED) và ý thức bảo vệ rừng để giảm hiệu ứng nhà kính.",
      keywords: ["Hiệu ứng nhà kính", "Nông nghiệp 4.0", "Lá phổi xanh", "Bảo vệ môi trường"],
      bulletPoints: [
        "Không nên để nhiều cây xanh trong phòng ngủ kín vào ban đêm",
        "Tăng cường trồng cây xanh để lọc không khí",
        "Bảo vệ rừng là bảo vệ sự sống của Trái Đất"
      ]
    }
  }
];

const DEFAULT_SLIDE_CONTENT: Record<SlideType, SlideContent> = {
    [SlideType.WARM_UP]: {
        title: "Hoạt động khởi động",
        body: "Nhập nội dung mô tả hoạt động tại đây...",
        question: "Câu hỏi gợi mở cho học sinh?",
        imageUrl: "",
        imageCaption: ""
    },
    [SlideType.KNOWLEDGE]: {
        title: "Tiêu đề kiến thức",
        body: "Nội dung chi tiết về kiến thức mới...",
        bulletPoints: ["Ý chính 1", "Ý chính 2"]
    },
    [SlideType.PRACTICE]: {
        title: "Bài tập thực hành",
        body: "Mô tả bài tập hoặc tình huống...",
        question: "Câu hỏi cụ thể?",
        answer: "Đáp án gợi ý..."
    },
    [SlideType.APPLICATION]: {
        title: "Tổng kết bài học",
        body: "Tóm tắt nội dung chính và liên hệ thực tế...",
        bulletPoints: ["Ghi nhớ 1", "Ghi nhớ 2"],
        keywords: ["Từ khóa"]
    }
};

const App: React.FC = () => {
  const [slides, setSlides] = useState<Slide[]>(SAMPLE_LESSON);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPresenting, setIsPresenting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [topicPrompt, setTopicPrompt] = useState("");
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showAddSlideModal, setShowAddSlideModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only allow keyboard nav if NOT editing text inputs (heuristic)
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.getAttribute('contenteditable') === 'true') {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === ' ') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'Escape') {
        setIsPresenting(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, slides.length]);

  const nextSlide = () => {
    setCurrentSlideIndex((prev) => Math.min(prev + 1, slides.length - 1));
  };

  const prevSlide = () => {
    setCurrentSlideIndex((prev) => Math.max(prev - 1, 0));
  };

  const loadSampleLesson = () => {
    setSlides(SAMPLE_LESSON);
    setCurrentSlideIndex(0);
    setSidebarOpen(true);
  };

  const handleGenerate = async () => {
    if (!topicPrompt.trim()) return;
    
    setIsGenerating(true);
    try {
      const newSlides = await generateLessonPlan(topicPrompt);
      setSlides(newSlides);
      setCurrentSlideIndex(0);
      setShowGenerateModal(false);
      setTopicPrompt("");
    } catch (error) {
      alert("Có lỗi xảy ra khi tạo bài giảng. Vui lòng thử lại.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateSlide = (id: string, newContent: SlideContent) => {
      setSlides(prev => prev.map(slide => 
          slide.id === id ? { ...slide, content: newContent } : slide
      ));
  };

  const handleAddSlide = (type: SlideType) => {
      const newSlide: Slide = {
          id: `manual-${Date.now()}`,
          type: type,
          content: { ...DEFAULT_SLIDE_CONTENT[type] }
      };
      
      const newSlides = [...slides];
      // Insert after current slide
      newSlides.splice(currentSlideIndex + 1, 0, newSlide);
      setSlides(newSlides);
      setCurrentSlideIndex(currentSlideIndex + 1);
      setShowAddSlideModal(false);
  };

  const handleDeleteSlide = (id: string) => {
      if (slides.length <= 1) return;
      if (!confirm("Bạn có chắc chắn muốn xóa slide này?")) return;
      
      const newSlides = slides.filter(s => s.id !== id);
      setSlides(newSlides);
      if (currentSlideIndex >= newSlides.length) {
          setCurrentSlideIndex(newSlides.length - 1);
      }
  };


  // Render Sidebar
  const renderSidebar = () => (
    <div className={`
      fixed left-0 top-0 bottom-0 bg-white border-r border-gray-200 z-20 transition-all duration-300 flex flex-col
      ${sidebarOpen ? 'w-64' : 'w-0 -translate-x-full overflow-hidden'}
    `}>
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-indigo-600 text-white">
        <h1 className="font-bold text-lg flex items-center gap-2">
          <Layout size={20} /> SmartEdu
        </h1>
        <button onClick={() => setSidebarOpen(false)} className="hover:bg-indigo-700 p-1 rounded">
          <X size={16} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {slides.map((slide, idx) => (
          <div 
            key={slide.id}
            className={`
              group relative cursor-pointer rounded-lg border-2 p-2 transition-all hover:shadow-md
              ${currentSlideIndex === idx 
                ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' 
                : 'border-gray-200 bg-white hover:border-indigo-300'}
            `}
            onClick={() => setCurrentSlideIndex(idx)}
          >
            <div className="flex justify-between items-center mb-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                slide.type === SlideType.WARM_UP ? 'bg-orange-100 text-orange-600' :
                slide.type === SlideType.KNOWLEDGE ? 'bg-blue-100 text-blue-600' :
                slide.type === SlideType.PRACTICE ? 'bg-green-100 text-green-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {idx + 1}. {slide.type === SlideType.WARM_UP ? 'Khởi động' : 
                           slide.type === SlideType.KNOWLEDGE ? 'Kiến thức' :
                           slide.type === SlideType.PRACTICE ? 'Thực hành' : 'Vận dụng'}
              </span>
              {slides.length > 1 && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDeleteSlide(slide.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-600 transition-opacity"
                    title="Xóa slide"
                  >
                      <Trash2 size={14} />
                  </button>
              )}
            </div>
            <div className="h-16 bg-gray-50 rounded flex items-center justify-center text-center px-2 overflow-hidden text-xs text-gray-600 font-medium truncate">
               {slide.content.title}
            </div>
          </div>
        ))}

        {/* Add Slide Button Block */}
        <button 
             onClick={() => setShowAddSlideModal(true)}
             className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 flex items-center justify-center gap-2 transition-all"
        >
            <Plus size={18} /> Thêm Slide
        </button>
        
        <div className="grid grid-cols-2 gap-2 pt-2 border-t mt-2">
          <button 
            onClick={() => setShowGenerateModal(true)}
            className="col-span-1 py-3 border border-indigo-200 bg-indigo-50 rounded-lg text-indigo-700 hover:bg-indigo-100 flex flex-col items-center justify-center gap-1 transition-colors"
          >
            <Wand2 size={18} />
            <span className="text-xs font-semibold">Tạo AI</span>
          </button>
          <button 
            onClick={loadSampleLesson}
            className="col-span-1 py-3 border border-gray-200 bg-gray-50 rounded-lg text-gray-600 hover:bg-gray-100 flex flex-col items-center justify-center gap-1 transition-colors"
          >
            <RotateCcw size={18} />
            <span className="text-xs font-semibold">Mẫu</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Present Mode View
  if (isPresenting) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col">
        {/* Present Controls */}
        <div className="absolute top-4 right-4 z-50 flex gap-2 opacity-0 hover:opacity-100 transition-opacity">
           <button 
             onClick={() => setIsPresenting(false)}
             className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-sm"
             title="Thoát trình chiếu (Esc)"
           >
             <X size={24} />
           </button>
        </div>

        {/* Slide Content - Read Only */}
        <div className="flex-1 w-full h-full bg-white overflow-hidden">
           <SlideRenderer 
                slide={slides[currentSlideIndex]} 
                isActive={true} 
                isEditable={false} // Disable editing in present mode
           />
        </div>

        {/* Present Navigation Footer */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-black/50 backdrop-blur-md px-6 py-3 rounded-full text-white z-50 opacity-0 hover:opacity-100 transition-opacity">
           <button onClick={prevSlide} disabled={currentSlideIndex === 0} className="hover:text-indigo-400 disabled:opacity-30">
             <ChevronLeft size={24} />
           </button>
           <span className="text-sm font-medium text-gray-300">
             {currentSlideIndex + 1} / {slides.length}
           </span>
           <button onClick={nextSlide} disabled={currentSlideIndex === slides.length - 1} className="hover:text-indigo-400 disabled:opacity-30">
             <ChevronRight size={24} />
           </button>
        </div>
      </div>
    );
  }

  // Edit/Normal Mode View (DRAFT)
  return (
    <div className="h-screen w-screen bg-gray-50 flex flex-col overflow-hidden">
      
      {/* Top Navbar */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          {!sidebarOpen && (
            <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
              <Menu size={20} />
            </button>
          )}
          <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-800">
                <span className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded mr-2 text-xs uppercase tracking-wider">Nháp / Chỉnh sửa</span>
                Bài giảng
            </span>
            <span className="text-xs text-gray-500">{slides.length} slides • {slides === SAMPLE_LESSON ? 'Bài mẫu' : 'Đã tạo'}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowGenerateModal(true)}
            className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
          >
            <Wand2 size={16} /> AI
          </button>
          
          <div className="h-6 w-px bg-gray-300 mx-1"></div>

          <button 
            onClick={() => setIsPresenting(true)}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-200 transition-all hover:scale-105"
          >
            <MonitorPlay size={18} />
            Trình chiếu
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {renderSidebar()}
        
        {/* Slide Canvas - EDITABLE */}
        <div className={`flex-1 bg-gray-100 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
          <div className="flex-1 p-8 md:p-12 overflow-hidden flex justify-center items-center">
             {/* Slide Aspect Ratio Container (16:9) */}
             <div className="w-full max-w-6xl aspect-video bg-white rounded-xl shadow-2xl overflow-hidden ring-1 ring-gray-900/5 transition-all relative">
                {/* Editing indicator overlay */}
                <div className="absolute top-2 left-2 z-50 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-0.5 rounded opacity-50 hover:opacity-100 transition-opacity pointer-events-none">
                    CLICK VĂN BẢN ĐỂ SỬA
                </div>

                <SlideRenderer 
                    key={slides[currentSlideIndex].id} 
                    slide={slides[currentSlideIndex]} 
                    isActive={false} 
                    isEditable={true} // Enable editing here
                    onUpdate={(newContent) => handleUpdateSlide(slides[currentSlideIndex].id, newContent)}
                />
             </div>
          </div>
          
          {/* Bottom Bar Controls */}
          <div className="h-16 bg-white border-t border-gray-200 flex items-center justify-center gap-8 text-gray-600">
             <button onClick={prevSlide} disabled={currentSlideIndex === 0} className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-30 transition-colors">
                <ChevronLeft size={24} />
             </button>
             <span className="text-sm font-medium text-gray-500">
               Slide {currentSlideIndex + 1} / {slides.length}
             </span>
             <button onClick={nextSlide} disabled={currentSlideIndex === slides.length - 1} className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-30 transition-colors">
                <ChevronRight size={24} />
             </button>
          </div>
        </div>
      </div>

      {/* Generate Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                 <Wand2 className="text-indigo-600" /> Tạo bài giảng thông minh
               </h3>
               <button onClick={() => setShowGenerateModal(false)} className="text-gray-400 hover:text-gray-600">
                 <X size={20} />
               </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chủ đề bài học</label>
                <input 
                  type="text" 
                  value={topicPrompt}
                  onChange={(e) => setTopicPrompt(e.target.value)}
                  placeholder="Ví dụ: Định luật Newton, Vòng tuần hoàn của nước..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  autoFocus
                />
              </div>
              
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !topicPrompt.trim()}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
              >
                {isGenerating ? 'Đang tạo...' : 'Tạo ngay'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Slide Modal */}
      {showAddSlideModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center px-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-gray-900">Chọn loại Slide</h3>
                      <button onClick={() => setShowAddSlideModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => handleAddSlide(SlideType.WARM_UP)}
                        className="p-4 border-2 border-gray-100 hover:border-orange-200 hover:bg-orange-50 rounded-xl text-left transition-all group"
                      >
                          <span className="block text-lg font-bold text-gray-800 group-hover:text-orange-700 mb-1">🔥 Khởi động</span>
                          <span className="text-sm text-gray-500">Hình ảnh lớn, câu hỏi kích thích tư duy.</span>
                      </button>
                      <button 
                        onClick={() => handleAddSlide(SlideType.KNOWLEDGE)}
                        className="p-4 border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50 rounded-xl text-left transition-all group"
                      >
                          <span className="block text-lg font-bold text-gray-800 group-hover:text-blue-700 mb-1">📚 Kiến thức</span>
                          <span className="text-sm text-gray-500">Nội dung chính, các điểm ghi nhớ quan trọng.</span>
                      </button>
                      <button 
                        onClick={() => handleAddSlide(SlideType.PRACTICE)}
                        className="p-4 border-2 border-gray-100 hover:border-green-200 hover:bg-green-50 rounded-xl text-left transition-all group"
                      >
                          <span className="block text-lg font-bold text-gray-800 group-hover:text-green-700 mb-1">🎯 Thực hành</span>
                          <span className="text-sm text-gray-500">Câu hỏi trắc nghiệm hoặc tình huống có đáp án ẩn.</span>
                      </button>
                      <button 
                        onClick={() => handleAddSlide(SlideType.APPLICATION)}
                        className="p-4 border-2 border-gray-100 hover:border-purple-200 hover:bg-purple-50 rounded-xl text-left transition-all group"
                      >
                          <span className="block text-lg font-bold text-gray-800 group-hover:text-purple-700 mb-1">🚀 Vận dụng</span>
                          <span className="text-sm text-gray-500">Tổng kết bài học và liên hệ thực tế.</span>
                      </button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default App;