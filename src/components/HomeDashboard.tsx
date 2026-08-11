import React, { useState } from 'react';
import {
  Heart,
  Send,
  Bell,
  Clock,
  Compass,
  Zap,
  Sparkles,
  Calendar,
  Smile,
  Plus,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { PartnerProfile, MissYouLog, ScheduledPush, AnniversaryItem } from '../types';

interface HomeDashboardProps {
  activePartner: PartnerProfile;
  otherPartner: PartnerProfile;
  missYouLogs: MissYouLog[];
  onSendMissYou: (type: MissYouLog['type'], message: string) => void;
  onReplyMissYou: (logId: string, replyText: string) => void;
  scheduledPushes: ScheduledPush[];
  onTogglePush: (id: string) => void;
  onAddPush: (title: string, time: string) => void;
  anniversaries: AnniversaryItem[];
  onUpdateStatus: (newStatus: string) => void;
  onUpdateMood: (emoji: string, label: string, note: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  activePartner,
  otherPartner,
  missYouLogs,
  onSendMissYou,
  onReplyMissYou,
  scheduledPushes,
  onTogglePush,
  onAddPush,
  anniversaries,
  onUpdateStatus,
  onUpdateMood,
  onNavigateTab
}) => {
  const [customMsg, setCustomMsg] = useState('');
  const [statusInput, setStatusInput] = useState(activePartner.status);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showAddPushModal, setShowAddPushModal] = useState(false);
  const [pushTitle, setPushTitle] = useState('');
  const [pushTime, setPushTime] = useState('22:00');
  const [heartPulsing, setHeartPulsing] = useState(false);

  const presets = [
    { label: '🌿 触感脉冲', type: 'heartbeat' as const, msg: '🌿 向你传递了一次平静温和的想念脉冲。' },
    { label: '☕ 提醒喝水', type: 'water' as const, msg: '☕ 别太辛苦，记得喝杯温水休息一下。' },
    { label: '📖 读同一本书', type: 'preset' as const, msg: '📖 翻翻我们共读的书，我和你进度同步中～' },
    { label: '🌙 夜晚问候', type: 'preset' as const, msg: '🌙 夜色微凉，愿你今晚有好梦。' }
  ];

  const activityPresets = [
    '☕ 专注阅读中',
    '💻 正在加班工作中',
    '🎧 听黑胶唱片',
    '📖 共读一本书',
    '🏃 户外跑步健身',
    '🍳 正在做晚餐',
    '☕ 咖啡厅休息中',
    '😴 准备睡觉',
    '✈️ 正在出差途中'
  ];

  const [sentToast, setSentToast] = useState<string | null>(null);
  const [replyLogId, setReplyLogId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState('');

  const showToast = (text: string) => {
    setSentToast(text);
    setTimeout(() => setSentToast(null), 3000);
  };

  const handlePulseHeart = () => {
    setHeartPulsing(true);
    confetti({
      particleCount: 25,
      spread: 50,
      origin: { y: 0.65 },
      colors: ['#fbbf24', '#d4af37', '#78716c']
    });
    const msg = '🌿 触发了一次质感想念震动，远方的风吹向你。';
    onSendMissYou('heartbeat', msg);
    showToast(`已成功向【${otherPartner.name}】发送心跳想念震动！💓`);
    setTimeout(() => setHeartPulsing(false), 1200);
  };

  const handleSendCustom = () => {
    if (!customMsg.trim()) return;
    onSendMissYou('custom', customMsg);
    showToast(`已成功给【${otherPartner.name}】发送关心问候！💌`);
    setCustomMsg('');
  };

  const handleSendPreset = (type: MissYouLog['type'], msg: string) => {
    onSendMissYou(type, msg);
    showToast(`已成功给【${otherPartner.name}】发送问候！✨`);
  };

  const handleSubmitReply = () => {
    if (!replyLogId || !replyInput.trim()) return;
    onReplyMissYou(replyLogId, replyInput);
    showToast(`已成功回复【${otherPartner.name}】！💬`);
    setReplyLogId(null);
    setReplyInput('');
  };

  const handleCreatePush = () => {
    if (!pushTitle.trim()) return;
    onAddPush(pushTitle, pushTime);
    setPushTitle('');
    setShowAddPushModal(false);
  };

  return (
    <div className="p-4 space-y-4 bg-stone-50 min-h-full text-stone-800 relative">
      {/* Sent Toast Floating Notification */}
      <AnimatePresence>
        {sentToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-stone-900 text-stone-100 text-xs px-4 py-2.5 rounded-full shadow-2xl border border-stone-700 font-bold flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>{sentToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dual Location & Status Banner */}
      <div className="bg-gradient-to-br from-stone-800 via-neutral-800 to-stone-900 rounded-[2rem] p-5 text-stone-100 shadow-xl shadow-stone-900/10 relative overflow-hidden border border-stone-700/50">
        {/* Top Header: Distance Banner */}
        <div className="flex items-center justify-between border-b border-stone-700/60 pb-3 mb-3">
          <div className="flex items-center gap-1.5 bg-stone-800/80 border border-stone-700 px-3 py-1 rounded-full text-xs font-medium text-amber-200">
            <Compass className="w-3.5 h-3.5 text-amber-300" />
            <span>相距: <strong className="font-mono">2,098 km</strong></span>
          </div>

          <button
            onClick={() => onNavigateTab('map')}
            className="flex items-center gap-1 text-[11px] text-amber-300 hover:text-amber-200 font-bold bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/30 transition-all"
          >
            <MapPin className="w-3 h-3" />
            <span>进入双人地图</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Dual Partner Display */}
        <div className="grid grid-cols-2 gap-3 relative">
          {/* Active Partner */}
          <div className="bg-stone-900/60 backdrop-blur-md rounded-2xl p-3 border border-stone-700/60 flex flex-col items-center text-center">
            <div className="relative">
              <img
                src={activePartner.avatar}
                alt={activePartner.name}
                className={`w-12 h-12 rounded-full border-2 object-cover shadow-sm transition-all duration-300 ${
                  heartPulsing ? 'border-amber-400 scale-105 ring-4 ring-amber-400/30' : 'border-stone-400'
                }`}
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-stone-900 rounded-full" />
            </div>
            <div className="font-bold text-sm mt-1.5 text-stone-100 flex items-center gap-1">
              <span>{activePartner.name}</span>
            </div>
            <div className="text-[11px] text-stone-400 flex items-center gap-1 mt-0.5">
              <span>{activePartner.city}</span>
              <span>•</span>
              <span>{activePartner.weather.temp}°C {activePartner.weather.icon}</span>
            </div>
            <button
              onClick={() => setShowStatusModal(true)}
              className="mt-2 text-[11px] bg-stone-800 hover:bg-stone-700 text-amber-200 px-2.5 py-0.5 rounded-full border border-stone-700/80 transition-all cursor-pointer flex items-center gap-1 hover:scale-105 active:scale-95"
              title="点击更改我的实际活动"
            >
              <span>{activePartner.status}</span>
              <span className="text-[9px] text-stone-400">✏️</span>
            </button>
          </div>

          {/* Center Glowing Heart Connector */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            {heartPulsing && (
              <div className="absolute inset-0 rounded-full bg-amber-400/60 animate-ping pointer-events-none scale-150" />
            )}
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={handlePulseHeart}
              title="点击向对方传递心跳感知"
              className={`w-9 h-9 rounded-full shadow-lg flex items-center justify-center border transition-all duration-300 cursor-pointer ${
                heartPulsing
                  ? 'bg-amber-400 text-stone-950 border-amber-300 scale-125 shadow-amber-400/80 shadow-2xl ring-4 ring-amber-300/60'
                  : 'bg-stone-950 text-amber-300 border-amber-400/40 hover:scale-110'
              }`}
            >
              <Heart className={`w-4 h-4 transition-all ${
                heartPulsing ? 'fill-stone-950 text-stone-950 scale-110' : 'fill-amber-300/40 text-amber-300'
              }`} />
            </motion.button>
          </div>

          {/* Other Partner */}
          <div className="bg-stone-900/60 backdrop-blur-md rounded-2xl p-3 border border-stone-700/60 flex flex-col items-center text-center">
            <div className="relative">
              <img
                src={otherPartner.avatar}
                alt={otherPartner.name}
                className={`w-12 h-12 rounded-full border-2 object-cover shadow-sm transition-all duration-300 ${
                  heartPulsing ? 'border-amber-400 scale-105 ring-4 ring-amber-400/30' : 'border-stone-400'
                }`}
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-stone-900 rounded-full" />
            </div>
            <div className="font-bold text-sm mt-1.5 text-stone-100 flex items-center gap-1">
              <span>{otherPartner.name}</span>
            </div>
            <div className="text-[11px] text-stone-400 flex items-center gap-1 mt-0.5">
              <span>{otherPartner.city}</span>
              <span>•</span>
              <span>{otherPartner.weather.temp}°C {otherPartner.weather.icon}</span>
            </div>
            <div className="mt-2 text-[11px] bg-stone-800 text-stone-300 px-2.5 py-0.5 rounded-full border border-stone-700">
              <span>{otherPartner.status}</span>
            </div>
          </div>
        </div>

        {/* Update Status Trigger */}
        <div className="mt-3 text-center">
          <button
            onClick={() => setShowStatusModal(true)}
            className="text-xs text-stone-400 hover:text-stone-200 underline underline-offset-2 font-medium transition-colors cursor-pointer"
          >
            ✏️ 根据实际活动更改我的状态
          </button>
        </div>
      </div>

      {/* Main Interactive "Miss You" Tactile Pulse */}
      <div className="bg-white rounded-[2rem] p-5 shadow-xl shadow-stone-200/40 border border-stone-200/80 flex flex-col items-center text-center relative">
        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-700 bg-stone-100 px-3.5 py-1 rounded-full mb-3 border border-stone-200">
          <Zap className="w-3.5 h-3.5 text-amber-600" />
          <span>近在咫尺 • 即时触感传递</span>
        </div>

        {/* Tactile Pulse Button */}
        <div className="relative my-2">
          {heartPulsing && (
            <div className="absolute inset-0 rounded-full bg-amber-400/30 animate-ping pointer-events-none scale-125" />
          )}
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handlePulseHeart}
            className="w-24 h-24 rounded-full bg-stone-800 text-stone-100 shadow-xl shadow-stone-900/10 flex flex-col items-center justify-center border-4 border-stone-200 relative group cursor-pointer transition-all hover:bg-stone-900"
          >
            <Heart className="w-9 h-9 fill-amber-300/20 text-amber-300 group-hover:scale-105 transition-transform" />
            <span className="text-[10px] font-bold mt-1 tracking-wider text-amber-200">轻触想念</span>
          </motion.button>
        </div>
        <p className="text-[11px] text-stone-400 mt-1 font-medium">无声传递触感震动与问候</p>

        {/* Quick Miss You Preset Chips */}
        <div className="w-full mt-4 space-y-2">
          <div className="text-left text-xs font-bold text-stone-700">
            快捷问候:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendPreset(p.type, p.msg)}
                className="text-xs bg-stone-50 hover:bg-stone-100 text-stone-700 px-3 py-1.5 rounded-xl border border-stone-200 font-medium transition-all active:scale-95 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom Message Input */}
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              value={customMsg}
              onChange={(e) => setCustomMsg(e.target.value)}
              placeholder={`给 ${otherPartner.name} 发送默默关心...`}
              className="flex-1 text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 focus:outline-none focus:border-stone-400"
              onKeyDown={(e) => e.key === 'Enter' && handleSendCustom()}
            />
            <button
              onClick={handleSendCustom}
              className="bg-stone-800 hover:bg-stone-900 text-stone-100 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>发送</span>
            </button>
          </div>
        </div>
      </div>

      {/* Care & Greeting Interactive History Feed */}
      <div className="bg-white rounded-[2rem] p-5 shadow-xl shadow-stone-200/40 border border-stone-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-bold text-stone-800">
              与【{otherPartner.name}】的关心问候记录
            </span>
          </div>
          <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full border border-stone-200 font-mono">
            {missYouLogs.length} 条互动
          </span>
        </div>

        {missYouLogs.length === 0 ? (
          <div className="text-center py-6 text-stone-400 text-xs bg-stone-50 rounded-2xl border border-dashed border-stone-200">
            暂无关心问候记录，快给 {otherPartner.name} 发送第一条默默关心吧 💌
          </div>
        ) : (
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 no-scrollbar">
            {missYouLogs.map((log) => {
              const isFromMe = log.from === activePartner.id;
              const senderName = isFromMe ? '我' : otherPartner.name;
              const receiverName = isFromMe ? otherPartner.name : '我';

              return (
                <div
                  key={log.id}
                  className={`rounded-2xl p-3 text-xs border transition-all ${
                    isFromMe
                      ? 'bg-amber-500/5 border-amber-500/20 text-stone-800'
                      : 'bg-stone-50 border-stone-200 text-stone-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isFromMe ? 'bg-amber-100 text-amber-900 border border-amber-200' : 'bg-stone-200 text-stone-800'
                      }`}>
                        {isFromMe ? `我 ➔ ${receiverName}` : `${senderName} ➔ 我`}
                      </span>
                      <span className="text-[10px] text-stone-400 font-mono">{log.timestamp}</span>
                    </div>

                    {isFromMe ? (
                      <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5">
                        <Sparkles className="w-3 h-3 text-emerald-500" />
                        已发送给 {otherPartner.name}
                      </span>
                    ) : (
                      !log.repliedMessage && (
                        <button
                          onClick={() => setReplyLogId(log.id)}
                          className="text-[10px] bg-stone-800 text-stone-100 px-2 py-0.5 rounded-lg font-bold hover:bg-stone-900 transition-colors"
                        >
                          回复
                        </button>
                      )
                    )}
                  </div>

                  {/* Message Content */}
                  <div className="text-stone-700 font-medium leading-relaxed pl-1">
                    {log.message}
                  </div>

                  {/* Replied Message Bubble if exists */}
                  {log.repliedMessage && (
                    <div className="mt-2 bg-white/80 rounded-xl p-2 border border-stone-200 text-[11px] text-stone-600 flex items-start gap-1.5">
                      <span className="font-bold text-stone-800 shrink-0">
                        {isFromMe ? `${otherPartner.name}回复:` : '我的回复:'}
                      </span>
                      <span>{log.repliedMessage}</span>
                    </div>
                  )}

                  {/* Reply Input Modal/Inline inside card */}
                  {replyLogId === log.id && (
                    <div className="mt-2.5 pt-2 border-t border-stone-200/80 flex gap-1.5">
                      <input
                        type="text"
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        placeholder={`给 ${otherPartner.name} 温暖回复...`}
                        className="flex-1 bg-white border border-stone-300 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmitReply()}
                      />
                      <button
                        onClick={handleSubmitReply}
                        className="bg-amber-600 text-white px-3 py-1 rounded-lg text-xs font-bold"
                      >
                        发送回复
                      </button>
                      <button
                        onClick={() => setReplyLogId(null)}
                        className="text-stone-400 hover:text-stone-600 text-xs px-1.5"
                      >
                        取消
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Anniversaries & Countdown Cards */}
      <div className="bg-white rounded-[2rem] p-5 shadow-xl shadow-stone-200/40 border border-stone-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-stone-600" />
            <span className="text-xs font-bold text-stone-800">近在咫尺 • 纪念留影</span>
          </div>
          <button
            onClick={() => onNavigateTab('memories')}
            className="text-[11px] text-stone-500 font-bold hover:underline"
          >
            悄悄话 →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {anniversaries.map((anni) => {
            const today = new Date();
            const target = new Date(anni.date);
            const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 3600 * 24));

            return (
              <div
                key={anni.id}
                className="bg-stone-50 rounded-2xl p-3 border border-stone-200 flex flex-col justify-between"
              >
                <div className="text-[11px] text-stone-800 font-bold">{anni.title}</div>
                <div className="my-1.5">
                  {anni.isCountdown ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs text-stone-500 font-medium">还剩</span>
                      <span className="text-2xl font-black text-stone-900">{Math.max(0, diffDays)}</span>
                      <span className="text-xs text-stone-500 font-medium">天</span>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs text-stone-500 font-medium">同行</span>
                      <span className="text-2xl font-black text-stone-900">520</span>
                      <span className="text-xs text-stone-500 font-medium">天</span>
                    </div>
                  )}
                </div>
                <div className="text-[10px] text-stone-400">{anni.date}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Update Status Modal */}
      <AnimatePresence>
        {showStatusModal && (
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-5 w-full max-w-xs space-y-3.5 shadow-2xl border border-stone-200"
            >
              <div className="text-sm font-bold text-stone-800">根据实际活动更改状态</div>
              <p className="text-[11px] text-stone-500">选择或自定义你当前的实际活动，实时给对方感知：</p>
              
              {/* Quick Activity Presets */}
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1 no-scrollbar">
                {activityPresets.map((act) => (
                  <button
                    key={act}
                    onClick={() => setStatusInput(act)}
                    className={`text-[11px] px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${
                      statusInput === act
                        ? 'bg-amber-500 text-stone-950 font-bold border-amber-400'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                    }`}
                  >
                    {act}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={statusInput}
                onChange={(e) => setStatusInput(e.target.value)}
                placeholder="例如: ☕ 专注阅读中 / 🎧 听黑胶唱片"
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="flex-1 text-xs py-2 bg-stone-100 text-stone-600 rounded-xl font-medium cursor-pointer"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    if (statusInput.trim()) {
                      onUpdateStatus(statusInput.trim());
                      showToast('已更新你的实际活动状态！✨');
                    }
                    setShowStatusModal(false);
                  }}
                  className="flex-1 text-xs py-2 bg-stone-800 text-stone-100 rounded-xl font-bold shadow-xs cursor-pointer"
                >
                  保存更新
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
