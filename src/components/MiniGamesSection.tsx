import React, { useState, useRef } from 'react';
import { Swords, Shield, Flame, Palette, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PartnerProfile } from '../types';

interface MiniGamesSectionProps {
  activePartner: PartnerProfile;
  otherPartner: PartnerProfile;
  coupleCoins: number;
  onUpdateCoins: (delta: number) => void;
}

export const MiniGamesSection: React.FC<MiniGamesSectionProps> = ({
  activePartner,
  otherPartner,
  coupleCoins,
  onUpdateCoins
}) => {
  const [activeGame, setActiveGame] = useState<'drawAndGuess' | 'lol'>('drawAndGuess');

  // --- Game 1: 你画我猜 (Draw & Guess Canvas) ---
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#1c1917');
  const [brushSize, setBrushSize] = useState(4);
  const [drawRole, setDrawRole] = useState<'drawer' | 'guesser'>('drawer');
  const [drawSecretWord, setDrawSecretWord] = useState('心形云朵');
  const [drawGuessInput, setDrawGuessInput] = useState('');
  const [drawGuessResult, setDrawGuessResult] = useState<'correct' | 'wrong' | null>(null);

  // Canvas drawing handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleVerifyDrawGuess = () => {
    if (!drawGuessInput.trim()) return;
    if (drawGuessInput.trim() === drawSecretWord) {
      setDrawGuessResult('correct');
      onUpdateCoins(50);
    } else {
      setDrawGuessResult('wrong');
    }
  };

  // --- Game 2: LOL Team Up ---
  const [lolMode, setLolMode] = useState<'峡谷双排' | '极地大乱斗' | '匹配模式'>('峡谷双排');
  const [myRole, setMyRole] = useState('中单');
  const [partnerRole, setPartnerRole] = useState('辅助');
  const [signalSent, setSignalSent] = useState(false);

  const handleTriggerLOLSignal = () => {
    setSignalSent(true);
    setTimeout(() => setSignalSent(false), 4000);
  };

  return (
    <div className="p-4 space-y-4 bg-stone-50 min-h-full">
      {/* Game Mode Selector Tabs */}
      <div className="bg-white rounded-[1.75rem] p-1.5 shadow-md shadow-stone-200/40 border border-stone-200/80 flex gap-1">
        <button
          onClick={() => setActiveGame('drawAndGuess')}
          className={`flex-1 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
            activeGame === 'drawAndGuess'
              ? 'bg-stone-800 text-stone-100 shadow-xs'
              : 'text-stone-500 hover:bg-stone-100'
          }`}
        >
          <Palette className="w-3.5 h-3.5 text-rose-400" />
          <span>你画我猜</span>
        </button>

        <button
          onClick={() => setActiveGame('lol')}
          className={`flex-1 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
            activeGame === 'lol'
              ? 'bg-stone-800 text-stone-100 shadow-xs'
              : 'text-stone-500 hover:bg-stone-100'
          }`}
        >
          <Swords className="w-3.5 h-3.5 text-emerald-400" />
          <span>英雄联盟</span>
        </button>
      </div>

      {/* Game 1: 你画我猜 (Interactive Canvas Drawing) */}
      {activeGame === 'drawAndGuess' && (
        <div className="bg-white rounded-[2rem] p-5 border border-stone-200/80 shadow-xl shadow-stone-200/40 space-y-4">
          <div className="flex items-center justify-between text-xs border-b border-stone-100 pb-2">
            <span className="font-bold text-stone-800 flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-rose-500" />
              <span>你画我猜 • 实时共享画板</span>
            </span>

            <div className="flex bg-stone-100 p-0.5 rounded-xl text-[11px] font-bold">
              <button
                onClick={() => setDrawRole('drawer')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  drawRole === 'drawer' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-400'
                }`}
              >
                我画
              </button>
              <button
                onClick={() => setDrawRole('guesser')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  drawRole === 'guesser' ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-400'
                }`}
              >
                我猜
              </button>
            </div>
          </div>

          {/* Drawer Settings */}
          {drawRole === 'drawer' && (
            <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-3 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-700">题目词:</span>
                <input
                  type="text"
                  value={drawSecretWord}
                  onChange={(e) => setDrawSecretWord(e.target.value)}
                  className="bg-white border border-rose-200 px-2.5 py-1 rounded-lg text-xs font-bold text-stone-800 w-32 focus:outline-none"
                  placeholder="设置作画题目"
                />
              </div>
              <span className="text-[10px] text-rose-800/80 font-medium">让 {otherPartner.name} 在画板猜</span>
            </div>
          )}

          {/* Canvas Board */}
          <div className="relative bg-stone-100 rounded-2xl overflow-hidden border border-stone-200 touch-none">
            <canvas
              ref={canvasRef}
              width={340}
              height={260}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full h-[240px] bg-white cursor-crosshair block"
            />

            {/* Drawing Tools Palette */}
            {drawRole === 'drawer' && (
              <div className="absolute bottom-2 left-2 right-2 bg-stone-900/90 backdrop-blur-xs text-stone-100 px-3 py-1.5 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  {['#1c1917', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#ec4899'].map((c) => (
                    <button
                      key={c}
                      onClick={() => setBrushColor(c)}
                      style={{ backgroundColor: c }}
                      className={`w-5 h-5 rounded-full border border-white/40 transition-transform ${
                        brushColor === c ? 'scale-125 ring-2 ring-white' : ''
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2 border-l border-stone-700 pl-2">
                  <button
                    onClick={clearCanvas}
                    className="p-1 hover:bg-stone-800 rounded-lg text-stone-300"
                    title="清空画板"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Guesser Mode Controls */}
          {drawRole === 'guesser' && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={drawGuessInput}
                  onChange={(e) => setDrawGuessInput(e.target.value)}
                  placeholder={`根据画板猜答案...`}
                  className="flex-1 bg-stone-50 border border-stone-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none"
                  onKeyDown={(e) => e.key === 'Enter' && handleVerifyDrawGuess()}
                />
                <button
                  onClick={handleVerifyDrawGuess}
                  className="bg-stone-800 text-stone-100 text-xs px-4 py-2.5 rounded-xl font-bold shadow-xs active:scale-95 transition-all"
                >
                  抢答
                </button>
              </div>

              {drawGuessResult === 'correct' && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold text-center">
                  🎉 太有默契啦！猜对画作【{drawSecretWord}】！奖励 50 币
                </div>
              )}

              {drawGuessResult === 'wrong' && (
                <div className="p-2 bg-stone-100 text-stone-600 rounded-xl text-xs text-center">
                  🤔 还没猜对，再仔细看画作里的图案线索吧~
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Game 2: 英雄联盟一键开黑 */}
      {activeGame === 'lol' && (
        <div className="bg-stone-900 text-stone-100 rounded-[2rem] p-5 border border-stone-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-400" />
              <span className="font-bold text-sm tracking-wide text-amber-200">英雄联盟情侣峡谷组队</span>
            </div>
            <span className="text-[10px] bg-stone-800 text-stone-300 border border-stone-700 px-2.5 py-0.5 rounded-full font-mono">
              LOL READY
            </span>
          </div>

          <AnimatePresence>
            {signalSent && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-3 bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs rounded-xl font-bold text-center flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4 text-amber-400 animate-bounce" />
                <span>已向 {otherPartner.name} 发起英雄联盟组队邀请！峡谷见！</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2 text-xs">
            <div className="text-stone-400 font-medium">选择今晚模式:</div>
            <div className="grid grid-cols-3 gap-2">
              {(['峡谷双排', '极地大乱斗', '匹配模式'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setLolMode(m)}
                  className={`py-2 rounded-xl font-bold transition-all ${
                    lolMode === m
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                      : 'bg-stone-800 text-stone-400 border border-stone-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div className="bg-stone-950 p-3 rounded-xl border border-stone-800 space-y-1">
              <div className="text-stone-400 text-[10px] font-medium">我选位置:</div>
              <div className="font-bold text-amber-300 text-sm">{activePartner.name.split(' ')[0]} ({myRole})</div>
            </div>

            <div className="bg-stone-950 p-3 rounded-xl border border-stone-800 space-y-1">
              <div className="text-stone-400 text-[10px] font-medium">对方位置:</div>
              <div className="font-bold text-emerald-300 text-sm">{otherPartner.name.split(' ')[0]} ({partnerRole})</div>
            </div>
          </div>

          <button
            onClick={handleTriggerLOLSignal}
            className="w-full py-3.5 bg-gradient-to-r from-amber-600 via-stone-700 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-100 font-bold text-xs rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all active:scale-98 border border-amber-500/30"
          >
            <Swords className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>一键开黑呼叫 • 启动英雄联盟组队</span>
          </button>
        </div>
      )}
    </div>
  );
};
