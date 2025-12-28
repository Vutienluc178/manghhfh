import React, { useState, useEffect, memo } from 'react';
import { Slide, SlideType, SlideContent } from '../types';
import { Lightbulb, BookOpen, Target, CheckCircle, HelpCircle, ArrowRight, Quote, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import katex from 'katex';

interface SlideProps {
  slide: Slide;
  isActive: boolean;
  isEditable?: boolean;
  onUpdate?: (newContent: SlideContent) => void;
}

// Function to process text and render Math using KaTeX
const renderMathContent = (text: string) => {
  if (!text) return '';
  
  // Regex to find content between $...$ (inline math)
  // We split the text by the regex to get parts
  const parts = text.split(/(\$[^$]+\$)/g);

  return parts.map((part, index) => {
    if (part.startsWith('$') && part.endsWith('$')) {
      const math = part.slice(1, -1);
      try {
        const html = katex.renderToString(math, {
          throwOnError: false,
          displayMode: false // Inline math by default
        });
        return <span key={index} dangerouslySetInnerHTML={{ __html: html }} />;
      } catch (e) {
        return <span key={index} className="text-red-500">{part}</span>;
      }
    }
    return <span key={index}>{part}</span>;
  });
};

// Smart Editable Text Component for Math - Optimized with memo
const EditableText = memo(({
  value,
  className,
  tagName = 'div',
  onSave,
  isEditable,
  placeholder
}: {
  value: string;
  className?: string;
  tagName?: 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'span';
  onSave?: (val: string) => void;
  isEditable?: boolean;
  placeholder?: string;
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(value);
  const Tag = tagName as any;

  useEffect(() => {
    setText(value);
  }, [value]);

  // Handle focus for editing
  const handleFocus = () => {
    if (isEditable) setIsEditing(true);
  };

  // Handle blur to save
  const handleBlur = (e: any) => {
    setIsEditing(false);
    const newText = e.target.innerText;
    if (newText !== value && onSave) {
      onSave(newText);
    }
  };

  // 1. View Mode (Presenting or Draft but not focused) -> Render Math
  if (!isEditable || !isEditing) {
    return (
      <Tag 
        className={`${className} ${isEditable ? 'hover:bg-blue-50/50 cursor-text min-h-[1.5em] rounded px-1 -mx-1 border border-transparent hover:border-blue-200 transition-all' : ''}`}
        onClick={handleFocus}
        title={isEditable ? "Nhấn để chỉnh sửa nội dung" : ""}
      >
        {text ? renderMathContent(text) : <span className="text-gray-400 opacity-60 italic">{placeholder}</span>}
      </Tag>
    );
  }

  // 2. Edit Mode (User clicked in Draft mode) -> Show Raw Text (LaTeX source)
  return (
    <Tag
      className={`${className} outline-none bg-white ring-2 ring-blue-400 rounded px-1 -mx-1 z-10 relative shadow-lg min-w-[50px]`}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onBlur={handleBlur}
      autoFocus
    >
      {text}
    </Tag>
  );
});

// ============================================================================
// 1. WARM UP SLIDE
// ============================================================================
const WarmUpView: React.FC<SlideProps> = ({ slide, isEditable, onUpdate }) => {
  const handleUpdate = (key: keyof SlideContent, value: any) => {
    if (onUpdate) onUpdate({ ...slide.content, [key]: value });
  };

  return (
    <div className="h-full w-full flex flex-col p-6 md:p-8 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 overflow-hidden relative">
      <div className="flex items-center gap-3 text-orange-600 mb-4 shrink-0">
        <div className="p-2 bg-orange-100 rounded-xl">
            <Lightbulb size={28} strokeWidth={2.5} />
        </div>
        <span className="text-[18px] font-bold tracking-widest uppercase">Hoạt động Khởi động</span>
      </div>
      
      {/* Title: 30px */}
      <EditableText 
        tagName="h2"
        className="text-[30px] font-extrabold text-gray-900 leading-tight mb-6 shrink-0 drop-shadow-sm"
        value={slide.content.title}
        isEditable={isEditable}
        onSave={(v) => handleUpdate('title', v)}
      />

      <div className="flex flex-1 gap-6 min-h-0">
        <div className="w-4/12 h-full rounded-2xl overflow-hidden shadow-xl border-4 border-white relative group bg-gray-200 flex flex-col">
           <div className="flex-1 relative overflow-hidden">
             {slide.content.imageUrl ? (
                <img 
                  src={slide.content.imageUrl} 
                  alt="Warm up" 
                  className="w-full h-full object-cover"
                />
             ) : (
               <div className="w-full h-full flex items-center justify-center text-gray-400">
                 <ImageIcon size={48} />
               </div>
             )}
             
             {isEditable && (
               <button 
                 className="absolute top-2 right-2 p-2 bg-white/80 rounded-full shadow hover:bg-white"
                 onClick={() => {
                   const url = prompt("Nhập URL hình ảnh:", slide.content.imageUrl);
                   if (url !== null) handleUpdate('imageUrl', url);
                 }}
               >
                 <ImageIcon size={20} className="text-gray-700"/>
               </button>
             )}
           </div>

          {(slide.content.imageCaption || isEditable) && (
            <div className="bg-white/90 backdrop-blur-sm p-3 border-t border-gray-100 shrink-0">
              <EditableText 
                 tagName="p"
                 className="text-gray-700 text-[16px] text-center font-semibold italic"
                 value={slide.content.imageCaption || ""}
                 isEditable={isEditable}
                 placeholder="Nhập mô tả ảnh..."
                 onSave={(v) => handleUpdate('imageCaption', v)}
              />
            </div>
          )}
        </div>

        <div className="w-8/12 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
          {/* Body: 22px */}
          <EditableText 
            className="text-[22px] leading-snug text-gray-800 font-medium"
            value={slide.content.body}
            isEditable={isEditable}
            onSave={(v) => handleUpdate('body', v)}
          />

          {(slide.content.question || isEditable) && (
            <div className="bg-white p-6 rounded-2xl shadow-lg border-l-8 border-orange-500 mt-auto">
              <h3 className="text-orange-600 font-bold text-[20px] mb-2 flex items-center gap-2">
                <HelpCircle size={24} /> Câu hỏi thảo luận:
              </h3>
              {/* Question: 22px */}
              <EditableText 
                className="text-[22px] font-bold text-gray-900 leading-snug"
                value={slide.content.question || ""}
                isEditable={isEditable}
                placeholder="Nhập câu hỏi thảo luận..."
                onSave={(v) => handleUpdate('question', v)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. KNOWLEDGE SLIDE
// ============================================================================
const KnowledgeView: React.FC<SlideProps> = ({ slide, isEditable, onUpdate }) => {
  const handleUpdate = (key: keyof SlideContent, value: any) => {
    if (onUpdate) onUpdate({ ...slide.content, [key]: value });
  };

  const updateBullet = (idx: number, newVal: string) => {
    const newBullets = [...(slide.content.bulletPoints || [])];
    newBullets[idx] = newVal;
    handleUpdate('bulletPoints', newBullets);
  };

  const addBullet = () => {
    handleUpdate('bulletPoints', [...(slide.content.bulletPoints || []), "Nội dung mới"]);
  };

  const removeBullet = (idx: number) => {
      const newBullets = [...(slide.content.bulletPoints || [])];
      newBullets.splice(idx, 1);
      handleUpdate('bulletPoints', newBullets);
  };

  return (
    <div className="h-full w-full flex flex-col p-6 md:p-8 bg-white relative overflow-hidden">
       <div className="absolute -top-10 -right-10 w-64 h-64 bg-blue-50 rounded-full opacity-60 blur-2xl"></div>
       <div className="absolute bottom-0 left-0 w-full h-3 bg-gradient-to-r from-blue-600 to-cyan-500"></div>
       
       <div className="flex items-center gap-3 text-blue-700 mb-4 shrink-0 relative z-10">
        <div className="p-2 bg-blue-100 rounded-xl">
            <BookOpen size={28} strokeWidth={2.5} />
        </div>
        <span className="text-[18px] font-bold tracking-widest uppercase">Kiến thức trọng tâm</span>
      </div>

      {/* Title: 30px */}
      <EditableText 
        tagName="h2"
        className="text-[30px] font-black text-slate-800 mb-6 shrink-0 border-b-4 border-blue-100 pb-2 w-fit relative z-10"
        value={slide.content.title}
        isEditable={isEditable}
        onSave={(v) => handleUpdate('title', v)}
      />
        
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0 relative z-10">
        <div className="overflow-y-auto pr-2 custom-scrollbar flex flex-col">
            {/* Body: 22px */}
            <EditableText 
                className="text-[22px] leading-snug text-slate-700 font-medium text-justify mb-4"
                value={slide.content.body}
                isEditable={isEditable}
                onSave={(v) => handleUpdate('body', v)}
            />
            
            {(slide.content.imageUrl || isEditable) && (
                <div className="mt-auto rounded-xl overflow-hidden shadow border border-gray-200 relative group min-h-[150px] max-h-[300px]">
                     {slide.content.imageUrl ? (
                        <img 
                            src={slide.content.imageUrl} 
                            className="w-full h-full object-cover" 
                            alt="Minh họa kiến thức"
                        />
                     ) : isEditable ? (
                        <div className="w-full h-full min-h-[200px] bg-gray-50 flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-300">
                             Chưa có ảnh minh họa
                        </div>
                     ) : null}

                    {isEditable && (
                        <button 
                        className="absolute top-2 right-2 p-2 bg-white/80 rounded-full shadow hover:bg-white"
                        onClick={() => {
                            const url = prompt("Nhập URL hình ảnh:", slide.content.imageUrl || "");
                            if (url !== null) handleUpdate('imageUrl', url);
                        }}
                        >
                        <ImageIcon size={20} className="text-gray-700"/>
                        </button>
                    )}
                </div>
            )}
        </div>
        
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm h-full overflow-y-auto custom-scrollbar flex flex-col">
            <h3 className="text-[20px] font-bold text-blue-800 mb-4 uppercase tracking-wider flex items-center gap-2 shrink-0">
                <span className="w-8 h-1 bg-blue-600 rounded-full"></span>
                Ghi nhớ
            </h3>
            <ul className="space-y-4 flex-1">
              {slide.content.bulletPoints?.map((point, idx) => (
                <li key={idx} className="flex items-start gap-4 group/item">
                  <div className="mt-1 min-w-[28px] h-7 flex items-center justify-center rounded-full bg-blue-600 text-white text-[16px] font-bold shadow">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                      {/* Bullet: 22px */}
                      <EditableText 
                        className="text-[22px] text-slate-700 font-medium leading-snug"
                        value={point}
                        isEditable={isEditable}
                        onSave={(v) => updateBullet(idx, v)}
                    />
                  </div>
                  {isEditable && (
                      <button onClick={() => removeBullet(idx)} className="opacity-0 group-hover/item:opacity-100 text-red-400 hover:text-red-600 transition-opacity">
                          <Trash2 size={20} />
                      </button>
                  )}
                </li>
              ))}
            </ul>
             {isEditable && (
                <button 
                    onClick={addBullet}
                    className="mt-4 flex items-center gap-2 text-blue-600 font-semibold hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors text-sm shrink-0 w-fit"
                >
                    <Plus size={18}/> Thêm ý
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. PRACTICE SLIDE
// ============================================================================
const PracticeView: React.FC<SlideProps> = ({ slide, isEditable, onUpdate }) => {
  const [showAnswer, setShowAnswer] = useState(false);
  
  const handleUpdate = (key: keyof SlideContent, value: any) => {
    if (onUpdate) onUpdate({ ...slide.content, [key]: value });
  };

  return (
    <div className="h-full w-full flex flex-col p-6 md:p-8 bg-gradient-to-br from-green-50 to-emerald-100 relative">
      <div className="flex items-center gap-3 text-emerald-800 mb-4 shrink-0">
        <div className="p-2 bg-white rounded-xl shadow-sm">
            <Target size={28} strokeWidth={2.5} />
        </div>
        <span className="text-[18px] font-bold tracking-widest uppercase">Thực hành & Vận dụng</span>
      </div>

      <div className="flex-1 flex flex-col w-full max-w-[1500px] mx-auto min-h-0">
        {/* Title: 30px */}
        <EditableText 
            tagName="h2"
            className="text-[30px] font-bold text-center text-emerald-900 mb-6 shrink-0 drop-shadow-sm"
            value={slide.content.title}
            isEditable={isEditable}
            onSave={(v) => handleUpdate('title', v)}
        />

        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0">
          <div className="bg-white p-8 rounded-[1.5rem] shadow-xl flex flex-col border-t-[8px] border-emerald-500 overflow-y-auto custom-scrollbar">
            <div className="mb-4 shrink-0">
              <span className="bg-emerald-100 text-emerald-800 text-[14px] font-bold px-4 py-1.5 rounded-full inline-block">
                TÌNH HUỐNG / CÂU HỎI
              </span>
            </div>
            <div className="flex-grow flex items-center">
                 {/* Question: 22px */}
                 <EditableText 
                    className="text-[22px] text-gray-800 font-semibold leading-normal w-full"
                    value={slide.content.question || slide.content.body}
                    isEditable={isEditable}
                    onSave={(v) => {
                        if(slide.content.question !== undefined) handleUpdate('question', v);
                        else handleUpdate('body', v);
                    }}
                />
            </div>
            
             <div className="mt-6 pt-4 border-t border-gray-100 shrink-0">
               <button 
                onClick={() => setShowAnswer(!showAnswer)}
                className="w-full py-3 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[20px] font-bold transition-all shadow-lg hover:shadow-emerald-300/50 flex items-center justify-center gap-2 active:scale-95"
               >
                 {showAnswer ? 'Ẩn đáp án' : '👉 Xem đáp án'}
               </button>
             </div>
          </div>

          <div className={`transition-all duration-500 ease-out transform ${showAnswer || isEditable ? 'opacity-100 translate-x-0' : 'opacity-30 translate-x-4 grayscale blur-[2px]'}`}>
             <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white p-8 rounded-[1.5rem] shadow-xl h-full flex flex-col justify-center relative overflow-hidden border-4 border-emerald-700/50">
                <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                    <Quote size={80} />
                </div>

                <h3 className="text-[24px] font-bold text-emerald-300 mb-4 flex items-center gap-3 relative z-10 shrink-0">
                  <CheckCircle size={28} /> Gợi ý trả lời
                </h3>
                <div className="relative z-10 overflow-y-auto max-h-full custom-scrollbar flex items-center flex-1">
                     {/* Answer: 22px */}
                     <EditableText 
                        className="text-[22px] leading-relaxed text-emerald-50 font-medium w-full"
                        value={slide.content.answer || "Chưa có đáp án"}
                        isEditable={isEditable}
                        placeholder="Nhập đáp án gợi ý..."
                        onSave={(v) => handleUpdate('answer', v)}
                    />
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. APPLICATION / SUMMARY SLIDE
// ============================================================================
const ApplicationView: React.FC<SlideProps> = ({ slide, isEditable, onUpdate }) => {
  const handleUpdate = (key: keyof SlideContent, value: any) => {
    if (onUpdate) onUpdate({ ...slide.content, [key]: value });
  };

  const updateBullet = (idx: number, newVal: string) => {
    const newBullets = [...(slide.content.bulletPoints || [])];
    newBullets[idx] = newVal;
    handleUpdate('bulletPoints', newBullets);
  };

  const addBullet = () => {
    handleUpdate('bulletPoints', [...(slide.content.bulletPoints || []), "Nội dung mới"]);
  };
  
  const removeBullet = (idx: number) => {
      const newBullets = [...(slide.content.bulletPoints || [])];
      newBullets.splice(idx, 1);
      handleUpdate('bulletPoints', newBullets);
  };

  const updateKeyword = (idx: number, newVal: string) => {
    const newKws = [...(slide.content.keywords || [])];
    newKws[idx] = newVal;
    handleUpdate('keywords', newKws);
  };
  
  const addKeyword = () => handleUpdate('keywords', [...(slide.content.keywords || []), "Tag"]);
  const removeKeyword = (idx: number) => {
       const newKws = [...(slide.content.keywords || [])];
       newKws.splice(idx, 1);
       handleUpdate('keywords', newKws);
  }


  return (
    <div className="h-full w-full flex flex-col p-6 md:p-10 bg-slate-900 text-white relative overflow-hidden">
       <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

       <div className="w-full max-w-[1600px] mx-auto flex flex-col h-full">
         <div className="flex items-center gap-4 mb-6 shrink-0 text-indigo-400">
           <ArrowRight size={28} strokeWidth={3} />
           <span className="text-[20px] font-bold tracking-[0.2em] uppercase">Tổng kết & Ứng dụng</span>
         </div>

         {/* Title: 30px */}
         <EditableText 
            tagName="h2"
            className="text-[30px] font-black mb-8 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 shrink-0"
            value={slide.content.title}
            isEditable={isEditable}
            onSave={(v) => handleUpdate('title', v)}
        />

         <div className="flex flex-col lg:flex-row gap-10 flex-1 min-h-0">
           <div className="lg:w-3/5 overflow-y-auto pr-4 custom-scrollbar flex flex-col">
             <div className="mb-8 border-l-4 border-indigo-500 pl-6 flex-1">
                 {/* Body: 22px */}
                 <EditableText 
                    className="text-[22px] text-slate-200 font-light leading-snug"
                    value={slide.content.body}
                    isEditable={isEditable}
                    onSave={(v) => handleUpdate('body', v)}
                />
             </div>
             
             <div className="flex flex-wrap gap-3 items-center shrink-0 mt-auto pt-4">
                {slide.content.keywords?.map((kw, i) => (
                    <div key={i} className="relative group">
                        {/* Keyword: 20px (slightly smaller to fit tags) */}
                        <span className="px-5 py-2 bg-slate-800 border border-slate-700 rounded-full text-[20px] font-medium text-indigo-300 shadow hover:bg-slate-700 transition-colors block">
                            #{isEditable ? (
                                <span 
                                    contentEditable 
                                    suppressContentEditableWarning
                                    onBlur={(e) => updateKeyword(i, e.target.innerText)}
                                >{kw}</span>
                            ) : kw}
                        </span>
                        {isEditable && (
                            <button onClick={() => removeKeyword(i)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <X size={12}/>
                            </button>
                        )}
                    </div>
                ))}
                 {isEditable && (
                    <button onClick={addKeyword} className="p-2 bg-slate-800 rounded-full text-indigo-400 hover:text-white hover:bg-indigo-600 transition-colors">
                        <Plus size={20} />
                    </button>
                 )}
             </div>
           </div>

           <div className="lg:w-2/5 bg-slate-800/50 p-6 rounded-[1.5rem] border border-slate-700/50 flex flex-col overflow-hidden backdrop-blur-sm">
             <h3 className="text-[22px] font-bold text-white mb-6 border-b border-slate-600 pb-3 shrink-0">
                 🔍 Cần ghi nhớ
             </h3>
             <ul className="space-y-6 overflow-y-auto pr-2 custom-scrollbar flex-1">
                {slide.content.bulletPoints?.map((pt, i) => (
                  <li key={i} className="flex gap-4 items-start text-slate-300 group">
                    <span className="text-green-400 mt-1 shrink-0">
                        <CheckCircle size={24} fill="currentColor" className="text-slate-900" />
                    </span>
                    <div className="flex-1">
                         {/* Bullet: 22px */}
                         <EditableText 
                            className="text-[22px] leading-snug"
                            value={pt}
                            isEditable={isEditable}
                            onSave={(v) => updateBullet(i, v)}
                        />
                    </div>
                     {isEditable && (
                      <button onClick={() => removeBullet(i)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-opacity">
                          <Trash2 size={20} />
                      </button>
                  )}
                  </li>
                ))}
             </ul>
              {isEditable && (
                <button 
                    onClick={addBullet}
                    className="mt-4 flex items-center gap-2 text-indigo-400 font-semibold hover:bg-slate-700 px-3 py-2 rounded-lg transition-colors w-fit shrink-0"
                >
                    <Plus size={20}/> Thêm điểm
                </button>
            )}
           </div>
         </div>
       </div>
    </div>
  );
};

// Helper for X icon in keyword removal
const X = ({size}:{size:number}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 18 18"/></svg>
)

export const SlideRenderer: React.FC<SlideProps> = (props) => {
  switch (props.slide.type) {
    case SlideType.WARM_UP:
      return <WarmUpView {...props} />;
    case SlideType.KNOWLEDGE:
      return <KnowledgeView {...props} />;
    case SlideType.PRACTICE:
      return <PracticeView {...props} />;
    case SlideType.APPLICATION:
      return <ApplicationView {...props} />;
    default:
      return <div className="p-10 text-3xl">Unknown Slide Type</div>;
  }
};