import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Tv, 
  Moon, 
  Send, 
  Heart, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Upload, 
  Link as LinkIcon, 
  Video, 
  Film, 
  CheckCircle2, 
  Maximize2,
  Plus,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PartnerProfile, DanmakuItem } from '../types';

interface WatchPartyProps {
  activePartner: PartnerProfile;
  otherPartner: PartnerProfile;
}

interface MovieItem {
  id: string;
  title: string;
  tag: string;
  duration: string;
  videoUrl: string;
  videoType: 'html5' | 'bilibili' | 'local';
  bvid?: string;
  poster?: string;
}

const PRESET_MOVIES: MovieItem[] = [
  {
    id: 'm1',
    title: '《星际穿越》精选画面',
    tag: '经典科幻 • 深度情感',
    duration: '12 分钟',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    videoType: 'html5',
    poster: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'm2',
    title: '《情书》唯美片段',
    tag: '日系浪漫 • 温情细腻',
    duration: '15 分钟',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    videoType: 'html5',
    poster: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'm3',
    title: '《爱乐之城》精彩短片',
    tag: '歌舞浪漫 • 经典名作',
    duration: '10 分钟',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    videoType: 'html5',
    poster: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'm4',
    title: '《大雄与新恐龙》温馨短片',
    tag: '治愈系动画 • 欢聚时光',
    duration: '10 分钟',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    videoType: 'html5',
    poster: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80'
  }
];

export const WatchParty: React.FC<WatchPartyProps> = ({ activePartner, otherPartner }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(100);
  const [isMuted, setIsMuted] = useState(false);
  const [dimLights, setDimLights] = useState(true);
  
  const [selectedMovie, setSelectedMovie] = useState<MovieItem>(PRESET_MOVIES[0]);
  const [movieList, setMovieList] = useState<MovieItem[]>(PRESET_MOVIES);

  const [danmakuInput, setDanmakuInput] = useState('');
  const [danmakuList, setDanmakuList] = useState<DanmakuItem[]>([
    { id: '1', sender: 'partnerA', text: '这一幕场景好美啊...', color: 'text-amber-200', timestamp: Date.now() - 5000 },
    { id: '2', sender: 'partnerB', text: '嗯嗯，配乐也很动听呢 🎵', color: 'text-stone-200', timestamp: Date.now() - 2000 }
  ]);

  // Import Video Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importTab, setImportTab] = useState<'local' | 'bilibili' | 'url'>('local');
  const [linkInput, setLinkInput] = useState('');
  const [linkTitleInput, setLinkTitleInput] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Sync play/pause with HTML5 Video
  useEffect(() => {
    if (selectedMovie.videoType === 'bilibili') return;
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, selectedMovie]);

  // Handle Video Time Update
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.duration) {
        setDuration(videoRef.current.duration);
      }
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    if (selectedMovie.videoType !== 'bilibili' && videoRef.current && duration > 0) {
      const newTime = percentage * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleSendDanmaku = () => {
    if (!danmakuInput.trim()) return;
    const newItem: DanmakuItem = {
      id: Date.now().toString(),
      sender: activePartner.id,
      text: danmakuInput,
      color: 'text-amber-200',
      timestamp: Date.now()
    };
    setDanmakuList((prev) => [...prev, newItem]);
    setDanmakuInput('');
  };

  // Local Video File Upload Handler
  const handleLocalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);
    const newMovie: MovieItem = {
      id: `local-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      tag: `本地手机视频 • ${(file.size / (1024 * 1024)).toFixed(1)}MB`,
      duration: '本地文件',
      videoUrl: fileUrl,
      videoType: 'local'
    };

    setMovieList((prev) => [newMovie, ...prev]);
    setSelectedMovie(newMovie);
    setIsPlaying(true);
    setShowImportModal(false);
    showToast(`已成功载入手机本地视频《${newMovie.title}》！🎬`);
  };

  // Bilibili Link or URL Import Handler
  const handleAddLinkVideo = () => {
    if (!linkInput.trim()) return;

    const input = linkInput.trim();
    let isBilibili = false;
    let bvid = '';

    const bvMatch = input.match(/BV[a-zA-Z0-9]+/i);
    if (bvMatch) {
      isBilibili = true;
      bvid = bvMatch[0];
    }

    if (isBilibili || importTab === 'bilibili') {
      const title = linkTitleInput.trim() || (bvid ? `B站视频 (${bvid})` : 'B站同步放映');
      const embedUrl = `https://player.bilibili.com/player.html?bvid=${bvid || 'BV1xx411c7XW'}&page=1&high_quality=1&danmaku=0&autoplay=1`;
      
      const newBiliMovie: MovieItem = {
        id: `bili-${Date.now()}`,
        title: title,
        tag: 'B站外部视频 • 实时嵌入',
        duration: '网络同步',
        videoUrl: embedUrl,
        videoType: 'bilibili',
        bvid: bvid || 'BV1xx411c7XW'
      };

      setMovieList((prev) => [newBiliMovie, ...prev]);
      setSelectedMovie(newBiliMovie);
      setShowImportModal(false);
      setLinkInput('');
      setLinkTitleInput('');
      showToast(`已嵌入 B站视频《${title}》！🍿`);
    } else {
      // General MP4 / WebM URL
      const title = linkTitleInput.trim() || '自定义网络视频';
      const newUrlMovie: MovieItem = {
        id: `url-${Date.now()}`,
        title: title,
        tag: '网络视频源 • 同步播放',
        duration: '网络流',
        videoUrl: input,
        videoType: 'html5'
      };

      setMovieList((prev) => [newUrlMovie, ...prev]);
      setSelectedMovie(newUrlMovie);
      setIsPlaying(true);
      setShowImportModal(false);
      setLinkInput('');
      setLinkTitleInput('');
      showToast(`已链接网络视频《${title}》！✨`);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`p-4 space-y-4 transition-colors duration-500 min-h-full ${dimLights ? 'bg-stone-950 text-stone-100' : 'bg-stone-50 text-stone-800'}`}>
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-stone-950 font-bold px-4 py-2 rounded-full text-xs shadow-2xl flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden File Input for Phone Local Video */}
      <input
        type="file"
        ref={fileInputRef}
        accept="video/*"
        onChange={handleLocalFileUpload}
        className="hidden"
      />

      {/* Title Header Banner */}
      <div className="flex items-center justify-between border-b border-stone-800 pb-3">
        <div className="flex items-center gap-2">
          <Tv className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-bold tracking-wide">私人放映室</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-stone-950 shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>导入/链接视频</span>
          </button>

          <button
            onClick={() => setDimLights(!dimLights)}
            className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 bg-stone-800 text-stone-200 border border-stone-700 transition-all hover:bg-stone-700 cursor-pointer"
          >
            <Moon className="w-3.5 h-3.5 text-amber-300" />
            <span>{dimLights ? '剧场沉浸' : '开灯模式'}</span>
          </button>
        </div>
      </div>

      {/* Main Video Screen Container */}
      <div className="relative rounded-[2rem] overflow-hidden bg-black aspect-video border border-stone-800 shadow-2xl group flex items-center justify-center">
        {selectedMovie.videoType === 'bilibili' ? (
          <iframe
            src={selectedMovie.videoUrl}
            title={selectedMovie.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            ref={videoRef}
            src={selectedMovie.videoUrl}
            poster={selectedMovie.poster}
            playsInline
            muted={isMuted}
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => setIsPlaying(false)}
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-full h-full object-contain cursor-pointer"
          />
        )}

        {/* Video Overlay Info Badge */}
        <div className="absolute top-3 left-3 bg-stone-950/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] text-stone-300 border border-stone-800 flex items-center gap-1.5 font-medium z-10 pointer-events-none">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>双人同步播放中 • 延迟 12ms</span>
        </div>

        {/* Floating Danmaku (弹幕) */}
        <div className="absolute inset-x-0 top-10 bottom-16 pointer-events-none p-3 overflow-hidden z-10">
          <AnimatePresence>
            {danmakuList.slice(-4).map((d, idx) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                style={{ top: `${(idx % 3) * 32 + 8}px` }}
                className="absolute right-4 bg-stone-900/90 text-stone-100 text-xs px-3 py-1 rounded-full border border-stone-700 shadow-lg backdrop-blur-md flex items-center gap-1.5"
              >
                <span className="text-[10px] text-amber-300 font-bold">{d.sender === 'partnerA' ? '小明' : '小红'}:</span>
                <span>{d.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Video Controls Overlay (HTML5 & Local) */}
        {selectedMovie.videoType !== 'bilibili' && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-stone-950/95 via-stone-950/60 to-transparent p-3 space-y-1.5 z-20">
            {/* Interactive Timeline Bar */}
            <div 
              onClick={handleSeek}
              className="w-full py-1 cursor-pointer group/bar flex items-center"
            >
              <div className="w-full bg-stone-800/80 h-2 rounded-full overflow-hidden relative">
                <div 
                  className="bg-amber-400 h-full transition-all duration-100 rounded-full" 
                  style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }} 
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-stone-200 text-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-8 h-8 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="flex flex-col">
                  <span className="font-bold text-xs max-w-[140px] truncate">{selectedMovie.title}</span>
                  <span className="text-[10px] text-amber-300/80">{selectedMovie.tag}</span>
                </div>
              </div>
              
              {/* Audio & Time Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-amber-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>

                <div className="font-mono text-[10px] text-stone-400">
                  <span className="text-amber-300 font-bold">{formatTime(currentTime)}</span>
                  <span> / </span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>


      {/* Voice & Reaction Bar */}
      <div className="bg-stone-900 text-stone-100 rounded-[1.75rem] p-4 border border-stone-800 space-y-3 shadow-xl">
        <div className="text-xs font-bold text-amber-300/90 flex items-center justify-between">
          <span>放映室语音连麦</span>
          <span className="text-[10px] text-stone-400 font-mono">通话中 • 48 分钟</span>
        </div>

        <div className="flex items-center justify-between text-xs bg-stone-950 p-2.5 rounded-xl border border-stone-800">
          <div className="flex items-center gap-2">
            <img src={activePartner.avatar} alt="active" className="w-6 h-6 rounded-full object-cover border border-amber-400/50" />
            <span className="text-stone-300 font-medium">{activePartner.name.split(' ')[0]} (连麦中)</span>
          </div>
          <div className="flex items-center gap-2">
            <img src={otherPartner.avatar} alt="other" className="w-6 h-6 rounded-full object-cover border border-emerald-400/50" />
            <span className="text-stone-300 font-medium">{otherPartner.name.split(' ')[0]} (连麦中)</span>
          </div>
        </div>

        {/* Quick Danmaku Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={danmakuInput}
            onChange={(e) => setDanmakuInput(e.target.value)}
            placeholder="在放映室发送悄悄话弹幕..."
            className="flex-1 bg-stone-950 border border-stone-800 text-xs text-stone-200 rounded-xl px-3 py-2 focus:outline-none focus:border-stone-600"
            onKeyDown={(e) => e.key === 'Enter' && handleSendDanmaku()}
          />
          <button
            onClick={handleSendDanmaku}
            className="bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs px-3.5 py-2 rounded-xl font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>发送</span>
          </button>
        </div>
      </div>

      {/* Movie Selection List */}
      <div className="bg-stone-900 text-stone-100 rounded-[1.75rem] p-4 border border-stone-800 space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-stone-300">放映室片库选片:</div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-[11px] text-amber-400 hover:underline flex items-center gap-1 cursor-pointer font-medium"
          >
            <Upload className="w-3 h-3" />
            <span>选择手机本地视频</span>
          </button>
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {movieList.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setSelectedMovie(m);
                setIsPlaying(true);
              }}
              className={`w-full text-left p-2.5 rounded-xl text-xs border transition-all flex items-center justify-between cursor-pointer ${
                selectedMovie.id === m.id
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-200 font-bold'
                  : 'bg-stone-950 border-stone-800 text-stone-400 hover:bg-stone-800/50'
              }`}
            >
              <div>
                <div className="font-bold flex items-center gap-1.5">
                  <span>{m.title}</span>
                  {m.videoType === 'local' && (
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded">本地视频</span>
                  )}
                  {m.videoType === 'bilibili' && (
                    <span className="text-[9px] bg-sky-500/20 text-sky-300 px-1.5 py-0.2 rounded">B站视频</span>
                  )}
                </div>
                <div className="text-[10px] text-stone-500 mt-0.5">{m.tag}</div>
              </div>
              <span className="text-[10px] text-stone-500 font-mono">{m.duration}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Import / Link Video Modal */}
      <AnimatePresence>
        {showImportModal && (
          <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-stone-900 border border-stone-800 text-stone-100 rounded-3xl p-5 w-full max-w-sm space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
                <div className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
                  <Video className="w-4 h-4" />
                  <span>导入 / 链接视频到放映室</span>
                </div>
                <button
                  onClick={() => setShowImportModal(false)}
                  className="text-xs text-stone-400 hover:text-stone-200"
                >
                  ✕
                </button>
              </div>

              {/* Import Tabs */}
              <div className="flex rounded-xl bg-stone-950 p-1 border border-stone-800 gap-1 text-xs">
                <button
                  onClick={() => setImportTab('local')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                    importTab === 'local' ? 'bg-amber-500 text-stone-950' : 'text-stone-400'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>手机本地视频</span>
                </button>
                <button
                  onClick={() => setImportTab('bilibili')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                    importTab === 'bilibili' ? 'bg-amber-500 text-stone-950' : 'text-stone-400'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>B站视频</span>
                </button>
                <button
                  onClick={() => setImportTab('url')}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                    importTab === 'url' ? 'bg-amber-500 text-stone-950' : 'text-stone-400'
                  }`}
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>MP4/网络链接</span>
                </button>
              </div>

              {/* Tab Content */}
              {importTab === 'local' && (
                <div className="space-y-3 text-xs">
                  <p className="text-stone-400 text-[11px] leading-relaxed">
                    可直接选择你手机或电脑本地保存的视频文件（支持 .mp4, .mov, .webm 等格式），即刻在放映室双人同步推流观看：
                  </p>
                  <button
                    onClick={() => {
                      setShowImportModal(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>选择手机相册/文件中的视频</span>
                  </button>
                </div>
              )}

              {importTab === 'bilibili' && (
                <div className="space-y-3 text-xs">
                  <p className="text-stone-400 text-[11px]">
                    输入 B站 (bilibili.com) 视频链接或 BV 号（例如: BV1xx411c7XW），直接嵌入播放：
                  </p>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-300 mb-1">B站视频名称 (可选):</label>
                    <input
                      type="text"
                      value={linkTitleInput}
                      onChange={(e) => setLinkTitleInput(e.target.value)}
                      placeholder="例如: 动漫精选 / 独家 Vlog"
                      className="w-full text-xs bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-stone-100 focus:outline-none focus:border-stone-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-300 mb-1">B站链接或 BV号:</label>
                    <input
                      type="text"
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      placeholder="https://www.bilibili.com/video/BV... 或 BV1xx411c7XW"
                      className="w-full text-xs bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-stone-100 focus:outline-none focus:border-stone-600 font-mono"
                    />
                  </div>

                  <button
                    onClick={handleAddLinkVideo}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>确认嵌入 B站视频</span>
                  </button>
                </div>
              )}

              {importTab === 'url' && (
                <div className="space-y-3 text-xs">
                  <p className="text-stone-400 text-[11px]">
                    输入公开的网络 MP4 / WebM 直链地址，直接在双人放映室中拉流播放：
                  </p>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-300 mb-1">视频标题:</label>
                    <input
                      type="text"
                      value={linkTitleInput}
                      onChange={(e) => setLinkTitleInput(e.target.value)}
                      placeholder="例如: 我的云端视频"
                      className="w-full text-xs bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-stone-100 focus:outline-none focus:border-stone-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-300 mb-1">MP4/WebM 视频直链:</label>
                    <input
                      type="text"
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      placeholder="https://example.com/video.mp4"
                      className="w-full text-xs bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-stone-100 focus:outline-none focus:border-stone-600 font-mono"
                    />
                  </div>

                  <button
                    onClick={handleAddLinkVideo}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>加载视频直链</span>
                  </button>
                </div>
              )}

              <div className="pt-1 flex justify-end">
                <button
                  onClick={() => setShowImportModal(false)}
                  className="text-xs text-stone-400 hover:text-stone-200 px-3 py-1.5 rounded-xl bg-stone-800"
                >
                  取消
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

