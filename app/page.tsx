"use client";

import { useState } from "react";
import { analyzeDiary } from "./actions";

export default function Home() {
  const [diaryContent, setDiaryContent] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedSentiment, setSelectedSentiment] = useState<number | null>(null);
  const [analysisResult, setAnalysisResult] = useState("");
  const [diaryTitle, setDiaryTitle] = useState("");

  const sentiments = [
    { emoji: "😊", label: "행복" },
    { emoji: "😢", label: "슬픔" },
    { emoji: "😠", label: "분노" },
    { emoji: "😮", label: "놀람" },
    { emoji: "😴", label: "평온" },
  ];

  const handleAnalyze = async () => {
    if (!diaryContent.trim()) return;

    setIsAnalyzing(true);
    setSelectedSentiment(null);
    setAnalysisResult("");
    setDiaryTitle("");
    
    try {
      const result = await analyzeDiary(diaryContent);
      
      if (result.error) {
        alert(result.error);
        return;
      }

      setDiaryTitle(result.title);
      setSelectedSentiment(result.sentimentIndex);
      setAnalysisResult(result.analysis);
    } catch (error) {
      console.error("Analysis Failed:", error);
      alert("분석에 실패했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRestart = () => {
    if (confirm("새로 작성하시겠습니까? 작성 중인 내용은 사라집니다.")) {
      setDiaryContent("");
      setDiaryTitle("");
      setSelectedSentiment(null);
      setAnalysisResult("");
    }
  };

  const handleSave = () => {
    alert("오늘의 일기와 분석 결과가 저장되었습니다! (데모)");
    // 저장 로직 (DB 등)은 나중에 구현 가능
  };

  return (
    <div className="min-h-screen bg-[#f8faff] text-[#1e293b] font-sans pb-20">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-5xl font-bold text-[#1e293b] mb-2">4월 9일</h1>
            <div className="text-slate-500 font-medium flex items-center gap-2">
              <span>목요일</span>
              <span className="text-slate-300">•</span>
              <span>오후 12:02</span>
            </div>
          </div>
          <button className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2 text-slate-600 font-semibold hover:bg-slate-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-500"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>
            일기 목록
          </button>
        </header>

        {/* Title Section */}
        <div className="flex justify-end mb-4">
          <h2 className="text-2xl font-bold text-[#1e293b]">오늘의 일기 회고</h2>
        </div>

        {/* Diary Writing Area */}
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 p-8 mb-8 relative border border-white">
          <textarea
            className="w-full h-80 text-xl border-none focus:ring-0 resize-none placeholder:text-slate-300 outline-none"
            placeholder="오늘 하루는 어떠셨나요? 당신의 마음을 들려주세요."
            value={diaryContent}
            onChange={(e) => setDiaryContent(e.target.value)}
            disabled={!!analysisResult}
          />
          
          {!analysisResult && (
            <div className="absolute bottom-8 right-8">
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !diaryContent.trim()}
                className={`
                  flex items-center gap-2 px-8 py-4 rounded-3xl font-bold text-white shadow-lg transition-all
                  ${isAnalyzing 
                    ? 'bg-indigo-400 cursor-not-allowed' 
                    : 'bg-indigo-500 hover:bg-indigo-600 active:scale-95 hover:shadow-indigo-200/50 shadow-indigo-100'}
                  ${!diaryContent.trim() && !isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {isAnalyzing ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
                )}
                {isAnalyzing ? "분석 중..." : "AI 분석하기"}
              </button>
            </div>
          )}
        </div>

        {/* AI Generated Title Area */}
        {diaryTitle && (
          <div className="mb-4 px-2 animate-in fade-in slide-in-from-top-2 duration-500">
            <span className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-1 block">AI가 지어준 오늘의 제목</span>
            <h3 className="text-2xl font-bold text-indigo-900 leading-tight">" {diaryTitle} "</h3>
          </div>
        )}

        {/* Sentiment Emoji Area */}
        <div className="bg-white rounded-[2.5rem] shadow-lg shadow-slate-200/40 p-8 mb-8 border border-white">
          <div className="flex justify-around items-center">
            {sentiments.map((s, idx) => (
              <div
                key={idx}
                className={`
                  w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500
                  ${selectedSentiment === idx 
                    ? 'bg-indigo-50 scale-125 shadow-inner' 
                    : 'bg-slate-50 opacity-40 grayscale-[0.8]'}
                `}
              >
                <div className="flex flex-col items-center">
                  <span className={`text-4xl ${selectedSentiment === idx ? 'animate-bounce' : ''}`}>
                    {s.emoji}
                  </span>
                  {selectedSentiment === idx && (
                    <span className="text-xs font-bold text-indigo-500 mt-1">{s.label}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Analysis Result */}
        {analysisResult && (
          <>
            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-indigo-100/30 p-10 mb-8 border border-indigo-50 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h3 className="text-xl font-bold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                AI 일기 감성 분석 결과
              </h3>
              <p className="text-lg leading-relaxed text-slate-700 whitespace-pre-wrap">
                {analysisResult}
              </p>
            </div>

            {/* Bottom Actions */}
            <div className="flex gap-4 animate-in fade-in zoom-in duration-1000">
              <button
                onClick={handleRestart}
                className="flex-1 bg-white border-2 border-slate-100 py-4 rounded-[2rem] font-bold text-slate-500 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                다시 쓰기
              </button>
              <button
                onClick={handleSave}
                className="flex-[2] bg-indigo-500 py-4 rounded-[2rem] font-bold text-white hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                일기 저장하기
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
