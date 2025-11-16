import { GoogleGenAI, Type } from "@google/genai";
import type { QuizQuestion } from '../types';

const getGeminiApiKey = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable not set.");
  }
  return apiKey;
};

const questionSchema = {
  type: Type.OBJECT,
  properties: {
    question: {
      type: Type.STRING,
      description: "Nội dung câu hỏi trắc nghiệm."
    },
    codeSnippet: {
      type: Type.STRING,
      description: "Một đoạn mã JavaScript tùy chọn liên quan đến câu hỏi. Có thể là chuỗi rỗng nếu không áp dụng.",
      nullable: true,
    },
    options: {
      type: Type.ARRAY,
      description: "Một mảng chứa chính xác 4 phương án trả lời dạng chuỗi cho câu hỏi trắc nghiệm.",
      items: {
        type: Type.STRING,
      },
      minItems: 4,
      maxItems: 4,
    },
    correctAnswerIndex: {
      type: Type.INTEGER,
      description: "Chỉ số (bắt đầu từ 0) của câu trả lời đúng trong mảng 'options'."
    },
    explanation: {
      type: Type.STRING,
      description: "Giải thích rõ ràng và súc tích tại sao câu trả lời được chọn là đúng."
    }
  },
  required: ["question", "options", "correctAnswerIndex", "explanation"],
};

const questionsSchema = {
    type: Type.ARRAY,
    items: questionSchema,
    minItems: 10,
    maxItems: 10,
};


export async function generateQuizQuestions(): Promise<QuizQuestion[]> {
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Tạo một mảng JSON chứa chính xác 10 câu hỏi trắc nghiệm JavaScript độc đáo và thử thách bằng tiếng Việt để cải thiện kỹ năng lập trình. Mỗi câu hỏi nên bao gồm nhiều chủ đề từ cơ bản đến nâng cao, như: scope, closures, promises, async/await, các tính năng ES6+, cấu trúc dữ liệu và thuật toán. Đảm bảo rằng cả câu hỏi, các lựa chọn và phần giải thích đều hoàn toàn bằng tiếng Việt. QUAN TRỌNG: Nếu có đoạn mã trong câu hỏi (`codeSnippet`) hoặc trong các phương án trả lời (`options`), hãy đảm bảo chúng được định dạng cẩn thận với các ký tự xuống dòng và thụt đầu dòng thích hợp để dễ đọc, giống như trong một trình soạn thảo mã chuyên nghiệp. Không sử dụng markdown cho mã.",
      config: {
        responseMimeType: "application/json",
        responseSchema: questionsSchema,
        temperature: 1.2,
      },
    });

    const jsonText = response.text.trim();
    const questionsData = JSON.parse(jsonText);

    // Basic validation
    if (!Array.isArray(questionsData) || questionsData.length !== 10) {
        throw new Error("API không trả về một mảng chứa 10 câu hỏi.");
    }
    
    // Deeper validation can be added here if needed
    
    return questionsData as QuizQuestion[];
  } catch (error) {
    console.error("Lỗi khi tạo bộ câu hỏi trắc nghiệm:", error);
    throw new Error("Không thể tải bộ câu hỏi mới từ Gemini API.");
  }
}