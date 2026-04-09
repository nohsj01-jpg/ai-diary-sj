"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "");

export async function analyzeDiary(content: string) {
  if (!content) return { error: "내용이 없습니다." };

  try {
    // 사용자가 요청한 모델 명칭 사용
    const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });

    const prompt = `
      사용자의 일기를 분석하고 감정을 분류해주세요.
      결과는 반드시 아래의 JSON 형식으로만 응답해주세요.
      
      {
        "title": "일기의 소제목 (최대 10자)",
        "sentimentIndex": 0~4 사이의 숫자 (0:행복, 1:슬픔, 2:분노, 3:놀람, 4:평온),
        "analysis": "일기에 대한 따뜻하고 공감가는 분석 내용 (한국어, 2~3문장)"
      }

      일기 내용:
      "${content}"
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // JSON 추출 (정규식 대신 단순 파싱 시도)
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}');
    
    if (jsonStart === -1 || jsonEnd === -1) throw new Error("분석 결과를 파싱할 수 없습니다.");
    
    const jsonStr = text.substring(jsonStart, jsonEnd + 1);
    const analysis = JSON.parse(jsonStr);
    return analysis;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { error: "분석 중 오류가 발생했습니다. 다시 시도해 주세요." };
  }
}
