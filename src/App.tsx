import React, { useState, useEffect } from 'react';
import { WeChatContainer } from './components/WeChatContainer';
import { HomeDashboard } from './components/HomeDashboard';
import { DualMap } from './components/DualMap';
import { EntertainmentSection } from './components/EntertainmentSection';
import { SharedMemories } from './components/SharedMemories';
import { apiService } from './services/apiService';

import {
  PartnerId,
  PartnerProfile,
  MissYouLog,
  ScheduledPush,
  DiaryEntry,
  PhotoAlbumItem,
  AnniversaryItem,
  PartnerLocation
} from './types';

import {
  INITIAL_PARTNER_A,
  INITIAL_PARTNER_B,
  INITIAL_MISS_YOU_LOGS,
  INITIAL_SCHEDULED_PUSHES,
  INITIAL_DIARIES,
  INITIAL_ALBUMS,
  INITIAL_ANNIVERSARIES,
  INITIAL_LOCATIONS
} from './data/initialData';

export default function App() {
  const [activePartnerId, setActivePartnerId] = useState<PartnerId>('partnerA');
  const [currentTab, setCurrentTab] = useState<string>('home');

  const [partnerA, setPartnerA] = useState<PartnerProfile>(INITIAL_PARTNER_A);
  const [partnerB, setPartnerB] = useState<PartnerProfile>(INITIAL_PARTNER_B);

  const [missYouLogs, setMissYouLogs] = useState<MissYouLog[]>(INITIAL_MISS_YOU_LOGS);
  const [scheduledPushes, setScheduledPushes] = useState<ScheduledPush[]>(INITIAL_SCHEDULED_PUSHES);
  const [diaries, setDiaries] = useState<DiaryEntry[]>(INITIAL_DIARIES);
  const [albums, setAlbums] = useState<PhotoAlbumItem[]>(INITIAL_ALBUMS);
  const [anniversaries, setAnniversaries] = useState<AnniversaryItem[]>(INITIAL_ANNIVERSARIES);
  const [coupleCoins, setCoupleCoins] = useState<number>(320);
  const [locations, setLocations] = useState<PartnerLocation[]>(INITIAL_LOCATIONS);

  // Supabase Database Connection Status
  const [supabaseActive, setSupabaseActive] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Initial Data Fetching from Backend / Supabase
  useEffect(() => {
    async function loadBackendData() {
      // Check database status
      const statusRes = await apiService.checkSupabaseStatus();
      setSupabaseActive(statusRes.active);

      // Fetch init data from Express API (connected to Supabase or Memory Store)
      const data = await apiService.fetchInitData();
      if (data) {
        if (data.partnerA) setPartnerA(data.partnerA);
        if (data.partnerB) setPartnerB(data.partnerB);
        if (data.missYouLogs) setMissYouLogs(data.missYouLogs);
        if (data.scheduledPushes) setScheduledPushes(data.scheduledPushes);
        if (data.diaries) setDiaries(data.diaries);
        if (data.albums) setAlbums(data.albums);
        if (data.anniversaries) setAnniversaries(data.anniversaries);
        if (data.locations && data.locations.length > 0) setLocations(data.locations);
        if (data.coupleCoins !== undefined) setCoupleCoins(data.coupleCoins);
      }
      setIsLoaded(true);
    }

    loadBackendData();
  }, []);

  const activePartner = activePartnerId === 'partnerA' ? partnerA : partnerB;
  const otherPartner = activePartnerId === 'partnerA' ? partnerB : partnerA;

  // Handlers for Miss You Push
  const handleSendMissYou = async (type: MissYouLog['type'], message: string) => {
    const newLog: MissYouLog = {
      id: Date.now().toString(),
      from: activePartnerId,
      to: activePartnerId === 'partnerA' ? 'partnerB' : 'partnerA',
      type,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };

    setMissYouLogs((prev) => [newLog, ...prev]);
    await apiService.sendMissYou(newLog);
  };

  const handleReplyMissYou = async (logId: string, replyText: string) => {
    setMissYouLogs((prev) =>
      prev.map((log) => (log.id === logId ? { ...log, repliedMessage: replyText, read: true } : log))
    );
    await apiService.replyMissYou(logId, replyText);
  };

  const handleTogglePush = async (id: string) => {
    setScheduledPushes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
    await apiService.toggleScheduledPush(id);
  };

  const handleAddPush = async (title: string, time: string) => {
    const newPush: ScheduledPush = {
      id: Date.now().toString(),
      title,
      time,
      frequency: 'daily',
      sender: activePartnerId,
      enabled: true
    };
    setScheduledPushes((prev) => [...prev, newPush]);
    await apiService.addScheduledPush(newPush);
  };

  // Handlers for Mood & Status Update
  const handleUpdateStatus = async (newStatus: string) => {
    if (activePartnerId === 'partnerA') {
      setPartnerA({ ...partnerA, status: newStatus });
    } else {
      setPartnerB({ ...partnerB, status: newStatus });
    }
    await apiService.updateStatus(activePartnerId, newStatus);
  };

  const handleUpdateMood = async (emoji: string, label: string, note: string) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (activePartnerId === 'partnerA') {
      setPartnerA({
        ...partnerA,
        moodToday: { emoji, label, note, updatedAt: nowStr }
      });
    } else {
      setPartnerB({
        ...partnerB,
        moodToday: { emoji, label, note, updatedAt: nowStr }
      });
    }
    await apiService.updateMood(activePartnerId, emoji, label, note);
  };

  // Handlers for Diaries
  const handleAddDiary = async (entry: Omit<DiaryEntry, 'id' | 'timestamp' | 'heartLikes' | 'comments'>) => {
    const createdDiary = await apiService.addDiary(entry, activePartnerId);
    if (createdDiary) {
      setDiaries((prev) => [createdDiary, ...prev]);
    } else {
      const fallbackDiary: DiaryEntry = {
        ...entry,
        id: Date.now().toString(),
        timestamp: new Date().toLocaleString(),
        heartLikes: [activePartnerId],
        comments: []
      };
      setDiaries((prev) => [fallbackDiary, ...prev]);
    }
  };

  const handleLikeDiary = async (id: string) => {
    setDiaries((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const hasLiked = d.heartLikes.includes(activePartnerId);
          const nextLikes = hasLiked
            ? d.heartLikes.filter((p) => p !== activePartnerId)
            : [...d.heartLikes, activePartnerId];
          return { ...d, heartLikes: nextLikes };
        }
        return d;
      })
    );
    await apiService.likeDiary(id, activePartnerId);
  };

  const handleCommentDiary = async (id: string, text: string) => {
    const newComment = await apiService.commentDiary(id, activePartnerId, text);
    const commentObj = newComment || {
      id: Date.now().toString(),
      author: activePartnerId,
      text,
      timestamp: '刚刚'
    };

    setDiaries((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          return {
            ...d,
            comments: [...d.comments, commentObj]
          };
        }
        return d;
      })
    );
  };

  const handleDeleteDiary = async (id: string) => {
    setDiaries((prev) => prev.filter((item) => item.id !== id));
    await apiService.deleteDiary(id);
  };

  // Handlers for Photo Albums
  const handleAddPhoto = async (photo: Omit<PhotoAlbumItem, 'id' | 'uploadDate' | 'likes' | 'comments'>) => {
    const createdPhoto = await apiService.addPhoto(photo, activePartnerId);
    if (createdPhoto) {
      setAlbums((prev) => [createdPhoto, ...prev]);
    } else {
      const fallbackPhoto: PhotoAlbumItem = {
        ...photo,
        id: Date.now().toString(),
        uploadDate: new Date().toISOString().split('T')[0],
        likes: [activePartnerId],
        comments: []
      };
      setAlbums((prev) => [fallbackPhoto, ...prev]);
    }
  };

  const handleLikePhoto = async (id: string) => {
    setAlbums((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const hasLiked = p.likes.includes(activePartnerId);
          const nextLikes = hasLiked
            ? p.likes.filter((pl) => pl !== activePartnerId)
            : [...p.likes, activePartnerId];
          return { ...p, likes: nextLikes };
        }
        return p;
      })
    );
    await apiService.likePhoto(id, activePartnerId);
  };

  const handleCommentPhoto = async (id: string, text: string) => {
    const newComment = await apiService.commentPhoto(id, activePartnerId, text);
    const commentObj = newComment || {
      id: Date.now().toString(),
      author: activePartnerId,
      text,
      timestamp: '刚刚'
    };

    setAlbums((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            comments: [...p.comments, commentObj]
          };
        }
        return p;
      })
    );
  };

  const handleDeletePhoto = async (id: string) => {
    setAlbums((prev) => prev.filter((item) => item.id !== id));
    await apiService.deletePhoto(id);
  };

  // Handlers for Anniversaries
  const handleAddAnniversary = async (item: Omit<AnniversaryItem, 'id'>) => {
    const createdAnni = await apiService.addAnniversary(item);
    const newAnni = createdAnni || {
      ...item,
      id: Date.now().toString()
    };
    setAnniversaries((prev) => [...prev, newAnni]);
  };

  const handleDeleteAnniversary = async (id: string) => {
    setAnniversaries((prev) => prev.filter((item) => item.id !== id));
    await apiService.deleteAnniversary(id);
  };

  const handleDeleteDiaryComment = (diaryId: string, commentId: string) => {
    setDiaries((prev) =>
      prev.map((d) => {
        if (d.id === diaryId) {
          return {
            ...d,
            comments: d.comments.filter((c) => c.id !== commentId)
          };
        }
        return d;
      })
    );
  };

  const handleDeletePhotoComment = (photoId: string, commentId: string) => {
    setAlbums((prev) =>
      prev.map((p) => {
        if (p.id === photoId) {
          return {
            ...p,
            comments: p.comments.filter((c) => c.id !== commentId)
          };
        }
        return p;
      })
    );
  };

  // Update Coins
  const handleUpdateCoins = async (delta: number) => {
    setCoupleCoins((c) => Math.max(0, c + delta));
    await apiService.updateCoins(delta);
  };

  const unreadCount = missYouLogs.filter((m) => !m.read && m.to === activePartnerId).length;

  return (
    <WeChatContainer
      currentTab={currentTab}
      onSelectTab={setCurrentTab}
      activePartnerId={activePartnerId}
      onSwitchPartner={setActivePartnerId}
      partnerA={partnerA}
      partnerB={partnerB}
      unreadCount={unreadCount}
    >
      {/* Top Database Sync Status Bar */}
      <div className="bg-gradient-to-r from-rose-50/80 to-pink-50/80 border-b border-rose-100/60 px-4 py-1.5 flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center space-x-2">
          <span className={`inline-block w-2 h-2 rounded-full ${supabaseActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
          <span className="font-medium text-slate-700">
            {supabaseActive ? 'Supabase 数据库已连通' : '本地全栈 API (内存存储模式)'}
          </span>
        </div>
        <div className="flex items-center space-x-2 text-[11px] text-slate-400">
          <span>{isLoaded ? '数据已全量同步' : '正同步中...'}</span>
          <span className="bg-white/80 border border-slate-200/80 px-1.5 py-0.5 rounded text-rose-500 font-mono">
            {supabaseActive ? 'Supabase Active' : 'Fallback Mode'}
          </span>
        </div>
      </div>

      {currentTab === 'home' && (
        <HomeDashboard
          activePartner={activePartner}
          otherPartner={otherPartner}
          missYouLogs={missYouLogs}
          onSendMissYou={handleSendMissYou}
          onReplyMissYou={handleReplyMissYou}
          scheduledPushes={scheduledPushes}
          onTogglePush={handleTogglePush}
          onAddPush={handleAddPush}
          anniversaries={anniversaries}
          onUpdateStatus={handleUpdateStatus}
          onUpdateMood={handleUpdateMood}
          onNavigateTab={setCurrentTab}
        />
      )}

      {currentTab === 'entertainment' && (
        <EntertainmentSection
          activePartner={activePartner}
          otherPartner={otherPartner}
          coupleCoins={coupleCoins}
          onUpdateCoins={handleUpdateCoins}
        />
      )}

      {currentTab === 'map' && (
        <div className="h-[calc(100vh-120px)] overflow-hidden flex flex-col">
          <DualMap
            activePartner={activePartner}
            otherPartner={otherPartner}
            locations={locations}
            onSendPing={(type, msg) => handleSendMissYou('custom', msg)}
          />
        </div>
      )}

      {currentTab === 'memories' && (
        <SharedMemories
          activePartner={activePartner}
          otherPartner={otherPartner}
          diaries={diaries}
          onAddDiary={handleAddDiary}
          onLikeDiary={handleLikeDiary}
          onCommentDiary={handleCommentDiary}
          onDeleteDiary={handleDeleteDiary}
          onDeleteDiaryComment={handleDeleteDiaryComment}
          albums={albums}
          onAddPhoto={handleAddPhoto}
          onLikePhoto={handleLikePhoto}
          onCommentPhoto={handleCommentPhoto}
          onDeletePhoto={handleDeletePhoto}
          onDeletePhotoComment={handleDeletePhotoComment}
          anniversaries={anniversaries}
          onAddAnniversary={handleAddAnniversary}
          onDeleteAnniversary={handleDeleteAnniversary}
        />
      )}
    </WeChatContainer>
  );
}
