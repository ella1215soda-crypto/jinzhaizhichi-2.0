export type PartnerId = 'partnerA' | 'partnerB';

export interface PartnerProfile {
  id: PartnerId;
  name: string;
  avatar: string;
  city: string;
  timezone: string; // e.g. "UTC+8" or "UTC+9"
  timeOffsetHours: number;
  weather: {
    temp: number;
    condition: string; // e.g. "Sunny", "Rainy", "Cloudy", "Snowy"
    icon: string;
  };
  status: string; // e.g., "🎧 听歌中", "📖 正在背单词", "☕ 努力工作中", "😴 准备睡觉"
  battery: number;
  moodToday: {
    emoji: string;
    label: string;
    note: string;
    updatedAt: string;
  };
  avatarSetup: {
    hair: string;
    outfit: string;
    headwear: string;
    accessory: string;
    bgRoom: string;
  };
}

export interface MissYouLog {
  id: string;
  from: PartnerId;
  to: PartnerId;
  type: 'heartbeat' | 'preset' | 'custom' | 'hug' | 'water' | 'kiss';
  message: string;
  timestamp: string;
  read: boolean;
  repliedMessage?: string;
}

export interface ScheduledPush {
  id: string;
  title: string;
  time: string; // "22:00"
  frequency: 'daily' | 'workday' | 'weekend';
  sender: PartnerId;
  enabled: boolean;
}

export interface DiaryEntry {
  id: string;
  author: PartnerId;
  title: string;
  content: string;
  tags: string[];
  photos?: string[];
  location?: string;
  timestamp: string;
  heartLikes: PartnerId[];
  comments: {
    id: string;
    author: PartnerId;
    text: string;
    timestamp: string;
  }[];
}

export interface PhotoAlbumItem {
  id: string;
  title: string;
  category: 'reunion' | 'travel' | 'daily' | 'milestone';
  url: string;
  caption: string;
  uploader: PartnerId;
  uploadDate: string;
  likes: PartnerId[];
  comments: {
    id: string;
    author: PartnerId;
    text: string;
    timestamp: string;
  }[];
}

export interface AnniversaryItem {
  id: string;
  title: string;
  date: string;
  type: 'together' | 'reunion' | 'birthday' | 'custom';
  isCountdown: boolean;
  notes: string;
}

export interface PartnerLocation {
  partnerId: PartnerId;
  city: string;
  district: string;
  placeName: string;
  lat: number;
  lng: number;
  updatedAt: string;
  distanceKm: number;
  batteryLevel: number;
  isCharging: boolean;
  weatherDesc: string;
  speed: string;
}

export interface DanmakuItem {
  id: string;
  sender: PartnerId;
  text: string;
  color: string;
  timestamp: number;
}

export interface VocabWord {
  id: string;
  word: string;
  phonetic: string;
  translation: string;
  example: string;
  exampleTrans: string;
  category: 'romance' | 'cet4' | 'cet6' | 'ielts' | 'daily';
}

export interface FarmTile {
  id: number;
  cropId?: string; // e.g. "rose", "strawberry", "sunflower", "heart_berry"
  plantedAt?: number;
  growthStage: number; // 0: empty, 1: seed, 2: sprout, 3: blooming, 4: ready
  watered: boolean;
  needsWater: boolean;
}

export interface CropInfo {
  id: string;
  name: string;
  growTimeSeconds: number;
  seedCost: number;
  harvestRevenue: number;
  exp: number;
  icon: string;
  color: string;
}

export interface TreasureTile {
  id: number;
  revealed: boolean;
  hasChest: boolean;
  clue?: string;
}

export interface CoupleTask {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  category: 'daily' | 'weekly' | 'sweet';
  completedA: boolean;
  completedB: boolean;
}
