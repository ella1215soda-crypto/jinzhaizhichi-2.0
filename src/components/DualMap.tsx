import React, { useState } from 'react';
import { MapPin, Navigation, Compass, Battery, Wifi, CloudSun, Zap, RefreshCw, Send, Sparkles, Plane, Calendar, X, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PartnerProfile, PartnerLocation, PartnerId } from '../types';

interface DualMapProps {
  activePartner: PartnerProfile;
  otherPartner: PartnerProfile;
  locations: Record<string, PartnerLocation>;
  onSendPing: (type: string, msg: string) => void;
}

export const DualMap: React.FC<DualMapProps> = ({
  activePartner,
  otherPartner,
  locations,
  onSendPing
}) => {
  const [pingSent, setPingSent] = useState(false);
  const [isVibrating, setIsVibrating] = useState(false);
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [selectedPin, setSelectedPin] = useState<PartnerId>(activePartner.id);

  // 智能兼容数组或对象，防止找不到数据时直接黑屏崩溃
  const locA = (locations as any)['partnerA'] || (Array.isArray(locations) ? locations[0] : null) || { placeName: '北京', city: '北京', district: '朝阳区', batteryLevel: 100, weatherDesc: '晴', updatedAt: '刚刚' };
  const locB = (locations as any)['partnerB'] || (Array.isArray(locations) ? locations[1] : null) || { placeName: '东京', city: '东京', district: '新宿区', batteryLevel: 100, weatherDesc: '晴', updatedAt: '刚刚' };

  const activeLoc = locations[activePartner.id] || (activePartner.id === 'partnerA' ? locA : locB);
  const otherLoc = locations[otherPartner.id] || (otherPartner.id === 'partnerB' ? locA : locB);

  const [selectedRoute, setSelectedRoute] = useState<'direct' | 'midway'>('direct');

  const handleSendRouteInvitation = () => {
    const routeName = selectedRoute === 'direct' ? '直飞航班 CA925 (北京➔东京 约3.5h)' : '双向相向而行线 (相约上海外滩 约2.0h)';
    onSendPing('reunion', `✈️ 向你发起了重逢约会邀请：【${routeName}】，期待我们的美好重逢！`);
    setShowRouteModal(false);
    setPingSent(true);
    setTimeout(() => setPingSent(false), 3000);
  };

  const handleTriggerPing = () => {
    setPingSent(true);
    setIsVibrating(true);

    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate([120, 80, 120, 80, 250]);
    }

    onSendPing('heartbeat', `📍 在双人地图上轻触了你 (${activeLoc.placeName})`);
    setTimeout(() => setPingSent(false), 3000);
    setTimeout(() => setIsVibrating(false), 800);
  };

  return (
    <div className="p-4 space-y-4 bg-stone-50 h-full overflow-y-auto flex flex-col">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-stone-800 via-neutral-800 to-stone-900 rounded-[2rem] p-5 text-stone-100 shadow-xl shadow-stone-900/10 flex items-center justify-between border border-stone-700/50">
        <div className="flex items-center gap-2.5">
          <MapPin className="w-5 h-5 text-amber-200/90 animate-pulse" />
          <div>
            <span className="text-sm font-bold tracking-wide">双人实时地图</span>
            <div className="text-[10px] text-stone-400 font-normal">两地星坐标实时关联</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-stone-800/90 border border-stone-700 px-3 py-1 rounded-full text-xs font-mono text-amber-200 shadow-inner">
          <Navigation className="w-3.5 h-3.5 text-amber-300" />
          <span>2,098 km</span>
        </div>
      </div>

      {/* Styled Interactive Map Stage */}
      <motion.div
        animate={isVibrating ? { x: [-5, 5, -5, 5, -2, 2, 0], y: [-3, 3, -3, 3, 0] } : {}}
        transition={{ duration: 0.5 }}
        className="relative rounded-[2rem] overflow-hidden bg-stone-900 border border-stone-200 shadow-xl shadow-stone-200/50 flex flex-col justify-between p-4 group shrink-0"
        style={{ height: '420px', minHeight: '420px' }}
      >
        {/* Map Grid Background Canvas simulation with high-texture dark/neutral map graphics */}
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#3a3935_1px,transparent_1px)] [background-size:16px_16px]" />

        {/* Haptic Pulse Visual Effect Overlay */}
        <AnimatePresence>
          {isVibrating && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0.8 }}
              animate={{ scale: 2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 m-auto w-32 h-32 rounded-full border-4 border-amber-400 bg-amber-400/20 pointer-events-none z-30"
            />
          )}
        </AnimatePresence>

        {/* Subtle Map Topographic Contour Curves */}
        <svg className="absolute inset-0 w-full h-full opacity-15 pointer-events-none stroke-amber-200/40 fill-none" viewBox="0 0 400 300">
          <path d="M-50,150 Q100,50 200,180 T450,120" strokeWidth="1.5" strokeDasharray="4,4" />
          <path d="M-20,220 Q150,100 280,240 T420,200" strokeWidth="1" />
          <circle cx="120" cy="110" r="40" strokeWidth="0.8" />
          <circle cx="290" cy="190" r="50" strokeWidth="0.8" />
        </svg>

        {/* Map Header Status Indicator */}
        <div className="relative z-10 flex items-center justify-between bg-stone-950/80 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-stone-800 text-stone-300 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>实时定位同步中</span>
          </div>
          <button
            onClick={handleTriggerPing}
            className={`flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-xl border font-medium transition-all active:scale-95 ${isVibrating
              ? 'bg-amber-500 text-stone-950 border-amber-400 font-bold shadow-lg shadow-amber-500/50'
              : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>{isVibrating ? '触感震撼传递中...' : '轻触双人震感'}</span>
          </button>
        </div>

        {/* Connecting Distance Arc Line */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <svg className="w-full h-full" viewBox="0 0 400 300">
            <defs>
              <linearGradient id="mapArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            <path
              d="M 110 130 Q 200 60 290 190"
              fill="none"
              stroke="url(#mapArcGrad)"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <circle cx="200" cy="110" r="3" fill="#fbbf24" className="animate-pulse" />
          </svg>
        </div>

        {/* Partner A Location Pin */}
        <motion.div
          onClick={() => setSelectedPin('partnerA')}
          className="absolute left-[20%] top-[35%] z-20 cursor-pointer flex flex-col items-center group/pin"
          whileHover={{ scale: 1.08 }}
        >
          <div className="bg-stone-900/90 text-stone-100 text-[10px] px-2.5 py-1 rounded-full border border-amber-400/50 shadow-lg mb-1 flex items-center gap-1.5 font-medium whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>{locA.placeName}</span>
          </div>
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-2 border-amber-400 p-0.5 bg-stone-900 shadow-xl overflow-hidden">
              <img src={activePartner.id === 'partnerA' ? activePartner.avatar : otherPartner.avatar} alt="Loc A" className="w-full h-full object-cover rounded-full" />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-amber-500 text-stone-950 text-[9px] font-bold px-1 rounded-md shadow-xs">
              北京
            </div>
          </div>
        </motion.div>

        {/* Partner B Location Pin */}
        <motion.div
          onClick={() => setSelectedPin('partnerB')}
          className="absolute right-[20%] bottom-[25%] z-20 cursor-pointer flex flex-col items-center group/pin"
          whileHover={{ scale: 1.08 }}
        >
          <div className="bg-stone-900/90 text-stone-100 text-[10px] px-2.5 py-1 rounded-full border border-emerald-400/50 shadow-lg mb-1 flex items-center gap-1.5 font-medium whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>{locB.placeName}</span>
          </div>
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-2 border-emerald-400 p-0.5 bg-stone-900 shadow-xl overflow-hidden">
              <img src={activePartner.id === 'partnerB' ? activePartner.avatar : otherPartner.avatar} alt="Loc B" className="w-full h-full object-cover rounded-full" />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-stone-950 text-[9px] font-bold px-1 rounded-md shadow-xs">
              东京
            </div>
          </div>
        </motion.div>

        {/* Map Footer Distance Status */}
        <div className="relative z-10 flex items-center justify-between text-stone-400 text-[11px] bg-stone-950/70 backdrop-blur-sm p-2 rounded-xl border border-stone-800">
          <span>相距: <strong className="text-stone-200 font-bold">2,098 km</strong></span>
          <span>更新于 {activeLoc.updatedAt}</span>
        </div>
      </motion.div>

      {/* Ping Feedback Animation Banner */}
      <AnimatePresence>
        {pingSent && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-stone-800 text-amber-200 border border-stone-700 text-xs p-3 rounded-2xl text-center font-medium shadow-lg flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 text-amber-400 animate-bounce" />
            <span>已成功传递微震感知！对方手机微震回应中 💓</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detailed Dual Location Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Active Partner Location Box */}
        <div className="bg-white rounded-[1.75rem] p-4 border border-stone-200/80 shadow-md shadow-stone-200/40 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <img src={activePartner.avatar} alt="me" className="w-6 h-6 rounded-full object-cover border border-stone-300" />
              <span className="text-xs font-bold text-stone-800">{activePartner.name}</span>
            </div>
            <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full font-medium">我</span>
          </div>

          <div className="space-y-1 text-xs">
            <div className="font-bold text-stone-900">{activeLoc.city} • {activeLoc.district}</div>
            <div className="text-[11px] text-stone-500 line-clamp-1">{activeLoc.placeName}</div>
          </div>

          <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <div className="flex items-center gap-1">
              <Battery className="w-3.5 h-3.5 text-emerald-600" />
              <span>{activeLoc.batteryLevel}%</span>
            </div>
            <div className="flex items-center gap-1">
              <CloudSun className="w-3.5 h-3.5 text-amber-600" />
              <span>{activeLoc.weatherDesc}</span>
            </div>
          </div>
        </div>

        {/* Other Partner Location Box */}
        <div className="bg-white rounded-[1.75rem] p-4 border border-stone-200/80 shadow-md shadow-stone-200/40 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <img src={otherPartner.avatar} alt="partner" className="w-6 h-6 rounded-full object-cover border border-stone-300" />
              <span className="text-xs font-bold text-stone-800">{otherPartner.name}</span>
            </div>
            <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full font-medium">对方</span>
          </div>

          <div className="space-y-1 text-xs">
            <div className="font-bold text-stone-900">{otherLoc.city} • {otherLoc.district}</div>
            <div className="text-[11px] text-stone-500 line-clamp-1">{otherLoc.placeName}</div>
          </div>

          <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <div className="flex items-center gap-1">
              <Battery className="w-3.5 h-3.5 text-amber-600" />
              <span>{otherLoc.batteryLevel}% {otherLoc.isCharging && '⚡'}</span>
            </div>
            <div className="flex items-center gap-1">
              <CloudSun className="w-3.5 h-3.5 text-stone-600" />
              <span>{otherLoc.weatherDesc}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Location Action Bar */}
      <div className="bg-white rounded-[1.75rem] p-4 border border-stone-200/80 shadow-md shadow-stone-200/40 space-y-3">
        <div className="text-xs font-bold text-stone-800">地图位置陪伴功能:</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            onClick={handleTriggerPing}
            className="p-3 bg-stone-50 hover:bg-stone-100 rounded-2xl border border-stone-200 text-stone-800 font-medium text-left space-y-1 transition-all active:scale-98"
          >
            <div className="flex items-center gap-1.5 font-bold text-stone-900">
              <Send className="w-3.5 h-3.5 text-amber-600" />
              <span>实时定位打卡</span>
            </div>
            <div className="text-[10px] text-stone-500">将当前位置更新推送给对方</div>
          </button>

          <button
            onClick={() => setShowRouteModal(true)}
            className="p-3 bg-amber-500/10 hover:bg-amber-500/20 rounded-2xl border border-amber-500/30 text-amber-900 font-medium text-left space-y-1 transition-all active:scale-98"
          >
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              <span>重逢路线测算</span>
            </div>
            <div className="text-[10px] text-amber-700/80">最佳航班与车次规划</div>
          </button>
        </div>
      </div>

      {/* Reunion Route Calculation Modal */}
      <AnimatePresence>
        {showRouteModal && (
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-5 w-full max-w-sm space-y-4 shadow-2xl border border-stone-200 text-stone-800"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-amber-500" />
                  <span className="font-bold text-sm">重逢路线精算</span>
                </div>
                <button
                  onClick={() => setShowRouteModal(false)}
                  className="p-1 text-stone-400 hover:text-stone-600 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Origin & Destination Banner */}
              <div className="bg-stone-900 text-stone-100 rounded-2xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-stone-400">起点 (我)</div>
                  <div className="text-sm font-bold text-amber-200">北京 (首都机场)</div>
                </div>
                <div className="text-center px-2">
                  <Plane className="w-5 h-5 text-amber-400 mx-auto transform rotate-45" />
                  <div className="text-[10px] text-stone-400 font-mono mt-0.5">2,098 km</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-stone-400">终点 (对方)</div>
                  <div className="text-sm font-bold text-emerald-300">东京 (羽田机场)</div>
                </div>
              </div>

              {/* Recommended Route Plans */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-stone-700">点击选择重逢出行方案:</div>

                <div
                  onClick={() => setSelectedRoute('direct')}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${selectedRoute === 'direct'
                    ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-400/40'
                    : 'bg-stone-50 border-stone-200 hover:border-stone-300'
                    }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                    <div className="flex items-center gap-1.5">
                      <Plane className="w-3.5 h-3.5 text-amber-600" />
                      <span>直飞航班 CA925</span>
                    </div>
                    <span className="text-emerald-600 font-bold">约 3.5 小时</span>
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    每日 09:25 起飞 ➔ 13:55 到达 • 预计机型 B787
                  </div>
                </div>

                <div
                  onClick={() => setSelectedRoute('midway')}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${selectedRoute === 'midway'
                    ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-400/40'
                    : 'bg-stone-50 border-stone-200 hover:border-stone-300'
                    }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                    <div className="flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-rose-500" />
                      <span>双向相向而行线 (上海会合)</span>
                    </div>
                    <span className="text-stone-600 font-bold">约 2.0 小时</span>
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    双方各自飞往上海虹桥，相约外滩浪漫重逢 ✈️
                  </div>
                </div>
              </div>

              <button
                onClick={handleSendRouteInvitation}
                className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-amber-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer"
              >
                <Send className="w-4 h-4 text-amber-400" />
                <span>发送约会邀请: {selectedRoute === 'direct' ? '直飞航班 CA925' : '相约上海外滩'}</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};