import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { VocabWord, PartnerProfile } from '../types';

interface DeskBuddyStudyProps {
  activePartner: PartnerProfile;
  otherPartner: PartnerProfile;
  vocabList: VocabWord[];
}

export const DeskBuddyStudy: React.FC<DeskBuddyStudyProps> = ({
  activePartner,
  otherPartner,
  vocabList
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [nudgeMessage, setNudgeMessage] = useState<string | null>(null);

  // Synchronized Pomodoro study timer
  const [timerSeconds, setTimerSeconds] = useState(1500); // 25 min
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    let interval: any;
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timerSeconds]);

  const currentWord = vocabList[currentIdx] || vocabList[0];

  const handleNextWord = (mastered: boolean) => {
    if (mastered && !masteredIds.includes(currentWord.id)) {
      setMasteredIds([...masteredIds, currentWord.id]);
    }
    setIsFlipped(false);
    setCurrentIdx((prev) => (prev + 1) % vocabList.length);
  };

  const handleDeskNudge = (action: string) => {
    setNudgeMessage(action);
    confetti({
      particleCount: 20,
      spread: 40,
      origin: { y: 0.6 },
      colors: ['#fbbf24', '#78716c']
    });
    setTimeout(() => setNudgeMessage(null), 2500);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-4 space-y-4 bg-stone-50 min-h-full text-stone-800">
      {/* Title & Desk Buddy Mode Header */}
      <div className="bg-gradient-to-r from-stone-800 via-neutral-800 to-stone-900 rounded-[2rem] p-5 text-stone-100 shadow-xl shadow-stone-900/10 border border-stone-700/50 relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-200" />
            <span className="text-sm font-bold tracking-wide">近在咫尺 • 同桌专注空间</span>
          </div>
          <span className="text-xs bg-stone-800 border border-stone-700 px-3 py-1 rounded-full text-amber-200 font-semibold">
            安静学习 📖
          </span>
        </div>

        {/* Side-by-Side Visual Desk Companion */}
        <div className="bg-stone-900/70 backdrop-blur-md rounded-2xl p-3 border border-stone-700 mt-2">
          <div className="text-[11px] text-stone-300 text-center mb-2 font-medium">
            🪵 双人沉静书桌 (双方正在专注学习中...)
          </div>

          <div className="grid grid-cols-2 gap-3 relative">
            {/* Desk Seat Left: Active Partner */}
            <div className="bg-stone-950/80 rounded-xl p-2.5 flex flex-col items-center border border-stone-800 relative">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-stone-400 shadow-xs mb-1">
                <img src={activePartner.avatar} alt="Desk Left" className="w-full h-full object-cover" />
              </div>
              <div className="text-xs font-bold text-stone-100">{activePartner.name.split(' ')[0]} (你)</div>
              <div className="text-[10px] text-stone-400 mt-0.5 font-medium">已掌握 {masteredIds.length} 词</div>
            </div>

            {/* Desk Seat Right: Other Partner */}
            <div className="bg-stone-950/80 rounded-xl p-2.5 flex flex-col items-center border border-stone-800 relative">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-stone-400 shadow-xs mb-1">
                <img src={otherPartner.avatar} alt="Desk Right" className="w-full h-full object-cover" />
              </div>
              <div className="text-xs font-bold text-stone-100">{otherPartner.name.split(' ')[0]} (同桌)</div>
              <div className="text-[10px] text-stone-400 mt-0.5 font-medium">打卡连续: 7 天</div>
            </div>
          </div>
        </div>
      </div>

      {/* Synchronized Pomodoro Study Timer */}
      <div className="bg-white rounded-[2rem] p-4 border border-stone-200/80 shadow-xl shadow-stone-200/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          <span className="text-xs font-bold text-stone-800">同频番茄钟:</span>
          <span className="text-sm font-bold text-stone-900 font-mono">{formatTime(timerSeconds)}</span>
        </div>

        <button
          onClick={() => setTimerRunning(!timerRunning)}
          className={`text-xs px-3.5 py-1.5 rounded-full font-bold shadow-xs transition-all ${
            timerRunning ? 'bg-stone-200 text-stone-800' : 'bg-stone-800 text-stone-100 hover:bg-stone-900'
          }`}
        >
          {timerRunning ? '暂停专注' : '开启专注'}
        </button>
      </div>

      {/* Desk Nudge Quick Interactions */}
      <div className="bg-white rounded-[2rem] p-5 border border-stone-200/80 space-y-3 shadow-xl shadow-stone-200/40">
        <div className="text-xs font-bold text-stone-700">敲敲同桌书桌:</div>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            onClick={() => handleDeskNudge(`🖐️ 向 ${otherPartner.name.split(' ')[0]} 静静击掌`)}
            className="bg-stone-50 hover:bg-stone-100 text-stone-800 p-2 rounded-2xl text-[11px] font-bold flex flex-col items-center border border-stone-200"
          >
            <span>🖐️ 击掌</span>
          </button>
          <button
            onClick={() => handleDeskNudge(`✏️ 轻轻敲了敲 ${otherPartner.name.split(' ')[0]} 的桌角`)}
            className="bg-stone-50 hover:bg-stone-100 text-stone-800 p-2 rounded-2xl text-[11px] font-bold flex flex-col items-center border border-stone-200"
          >
            <span>✏️ 敲桌角</span>
          </button>
          <button
            onClick={() => handleDeskNudge(`☕ 给 ${otherPartner.name.split(' ')[0]} 倒了一杯热清茶`)}
            className="bg-stone-50 hover:bg-stone-100 text-stone-800 p-2 rounded-2xl text-[11px] font-bold flex flex-col items-center border border-stone-200"
          >
            <span>☕ 递热茶</span>
          </button>
          <button
            onClick={() => handleDeskNudge(`📖 递给 ${otherPartner.name.split(' ')[0]} 一张学习便签`)}
            className="bg-stone-50 hover:bg-stone-100 text-stone-800 p-2 rounded-2xl text-[11px] font-bold flex flex-col items-center border border-stone-200"
          >
            <span>📖 递便签</span>
          </button>
        </div>

        {/* Floating Nudge Toast */}
        <AnimatePresence>
          {nudgeMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-stone-800 text-stone-100 text-xs px-3 py-2 rounded-xl text-center font-bold shadow-md border border-stone-700"
            >
              {nudgeMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Vocabulary Flashcard Box */}
      <div className="bg-white rounded-[2rem] p-5 border border-stone-200/80 shadow-xl shadow-stone-200/40 space-y-4 relative">
        <div className="flex items-center justify-between text-xs text-stone-400">
          <span className="bg-stone-100 text-stone-700 font-bold px-2.5 py-0.5 rounded-full text-[10px] border border-stone-200">
            {currentWord.category.toUpperCase()} 优雅背单词
          </span>
          <span className="font-medium">第 {currentIdx + 1} / {vocabList.length} 词</span>
        </div>

        {/* Word Flashcard */}
        <div
          onClick={() => setIsFlipped(!isFlipped)}
          className="bg-stone-50 rounded-2xl p-6 border border-stone-200 text-center cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99] min-h-[160px] flex flex-col items-center justify-center space-y-2 relative"
        >
          <div className="text-2xl font-black text-stone-900 tracking-wide font-serif">{currentWord.word}</div>
          <div className="text-xs text-amber-700 font-mono">{currentWord.phonetic}</div>

          {!isFlipped ? (
            <p className="text-xs text-stone-400 pt-2 font-medium">💡 点击翻面查看释义与情侣例句</p>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-2 pt-2 border-t border-stone-200 w-full"
            >
              <div className="text-sm font-bold text-stone-800">{currentWord.translation}</div>
              <div className="text-xs text-stone-600 italic">"{currentWord.example}"</div>
              <div className="text-[11px] text-stone-500">{currentWord.exampleTrans}</div>
            </motion.div>
          )}
        </div>

        {/* Bottom Word Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => handleNextWord(false)}
            className="flex-1 py-2.5 rounded-2xl text-xs font-bold border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 transition-all"
          >
            再复习一遍 🔄
          </button>
          <button
            onClick={() => handleNextWord(true)}
            className="flex-1 py-2.5 rounded-2xl text-xs font-bold bg-stone-800 hover:bg-stone-900 text-stone-100 shadow-xs transition-all flex items-center justify-center gap-1 active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>记住了，下一词</span>
          </button>
        </div>
      </div>
    </div>
  );
};
