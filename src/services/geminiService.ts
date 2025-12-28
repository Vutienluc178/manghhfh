import { GoogleGenAI, Type } from "@google/genai";
import { Slide, SlideType } from "../types";

// Initialize the GoogleGenAI client with the API key from process.env.API_KEY.
// This follows the strict guideline to use process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLessonPlan = async (topic: string): Promise<Slide[]> => {
  const modelId = "gemini-3-flash-preview";
  
  const systemInstruction = `
    Bạn là một chuyên gia thiết kế bài giảng giáo dục, đặc biệt giỏi về Toán học và Khoa học tự nhiên.
    Nhiệm vụ: Tạo 4-5 slide cho chủ đề được yêu cầu.
    
    YÊU CẦU QUAN TRỌNG VỀ ĐỊNH DẠNG (TOÁN HỌC):
    - Nếu nội dung có công thức Toán, HÃY SỬ DỤNG ĐỊNH DẠNG LaTeX đặt trong dấu $.
    - Ví dụ: "Diện tích hình tròn là $S = \pi r^2$" hoặc "Phương trình $x^2 + 2x + 1 = 0$".
    - Không dùng dấu ngoặc đơn \( \) cho inline math, hãy dùng dấu $.
    
    Yêu cầu nội dung:
    - Ngắn gọn, súc tích (dưới 100 từ mỗi phần body).
    - KHÔNG lặp lại nội dung.
    - Đảm bảo JSON hợp lệ.
    
    Cấu trúc bài giảng:
    1. WARM_UP: Khởi động (Ưu tiên hình ảnh thực tế liên quan đến toán học nếu là chủ đề toán)
    2. KNOWLEDGE: Kiến thức trọng tâm (Định lý, công thức)
    3. PRACTICE: Bài tập thực hành (Ví dụ tính toán cụ thể)
    4. APPLICATION: Vận dụng (Ứng dụng thực tế)
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `Chủ đề: "${topic}"`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: {
                type: Type.STRING,
                enum: [
                  SlideType.WARM_UP,
                  SlideType.KNOWLEDGE,
                  SlideType.PRACTICE,
                  SlideType.APPLICATION
                ]
              },
              content: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  body: { type: Type.STRING },
                  bulletPoints: { 
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  imageCaption: { type: Type.STRING, description: "Mô tả ngắn cho ảnh" },
                  question: { type: Type.STRING, description: "Câu hỏi (nếu có)" },
                  answer: { type: Type.STRING, description: "Đáp án (nếu có)" },
                  keywords: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["title", "body"]
              }
            },
            required: ["type", "content"]
          }
        }
      }
    });

    let jsonText = response.text || "[]";
    
    // Clean up markdown code blocks if present (e.g., ```json ... ```)
    jsonText = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();

    let rawSlides;
    try {
      rawSlides = JSON.parse(jsonText);
    } catch (e) {
      console.error("JSON Parse Error. Raw text:", jsonText);
      throw new Error("Dữ liệu trả về không hợp lệ.");
    }
    
    if (!Array.isArray(rawSlides)) {
       // Handle case where model returns a single object instead of array
       if (typeof rawSlides === 'object' && rawSlides !== null) {
          rawSlides = [rawSlides];
       } else {
          rawSlides = [];
       }
    }

    // Transform and add IDs
    const slides: Slide[] = rawSlides.map((s: any, index: number) => ({
      id: `slide-${Date.now()}-${index}`,
      type: s.type as SlideType,
      content: {
        ...s.content,
        // Add a placeholder image URL based on keywords or random if not provided
        imageUrl: `https://picsum.photos/seed/${index + topic.length + Date.now()}/800/600`
      }
    }));

    if (slides.length === 0) {
        throw new Error("Không có nội dung slide được tạo.");
    }

    return slides;

  } catch (error) {
    console.error("Error generating lesson:", error);
    // Return a structured error slide instead of throwing, so the UI doesn't break
    return [{
        id: 'error-slide',
        type: SlideType.KNOWLEDGE,
        content: {
            title: "Đã xảy ra lỗi",
            body: "Xin lỗi, hệ thống gặp sự cố khi tạo bài giảng. Vui lòng thử lại với một chủ đề khác hoặc ngắn gọn hơn.",
            bulletPoints: ["Kiểm tra kết nối mạng", "Thử lại chủ đề khác", "Kiểm tra API Key"],
            imageUrl: "https://picsum.photos/seed/error/800/600"
        }
    }];
  }
};