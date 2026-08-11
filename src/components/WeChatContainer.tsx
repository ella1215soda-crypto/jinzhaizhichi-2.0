import React, { useState } from 'react';
import {
  Heart,
  BookOpen,
  Tv,
  Gamepad2,
  Home,
  MapPin,
  Wifi,
  Battery,
  MoreHorizontal,
  CircleDot,
  ArrowLeftRight,
  Sparkles,
  Coffee,
  Share2,
  Copy,
  Check,
  Smartphone,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PartnerId, PartnerProfile } from '../types';

interface WeChatContainerProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  activePartnerId: PartnerId;
  onSwitchPartner: (partnerId: PartnerId) => void;
  partnerA: PartnerProfile;
  partnerB: PartnerProfile;
  unreadCount: number;
  children: React.ReactNode;
}

export const WeChatContainer: React.FC<WeChatContainerProps> = ({
  currentTab,
  onSelectTab,
  activePartnerId,
  onSwitchPartner,
  partnerA,
  partnerB,
  unreadCount,
  children
}) => {
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const activePartner = activePartnerId === 'partnerA' ? partnerA : partnerB;
  const otherPartner = activePartnerId === 'partnerA' ? partnerB : partnerA;

  const tabs = [
    { id: 'home', label: '首页', icon: Home, badge: unreadCount },
    { id: 'entertainment', label: '共享空间', icon: Tv },
    { id: 'map', label: '双人地图', icon: MapPin },
    { id: 'memories', label: '悄悄话', icon: Heart }
  ];

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#f5f4f0] text-stone-800 font-sans flex flex-col items-center justify-start p-0 sm:p-4 md:p-6 select-none">
      {/* Mobile Device Container Frame */}
      <div className="w-full max-w-md bg-white sm:rounded-[2.5rem] shadow-2xl shadow-stone-900/10 border border-stone-200/80 flex flex-col h-screen sm:h-[880px] sm:max-h-[920px] overflow-hidden relative">

        {/* WeChat Mini Program Top Status Bar */}
        <div className="bg-stone-900 text-stone-300 px-5 pt-3 pb-2 flex items-center justify-between text-xs border-b border-stone-800 select-none">
          <div className="font-semibold tracking-tight font-mono text-stone-200">12:00</div>
          
          {/* Perspective Switch Quick Badge */}
          <button
            onClick={() => onSwitchPartner(activePartnerId === 'partnerA' ? 'partnerB' : 'partnerA')}
            className="flex items-center gap-1.5 px-3 py-1 bg-stone-800 hover:bg-stone-700 text-amber-200 rounded-full border border-stone-700 text-[11px] font-medium transition-all active:scale-95"
            title="点击切换视角，模拟双人互动"
          >
            <ArrowLeftRight className="w-3 h-3 text-amber-300 animate-pulse" />
            <span>视角: {activePartner.name.split(' ')[0]}</span>
          </button>

          <div className="flex items-center gap-1.5 text-stone-400">
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* WeChat Mini Program Title Bar with Capsule Buttons */}
        <div className="bg-stone-900 text-stone-100 px-4 py-3 flex items-center justify-between border-b border-stone-800 sticky top-0 z-30 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-stone-800 border border-stone-700 rounded-full flex items-center justify-center text-amber-200 text-xs font-bold shadow-xs">
              ✦
            </div>
            <div className="font-bold text-stone-100 text-sm tracking-wide">
              近在咫尺
            </div>
          </div>

          {/* WeChat Capsule Buttons */}
          <div className="flex items-center gap-1.5 bg-stone-800 border border-stone-700 rounded-full px-2.5 py-1 shadow-xs">
            <button
              onClick={() => setShowShareModal(true)}
              className="text-amber-200 hover:text-amber-100 text-[11px] font-bold flex items-center gap-1"
              title="发送给对象"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-300" />
              <span>发送对象</span>
            </button>
            <div className="w-px h-3 bg-stone-700 my-auto" />
            <button
              onClick={() => setShowShareModal(true)}
              className="text-stone-300 hover:text-white p-0.5"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Perspective Indicator Banner */}
        <div className="bg-stone-800 border-b border-stone-700 px-3.5 py-1.5 text-center text-stone-300 text-[11px] flex items-center justify-between font-medium">
          <span>当前视角: <strong className="font-bold text-amber-200">{activePartner.name}</strong> ({activePartner.city})</span>
          <span className="text-stone-400">对方: {otherPartner.name} ({otherPartner.city})</span>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto pb-[calc(5rem+env(safe-area-inset-bottom,0px))] no-scrollbar bg-stone-50">
          {children}
        </div>

        {/* WeChat Bottom Mini Program Navigation Tab Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-stone-900/95 backdrop-blur-md border-t border-stone-800 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] grid grid-cols-4 gap-2 z-40 text-center select-none shadow-2xl">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all relative ${
                  isActive
                    ? 'text-amber-300 font-bold scale-105'
                    : 'text-stone-400 hover:text-stone-200 font-normal'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
                  {tab.badge && tab.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 bg-amber-400 text-stone-950 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full border border-stone-900">
                      {tab.badge}
                    </span>
                  ) : null}
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight scale-90">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Share / Mobile Install Guidance Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[2rem] p-6 w-full max-w-sm space-y-4 shadow-2xl border border-stone-200 text-stone-800 relative"
            >
              <button
                onClick={() => setShowShareModal(false)}
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-stone-900 text-amber-300 flex items-center justify-center shadow-md">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-stone-900">搭载手机 & 发送给对象</div>
                  <div className="text-[11px] text-stone-400">双人在手机端实时体验【近在咫尺】</div>
                </div>
              </div>

              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
                <div className="text-xs font-bold text-stone-800">1. 复制链接发送给对象 💌</div>
                <p className="text-[11px] text-stone-600 leading-relaxed">
                  将下方专属应用链接通过微信或短信发送给对方，对方直接点击即可在手机上打开使用！
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={window.location.href}
                    className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-2 text-[11px] text-stone-600 select-all font-mono"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="bg-stone-800 hover:bg-stone-900 text-stone-100 text-xs px-3.5 py-2 rounded-xl font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? '已复制' : '复制'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 space-y-2">
                <div className="text-xs font-bold text-amber-900 flex items-center gap-1">
                  <span>📱 2. 搭载到手机主屏幕 (像原生 App 一样使用)</span>
                </div>
                <ul className="text-[11px] text-amber-900/80 space-y-1 list-disc list-inside font-medium">
                  <li><strong>iOS Safari:</strong> 点击底部「分享」按钮 ➔ 选择「添加到主屏幕」</li>
                  <li><strong>Android / 微信:</strong> 点击右上角「...」 ➔ 选择「在浏览器打开」或「添加到桌面」</li>
                </ul>
              </div>

              <button
                onClick={() => setShowShareModal(false)}
                className="w-full py-3 bg-stone-900 text-stone-100 font-bold text-xs rounded-xl shadow-md transition-all active:scale-98"
              >
                好的，我知道了
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

