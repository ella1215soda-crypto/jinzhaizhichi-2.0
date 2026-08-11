import React, { useState, useRef } from 'react';
import {
  Heart,
  Plus,
  Image as ImageIcon,
  BookOpen,
  Calendar,
  MapPin,
  Trash2,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DiaryEntry, PhotoAlbumItem, AnniversaryItem, PartnerProfile } from '../types';

interface SharedMemoriesProps {
  activePartner: PartnerProfile;
  otherPartner: PartnerProfile;
  diaries: DiaryEntry[];
  onAddDiary: (entry: Omit<DiaryEntry, 'id' | 'timestamp' | 'heartLikes' | 'comments'>) => void;
  onLikeDiary: (id: string) => void;
  onCommentDiary: (id: string, text: string) => void;
  onDeleteDiary?: (id: string) => void;
  onDeleteDiaryComment?: (diaryId: string, commentId: string) => void;
  albums: PhotoAlbumItem[];
  onAddPhoto: (photo: Omit<PhotoAlbumItem, 'id' | 'uploadDate' | 'likes' | 'comments'>) => void;
  onLikePhoto: (id: string) => void;
  onCommentPhoto: (id: string, text: string) => void;
  onDeletePhoto?: (id: string) => void;
  onDeletePhotoComment?: (photoId: string, commentId: string) => void;
  anniversaries: AnniversaryItem[];
  onAddAnniversary: (item: Omit<AnniversaryItem, 'id'>) => void;
  onUpdateAnniversary?: (id: string, item: Omit<AnniversaryItem, 'id'>) => void;
  onDeleteAnniversary?: (id: string) => void;
}

export const SharedMemories: React.FC<SharedMemoriesProps> = ({
  activePartner,
  otherPartner,
  diaries,
  onAddDiary,
  onLikeDiary,
  onCommentDiary,
  onDeleteDiary,
  onDeleteDiaryComment,
  albums,
  onAddPhoto,
  onLikePhoto,
  onCommentPhoto,
  onDeletePhoto,
  onDeletePhotoComment,
  anniversaries,
  onAddAnniversary,
  onUpdateAnniversary,
  onDeleteAnniversary
}) => {
  const [subTab, setSubTab] = useState<'diary' | 'album' | 'anniversary'>('diary');

  // File upload ref for photo album
  const albumFileInputRef = useRef<HTMLInputElement | null>(null);

  // Diary modal state
  const [showDiaryModal, setShowDiaryModal] = useState(false);
  const [diaryTitle, setDiaryTitle] = useState('');
  const [diaryContent, setDiaryContent] = useState('');
  const [diaryTags, setDiaryTags] = useState('思念,重逢');
  const [diaryPhotoUrl, setDiaryPhotoUrl] = useState('');
  const [diaryCommentInput, setDiaryCommentInput] = useState<Record<string, string>>({});

  // Album modal state
  const [showAlbumModal, setShowAlbumModal] = useState(false);
  const [albumTitle, setAlbumTitle] = useState('');
  const [albumUrl, setAlbumUrl] = useState('');
  const [albumCaption, setAlbumCaption] = useState('');
  const [albumCategory, setAlbumCategory] = useState<'reunion' | 'travel' | 'daily' | 'milestone'>('travel');
  const [albumCommentInput, setAlbumCommentInput] = useState<Record<string, string>>({});

  // Anniversary modal state
  const [showAnniModal, setShowAnniModal] = useState(false);
  const [editingAnniversaryId, setEditingAnniversaryId] = useState<string | null>(null);
  const [anniTitle, setAnniTitle] = useState('');
  const [anniDate, setAnniDate] = useState('2026-09-01');
  const [anniNotes, setAnniNotes] = useState('');
  const [anniIsCountdown, setAnniIsCountdown] = useState(false);



  const handleCreateDiary = () => {
    if (!diaryTitle.trim() || !diaryContent.trim()) return;
    onAddDiary({
      author: activePartner.id,
      title: diaryTitle,
      content: diaryContent,
      tags: diaryTags.split(',').map((t) => t.trim()).filter(Boolean),
      photos: diaryPhotoUrl ? [diaryPhotoUrl] : undefined,
      location: `${activePartner.city} • 近在咫尺`
    });
    setDiaryTitle('');
    setDiaryContent('');
    setDiaryPhotoUrl('');
    setShowDiaryModal(false);
  };

  const handleAlbumFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setAlbumUrl(evt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePhoto = () => {
    if (!albumTitle.trim() || !albumUrl.trim()) return;
    onAddPhoto({
      title: albumTitle,
      category: albumCategory,
      url: albumUrl,
      caption: albumCaption,
      uploader: activePartner.id
    });
    setAlbumTitle('');
    setAlbumUrl('');
    setAlbumCaption('');
    setShowAlbumModal(false);
  };

  const handleCreateAnniversary = () => {
    if (!anniTitle.trim()) return;
    onAddAnniversary({
      title: anniTitle,
      date: anniDate,
      type: 'custom',
      isCountdown: anniIsCountdown, // 👈 动态获取开关状态
      notes: anniNotes
    });
    setAnniTitle('');
    setAnniNotes('');
    setShowAnniModal(false);
  };

  return (
    <div className="p-4 space-y-4 bg-stone-50 min-h-full">
      {/* Sub-navigation Tabs */}
      <div className="bg-white rounded-[1.75rem] p-1.5 shadow-md shadow-stone-200/40 border border-stone-200/80 flex gap-1">
        <button
          onClick={() => setSubTab('diary')}
          className={`flex-1 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${subTab === 'diary' ? 'bg-stone-800 text-stone-100 shadow-xs' : 'text-stone-500 hover:bg-stone-100'
            }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>双人悄悄话</span>
        </button>
        <button
          onClick={() => setSubTab('album')}
          className={`flex-1 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${subTab === 'album' ? 'bg-stone-800 text-stone-100 shadow-xs' : 'text-stone-500 hover:bg-stone-100'
            }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>共同相册</span>
        </button>
        <button
          onClick={() => setSubTab('anniversary')}
          className={`flex-1 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${subTab === 'anniversary' ? 'bg-stone-800 text-stone-100 shadow-xs' : 'text-stone-500 hover:bg-stone-100'
            }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>纪念日</span>
        </button>
      </div>

      {/* Sub-tab 1: Dual Love Diary (双人悄悄话) */}
      {subTab === 'diary' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-800">悄悄话记录 ({diaries.length})</span>
            <button
              onClick={() => setShowDiaryModal(true)}
              className="text-xs bg-stone-800 hover:bg-stone-900 text-stone-100 px-3.5 py-1.5 rounded-full font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>写悄悄话</span>
            </button>
          </div>

          <div className="space-y-3">
            {diaries.map((entry) => {
              const authorName = entry.author === 'partnerA' ? '小明' : '小红';
              const liked = entry.heartLikes.includes(activePartner.id);

              return (
                <div
                  key={entry.id}
                  className="bg-white rounded-[2rem] p-5 shadow-xl shadow-stone-200/40 border border-stone-200/80 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-stone-100 text-stone-700 font-bold flex items-center justify-center text-xs border border-stone-200">
                        {authorName[0]}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-800">{entry.title}</div>
                        <div className="text-[10px] text-stone-400">由 {authorName} 记于 {entry.timestamp}</div>
                      </div>
                    </div>
                    {entry.location && (
                      <span className="text-[10px] text-stone-400 bg-stone-50 px-2.5 py-0.5 rounded-full flex items-center gap-0.5 border border-stone-200">
                        <MapPin className="w-2.5 h-2.5 text-stone-400" />
                        <span>{entry.location}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap">{entry.content}</p>

                  {entry.photos && entry.photos.length > 0 && (
                    <div className="rounded-2xl overflow-hidden max-h-48 border border-stone-200">
                      <img src={entry.photos[0]} alt="Diary photo" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                    <div className="flex items-center gap-1">
                      {entry.tags.map((tag, idx) => (
                        <span key={idx} className="bg-stone-100 text-stone-600 text-[10px] px-2 py-0.5 rounded-md font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onLikeDiary(entry.id)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-colors ${liked ? 'bg-amber-100 text-amber-800 font-bold' : 'bg-stone-50 text-stone-500 border border-stone-200'
                          }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-amber-500 text-amber-500' : ''}`} />
                        <span>{entry.heartLikes.length}</span>
                      </button>
                      {onDeleteDiary && (
                        <button
                          onClick={() => onDeleteDiary(entry.id)}
                          className="p-1 text-stone-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-0.5 text-xs font-medium cursor-pointer"
                          title="删除悄悄话"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>删除</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Comments Thread */}
                  <div className="bg-stone-50 rounded-2xl p-2.5 space-y-1.5 text-xs border border-stone-200">
                    {entry.comments.map((c) => {
                      const authorName = c.author === 'partnerA' ? '小明' : '小红';
                      return (
                        <div key={c.id} className="text-[11px] text-stone-700 flex items-center justify-between group">
                          <div className="break-all pr-2">
                            <strong className="text-stone-900">{authorName}: </strong>
                            <span>{c.text}</span>
                            <span className="text-[9px] text-stone-400 ml-2 font-mono">{c.timestamp}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => {
                                setDiaryCommentInput({
                                  ...diaryCommentInput,
                                  [entry.id]: `回复 @${authorName}: `
                                });
                              }}
                              className="text-[10px] text-amber-700 hover:text-amber-900 font-bold shrink-0 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              回复
                            </button>
                            {onDeleteDiaryComment && (
                              <button
                                onClick={() => onDeleteDiaryComment(entry.id, c.id)}
                                className="text-[10px] text-stone-400 hover:text-rose-500 font-medium shrink-0 transition-colors cursor-pointer"
                                title="撤回或删除此条回复"
                              >
                                删除
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={diaryCommentInput[entry.id] || ''}
                        onChange={(e) => setDiaryCommentInput({ ...diaryCommentInput, [entry.id]: e.target.value })}
                        placeholder="静静回复一条留言..."
                        className="flex-1 bg-white border border-stone-200 rounded-xl px-2.5 py-1 text-xs focus:outline-none focus:border-stone-400"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const txt = diaryCommentInput[entry.id];
                            if (!txt) return;
                            onCommentDiary(entry.id, txt);
                            setDiaryCommentInput({ ...diaryCommentInput, [entry.id]: '' });
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          const txt = diaryCommentInput[entry.id];
                          if (!txt) return;
                          onCommentDiary(entry.id, txt);
                          setDiaryCommentInput({ ...diaryCommentInput, [entry.id]: '' });
                        }}
                        className="bg-stone-800 text-stone-100 text-[11px] px-3 py-1 rounded-xl font-bold shadow-xs cursor-pointer"
                      >
                        发送
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-tab 2: Shared Photo Album (共同相册) */}
      {subTab === 'album' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-800">相册留影 ({albums.length})</span>
            <button
              onClick={() => setShowAlbumModal(true)}
              className="text-xs bg-stone-800 hover:bg-stone-900 text-stone-100 px-3.5 py-1.5 rounded-full font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>上传照片</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {albums.map((photo) => {
              const liked = photo.likes.includes(activePartner.id);
              return (
                <div key={photo.id} className="bg-white rounded-[2rem] overflow-hidden shadow-xl shadow-stone-200/40 border border-stone-200/80">
                  <div className="relative h-48">
                    <img src={photo.url} alt={photo.title} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 bg-stone-950/70 text-stone-200 text-[10px] px-2.5 py-0.5 rounded-full backdrop-blur-xs font-medium border border-stone-800">
                      {photo.category === 'travel' && '✈️ 陪伴旅行'}
                      {photo.category === 'reunion' && '🫂 重逢时刻'}
                      {photo.category === 'milestone' && '🎉 纪念日'}
                      {photo.category === 'daily' && '☕ 日常碎片'}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-stone-800">{photo.title}</div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onLikePhoto(photo.id)}
                          className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs ${liked ? 'bg-amber-100 text-amber-800 font-bold' : 'bg-stone-100 text-stone-500'
                            }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-amber-500 text-amber-500' : ''}`} />
                          <span>{photo.likes.length}</span>
                        </button>
                        {onDeletePhoto && (
                          <button
                            onClick={() => onDeletePhoto(photo.id)}
                            className="p-1 text-stone-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-0.5 text-xs font-medium"
                            title="删除照片"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>删除</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-stone-600">{photo.caption}</p>

                    {/* Comments */}
                    <div className="bg-stone-50 rounded-2xl p-2.5 space-y-1 text-xs border border-stone-200">
                      {photo.comments.map((c) => {
                        const authorName = c.author === 'partnerA' ? '小明' : '小红';
                        return (
                          <div key={c.id} className="text-[11px] text-stone-700 flex items-center justify-between group">
                            <div className="break-all pr-2">
                              <strong className="text-stone-900">{authorName}: </strong>
                              <span>{c.text}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => {
                                  setAlbumCommentInput({
                                    ...albumCommentInput,
                                    [photo.id]: `回复 @${authorName}: `
                                  });
                                }}
                                className="text-[10px] text-amber-700 hover:text-amber-900 font-bold shrink-0 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                              >
                                回复
                              </button>
                              {onDeletePhotoComment && (
                                <button
                                  onClick={() => onDeletePhotoComment(photo.id, c.id)}
                                  className="text-[10px] text-stone-400 hover:text-rose-500 font-medium shrink-0 transition-colors cursor-pointer"
                                  title="撤回或删除此条回复"
                                >
                                  删除
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={albumCommentInput[photo.id] || ''}
                          onChange={(e) => setAlbumCommentInput({ ...albumCommentInput, [photo.id]: e.target.value })}
                          placeholder="给这张照片留言..."
                          className="flex-1 bg-white border border-stone-200 rounded-xl px-2.5 py-1 text-xs focus:outline-none focus:border-stone-400"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const txt = albumCommentInput[photo.id];
                              if (!txt) return;
                              onCommentPhoto(photo.id, txt);
                              setAlbumCommentInput({ ...albumCommentInput, [photo.id]: '' });
                            }
                          }}
                        />
                        <button
                          onClick={() => {
                            const txt = albumCommentInput[photo.id];
                            if (!txt) return;
                            onCommentPhoto(photo.id, txt);
                            setAlbumCommentInput({ ...albumCommentInput, [photo.id]: '' });
                          }}
                          className="bg-stone-800 text-stone-100 text-[11px] px-3 py-1 rounded-xl font-bold shadow-xs cursor-pointer"
                        >
                          评论
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-tab 3: Anniversaries (纪念日与倒计时) */}
      {subTab === 'anniversary' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-800">纪念日与重要时刻管理</span>
            <button
              onClick={() => {
                // 重置表单并打开新建弹窗
                setEditingAnniversaryId(null);
                setAnniTitle('');
                setAnniDate('');
                setAnniNotes('');
                setAnniIsCountdown(false);
                setShowAnniModal(true);
              }}
              className="text-xs bg-stone-800 hover:bg-stone-900 text-stone-100 px-3.5 py-1.5 rounded-full font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新建纪念日/倒计时</span>
            </button>
          </div>

          {/* 模块一：正向累加纪念日（例如：相恋纪念日，天数越来越大） */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider px-1">
              ❤️ 正向纪念日（已过去的天数）
            </div>
            {anniversaries.filter(a => !a.isCountdown).map((a) => {
              // 计算过去的天数
              const diffTime = new Date().getTime() - new Date(a.date).getTime();
              const passedDays = Math.max(0, Math.floor(diffTime / (1000 * 3600 * 24)));
              return (
                <div key={a.id} className="bg-white rounded-[2rem] p-4 shadow-xl shadow-stone-200/40 border border-stone-200/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-stone-800">{a.title}</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">{a.date} • {a.notes}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right whitespace-nowrap flex items-baseline gap-1 shrink-0">
                      <span className="text-2xl font-black text-rose-500 leading-none">
                        {passedDays}
                      </span>
                      <span className="text-xs text-stone-500 font-bold leading-none shrink-0">天</span>
                    </div>
                    {/* 编辑按钮 */}
                    <button
                      onClick={() => {
                        setEditingAnniversaryId(a.id);
                        setAnniTitle(a.title);
                        setAnniDate(a.date);
                        setAnniNotes(a.notes || '');
                        setAnniIsCountdown(!!a.isCountdown);
                        setShowAnniModal(true);
                      }}
                      className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-100 rounded-xl transition-colors text-xs font-medium shrink-0"
                      title="编辑"
                    >
                      ✏️
                    </button>
                    {onDeleteAnniversary && (
                      <button
                        onClick={() => onDeleteAnniversary(a.id)}
                        className="p-1.5 text-stone-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1 text-xs font-medium shrink-0"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 模块二：未来倒计时（例如：生日、下次见面，天数越来越少） */}
          <div className="space-y-2.5 pt-2">
            <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider px-1">
              ⏳ 重要时刻倒计时（距离未来的天数）
            </div>
            {anniversaries.filter(a => a.isCountdown).map((a) => {
              // 计算未来的倒计时天数
              const diffTime = new Date(a.date).getTime() - new Date().getTime();
              const leftDays = Math.max(0, Math.ceil(diffTime / (1000 * 3600 * 24)));
              return (
                <div key={a.id} className="bg-white rounded-[2rem] p-4 shadow-xl shadow-stone-200/40 border border-stone-200/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-stone-800">{a.title}</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">{a.date} • {a.notes}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right whitespace-nowrap flex items-baseline gap-1 shrink-0">
                      <span className="text-2xl font-black text-indigo-600 leading-none">
                        {leftDays}
                      </span>
                      <span className="text-xs text-stone-500 font-bold leading-none shrink-0">天</span>
                    </div>
                    {/* 编辑按钮 */}
                    <button
                      onClick={() => {
                        setEditingAnniversaryId(a.id);
                        setAnniTitle(a.title);
                        setAnniDate(a.date);
                        setAnniNotes(a.notes || '');
                        setAnniIsCountdown(!!a.isCountdown);
                        setShowAnniModal(true);
                      }}
                      className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-100 rounded-xl transition-colors text-xs font-medium shrink-0"
                      title="编辑"
                    >
                      ✏️
                    </button>
                    {onDeleteAnniversary && (
                      <button
                        onClick={() => onDeleteAnniversary(a.id)}
                        className="p-1.5 text-stone-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1 text-xs font-medium shrink-0"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 新建/编辑纪念日弹窗 */}
      <AnimatePresence>
        {showAnniModal && (
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-5 w-full max-w-sm space-y-3 shadow-2xl border border-stone-200"
            >
              <div className="text-sm font-bold text-stone-800">
                {editingAnniversaryId ? '编辑纪念日/倒计时' : '新建纪念日/倒计时'}
              </div>

              <input
                type="text"
                value={anniTitle}
                onChange={(e) => setAnniTitle(e.target.value)}
                placeholder="标题 (如: 相恋纪念日 / 小红生日)"
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />

              <input
                type="date"
                value={anniDate}
                onChange={(e) => setAnniDate(e.target.value)}
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />

              <textarea
                value={anniNotes}
                onChange={(e) => setAnniNotes(e.target.value)}
                placeholder="备注说明..."
                rows={2}
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />

              <label className="flex items-center space-x-2 text-xs text-stone-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={anniIsCountdown}
                  onChange={(e) => setAnniIsCountdown(e.target.checked)}
                  className="rounded border-stone-300 text-stone-800 focus:ring-0"
                />
                <span>设为“未来倒计时”（勾选后计算距离未来的天数，不勾选则为正向累加天数）</span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowAnniModal(false)}
                  className="flex-1 text-xs py-2.5 bg-stone-100 text-stone-600 rounded-xl font-bold hover:bg-stone-200 transition"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    if (!anniTitle || !anniDate) return;
                    if (editingAnniversaryId && onUpdateAnniversary) {
                      onUpdateAnniversary(editingAnniversaryId, {
                        title: anniTitle,
                        date: anniDate,
                        notes: anniNotes,
                        isCountdown: anniIsCountdown
                      });
                    } else if (onAddAnniversary) {
                      onAddAnniversary({
                        title: anniTitle,
                        date: anniDate,
                        notes: anniNotes,
                        isCountdown: anniIsCountdown
                      });
                    }
                    setShowAnniModal(false);
                  }}
                  className="flex-1 text-xs py-2.5 bg-stone-800 text-stone-100 rounded-xl font-bold hover:bg-stone-900 transition shadow-xs"
                >
                  保存
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Write Diary Modal */}
      <AnimatePresence>
        {showDiaryModal && (
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-5 w-full max-w-sm space-y-3 shadow-2xl border border-stone-200"
            >
              <div className="text-sm font-bold text-stone-800">写一封双人悄悄话</div>
              <input
                type="text"
                value={diaryTitle}
                onChange={(e) => setDiaryTitle(e.target.value)}
                placeholder="标题..."
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />
              <textarea
                value={diaryContent}
                onChange={(e) => setDiaryContent(e.target.value)}
                placeholder="记录心情、感悟或想念..."
                rows={4}
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <label className="cursor-pointer bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs px-3 py-2 rounded-xl border border-stone-200 transition flex items-center space-x-1">
                    <span>📂 选择本地图片</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setDiaryPhotoUrl(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  {diaryPhotoUrl && (
                    <span className="text-[10px] text-emerald-600 font-medium">已选择图片 ✓</span>
                  )}
                </div>
                <input
                  type="text"
                  value={diaryPhotoUrl}
                  onChange={(e) => setDiaryPhotoUrl(e.target.value)}
                  placeholder="或者直接粘贴图片URL链接"
                  className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowDiaryModal(false)}
                  className="flex-1 text-xs py-2 bg-stone-100 text-stone-600 rounded-xl font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateDiary}
                  className="flex-1 text-xs py-2 bg-stone-800 text-stone-100 rounded-xl font-bold shadow-xs"
                >
                  发布
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload Album Modal */}
      <AnimatePresence>
        {showAlbumModal && (
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-5 w-full max-w-sm space-y-3 shadow-2xl border border-stone-200"
            >
              <div className="text-sm font-bold text-stone-800">上传相册瞬间</div>
              <input
                type="text"
                value={albumTitle}
                onChange={(e) => setAlbumTitle(e.target.value)}
                placeholder="照片标题..."
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />

              {/* Local File Selector Area */}
              <div className="space-y-1.5">
                <div
                  onClick={() => albumFileInputRef.current?.click()}
                  className="border-2 border-dashed border-stone-300 hover:border-amber-500 bg-stone-50 rounded-2xl p-3 text-center cursor-pointer transition-colors"
                >
                  {albumUrl ? (
                    <div className="relative h-32 rounded-xl overflow-hidden border border-stone-200 group">
                      <img src={albumUrl} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-stone-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                        点击重新选择照片
                      </div>
                    </div>
                  ) : (
                    <div className="py-3 text-stone-500 space-y-1">
                      <Upload className="w-6 h-6 mx-auto text-amber-500" />
                      <div className="text-xs font-bold text-stone-700">点击选择手机 / 电脑本地图片</div>
                      <div className="text-[10px] text-stone-400">选择照片直接上传预览</div>
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  ref={albumFileInputRef}
                  onChange={handleAlbumFileSelect}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <input
                type="text"
                value={albumCaption}
                onChange={(e) => setAlbumCaption(e.target.value)}
                placeholder="一句话描述这瞬间..."
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowAlbumModal(false)}
                  className="flex-1 text-xs py-2 bg-stone-100 text-stone-600 rounded-xl font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleCreatePhoto}
                  className="flex-1 text-xs py-2 bg-stone-800 text-stone-100 rounded-xl font-bold shadow-xs"
                >
                  确定上传
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Anniversary Modal */}
      <AnimatePresence>
        {showAnniModal && (
          <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-5 w-full max-w-sm space-y-3 shadow-2xl border border-stone-200"
            >
              <div className="text-sm font-bold text-stone-800">新建重要纪念日</div>
              <input
                type="text"
                value={anniTitle}
                onChange={(e) => setAnniTitle(e.target.value)}
                placeholder="纪念日名称..."
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />

              {/* 类型选择：正向纪念日 / 倒计时 */}
              <div className="flex items-center gap-2 bg-stone-100 p-1.5 rounded-2xl mb-3">
                <button
                  type="button"
                  onClick={() => setAnniIsCountdown(false)}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${!anniIsCountdown
                    ? 'bg-stone-900 text-stone-100 shadow-md'
                    : 'text-stone-500 hover:text-stone-900'
                    }`}
                >
                  ❤️ 正向纪念日 (已过去)
                </button>
                <button
                  type="button"
                  onClick={() => setAnniIsCountdown(true)}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${anniIsCountdown
                    ? 'bg-stone-900 text-stone-100 shadow-md'
                    : 'text-stone-500 hover:text-stone-900'
                    }`}
                >
                  ⏳ 未来倒计时 (距未来)
                </button>
              </div>

              <input
                type="date"
                value={anniDate}
                onChange={(e) => setAnniDate(e.target.value)}
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />
              <input
                type="text"
                value={anniNotes}
                onChange={(e) => setAnniNotes(e.target.value)}
                placeholder="备注或感悟..."
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-stone-400"
              />
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowAnniModal(false)}
                  className="flex-1 text-xs py-2 bg-stone-100 text-stone-600 rounded-xl font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateAnniversary}
                  className="flex-1 text-xs py-2 bg-stone-800 text-stone-100 rounded-xl font-bold shadow-xs"
                >
                  确定添加
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
