import {
  PartnerProfile,
  MissYouLog,
  ScheduledPush,
  DiaryEntry,
  PhotoAlbumItem,
  AnniversaryItem,
  VocabWord,
  CropInfo,
  FarmTile,
  CoupleTask,
  PartnerLocation
} from '../types';

export const INITIAL_PARTNER_A: PartnerProfile = {
  id: 'partnerA',
  name: '小明',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  city: '北京',
  timezone: 'UTC+8',
  timeOffsetHours: 0,
  weather: {
    temp: 24,
    condition: '微风清爽',
    icon: '🌤️'
  },
  status: '☕ 专注阅读中',
  battery: 88,
  moodToday: {
    emoji: '🌿',
    label: '沉静从容',
    note: '今天北京的风很轻，路过咖啡馆时想起我们一起看过的书。',
    updatedAt: '10:30'
  },
  avatarSetup: {
    hair: '短发造型',
    outfit: '灰调羊绒衫',
    headwear: '无',
    accessory: '复古手表',
    bgRoom: '极简书房'
  }
};

export const INITIAL_PARTNER_B: PartnerProfile = {
  id: 'partnerB',
  name: '小红',
  avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
  city: '东京',
  timezone: 'UTC+9',
  timeOffsetHours: 1,
  weather: {
    temp: 20,
    condition: '细雨微润',
    icon: '🌧️'
  },
  status: '🎧 听黑胶唱片',
  battery: 65,
  moodToday: {
    emoji: '🍵',
    label: '温暖恬淡',
    note: '东京雨后的树叶格外干净，静静感受时光的流淌。',
    updatedAt: '11:15'
  },
  avatarSetup: {
    hair: '长卷发',
    outfit: '燕麦色针织开衫',
    headwear: '无',
    accessory: '温暖热茶',
    bgRoom: '和风茶室'
  }
};

export const INITIAL_LOCATIONS: Record<string, PartnerLocation> = {
  partnerA: {
    partnerId: 'partnerA',
    city: '北京',
    district: '朝阳区',
    placeName: '三里屯独立咖啡书店',
    lat: 39.934,
    lng: 116.455,
    updatedAt: '3分钟前',
    distanceKm: 2098,
    batteryLevel: 88,
    isCharging: false,
    weatherDesc: '24℃ 🌤️ 晴朗',
    speed: '静止 • 休息中'
  },
  partnerB: {
    partnerId: 'partnerB',
    city: '东京',
    district: '涉谷区',
    placeName: '代官山茑屋书店',
    lat: 35.649,
    lng: 139.702,
    updatedAt: '1分钟前',
    distanceKm: 2098,
    batteryLevel: 65,
    isCharging: true,
    weatherDesc: '20℃ 🌧️ 微雨',
    speed: '静止 • 阅读中'
  }
};

export const INITIAL_MISS_YOU_LOGS: MissYouLog[] = [
  {
    id: 'm1',
    from: 'partnerA',
    to: 'partnerB',
    type: 'heartbeat',
    message: '💓 小明向你发送了一次深度心跳想念！（震动提示）',
    timestamp: '10:12',
    read: true,
    repliedMessage: '收到啦！抱抱🫂'
  },
  {
    id: 'm2',
    from: 'partnerB',
    to: 'partnerA',
    type: 'water',
    message: '🍵 提醒你该喝水啦，别光顾着盯屏幕哦！',
    timestamp: '11:00',
    read: true
  }
];

export const INITIAL_SCHEDULED_PUSHES: ScheduledPush[] = [
  {
    id: 'sp1',
    title: '晚安深情问候',
    time: '22:30',
    frequency: 'daily',
    sender: 'partnerA',
    enabled: true
  },
  {
    id: 'sp2',
    title: '早起互道加油',
    time: '08:00',
    frequency: 'workday',
    sender: 'partnerB',
    enabled: true
  }
];

export const INITIAL_DIARIES: DiaryEntry[] = [
  {
    id: 'd1',
    author: 'partnerA',
    title: '异地第 520 天的小感悟',
    content: '今天在看片房间和你一起看完了《星际穿越》。虽然我们隔着 1,280 公里，但当电影里播放到那一幕时，你在语音里小声吸鼻子，我立刻感受到了你的情绪。只要心在一起，距离不过是地图上的一个数字。',
    tags: ['同屏看片', '思念', '重逢倒计时'],
    photos: ['https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=600&q=80'],
    location: '北京 • 朝阳',
    timestamp: '2026-08-08 21:40',
    heartLikes: ['partnerA', 'partnerB'],
    comments: [
      {
        id: 'c1',
        author: 'partnerB',
        text: '下次见面我一定要紧紧抱住你至少三分钟不松手！哭哭表情🥺',
        timestamp: '2026-08-08 22:05'
      }
    ]
  },
  {
    id: 'd2',
    author: 'partnerB',
    title: '同桌背单词打卡第一天！',
    content: '今天和小明在同桌模式下背完了 30 个情侣浪漫词汇！最后比拼谁记得快，我稍微赢了一点点哈哈~ 这种一起努力的感觉真好！',
    tags: ['同桌背单词', '共同成长'],
    timestamp: '2026-08-09 19:15',
    heartLikes: ['partnerA'],
    comments: [
      {
        id: 'c2',
        author: 'partnerA',
        text: '明天我一定会反超你的，小学霸！',
        timestamp: '2026-08-09 19:30'
      }
    ]
  }
];

export const INITIAL_ALBUMS: PhotoAlbumItem[] = [
  {
    id: 'p1',
    title: '云南大理环洱海之旅',
    category: 'travel',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    caption: '那天的阳光很暖，风也很甜，我们约好每年都要去一个新城市！',
    uploader: 'partnerA',
    uploadDate: '2026-07-15',
    likes: ['partnerA', 'partnerB'],
    comments: [
      {
        id: 'c_p1',
        author: 'partnerB',
        text: '好想念大理的云和凉鸡米线！',
        timestamp: '07-15 18:20'
      }
    ]
  },
  {
    id: 'p2',
    title: '机场分别前的最后一抱',
    category: 'reunion',
    url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80',
    caption: '安检口前依依不舍，但我知道下一次拥抱已经在倒计时里啦。',
    uploader: 'partnerB',
    uploadDate: '2026-06-01',
    likes: ['partnerA', 'partnerB'],
    comments: []
  },
  {
    id: 'p3',
    title: '一周年纪念日烛光晚餐',
    category: 'milestone',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    caption: '虽然是同屏视频连线吃的“隔空烛光晚餐”，依然超级有仪式感！',
    uploader: 'partnerA',
    uploadDate: '2026-05-20',
    likes: ['partnerA', 'partnerB'],
    comments: []
  }
];

export const INITIAL_ANNIVERSARIES: AnniversaryItem[] = [
  {
    id: 'a1',
    title: '相恋纪念日',
    date: '2025-03-14',
    type: 'together',
    isCountdown: false,
    notes: '从那天起，我的人生里多了一份定格的温暖。'
  },
  {
    id: 'a2',
    title: '下一次机场拥抱重逢',
    date: '2026-08-22',
    type: 'reunion',
    isCountdown: true,
    notes: '已经买好了北京飞东京的机票，倒计时开始！'
  },
  {
    id: 'a3',
    title: '小红的生日',
    date: '2026-11-12',
    type: 'birthday',
    isCountdown: true,
    notes: '秘密筹备惊喜礼盒中...'
  }
];

export const INITIAL_VOCAB_WORDS: VocabWord[] = [
  {
    id: 'vw1',
    word: 'Affection',
    phonetic: '/əˈfek.ʃən/',
    translation: 'n. 喜爱；深情；慈爱',
    example: 'Distance never decreases my affection for you.',
    exampleTrans: '距离从未减少我对你的深情。',
    category: 'romance'
  },
  {
    id: 'vw2',
    word: 'Chivalry',
    phonetic: '/ˈʃɪv.əl.ri/',
    translation: 'n. 骑士精神；彬彬有礼',
    example: 'True chivalry is paying attention to every small detail of your loved one.',
    exampleTrans: '真正的骑士精神是关注心爱之人的每一个小细节。',
    category: 'romance'
  },
  {
    id: 'vw3',
    word: 'Yearning',
    phonetic: '/ˈjɜː.nɪŋ/',
    translation: 'n./adj. 渴望；思念；切望',
    example: 'Late at night, the yearning for your embrace fills my heart.',
    exampleTrans: '深夜里，对你拥抱的思念填满了我的心房。',
    category: 'romance'
  },
  {
    id: 'vw4',
    word: 'Serendipity',
    phonetic: '/ˌser.ənˈdɪp.ə.ti/',
    translation: 'n. 意外发现的美好事物；机缘巧合',
    example: 'Meeting you was the greatest serendipity of my life.',
    exampleTrans: '遇见你是我一生中最美好的机缘巧合。',
    category: 'romance'
  },
  {
    id: 'vw5',
    word: 'Perseverance',
    phonetic: '/ˌpɜː.sɪˈvɪə.rəns/',
    translation: 'n. 坚忍；不屈不挠',
    example: 'Our perseverance in this long-distance journey will bring us to a sweet home.',
    exampleTrans: '我们在异地恋旅程中的坚守，必将带领我们走向甜美温暖的家。',
    category: 'cet6'
  }
];

export const CROPS_CONFIG: Record<string, CropInfo> = {
  rose: {
    id: 'rose',
    name: '热恋玫瑰',
    growTimeSeconds: 10,
    seedCost: 20,
    harvestRevenue: 50,
    exp: 15,
    icon: '🌹',
    color: 'bg-rose-100 text-rose-600 border-rose-300'
  },
  strawberry: {
    id: 'strawberry',
    name: '甜蜜草莓',
    growTimeSeconds: 15,
    seedCost: 35,
    harvestRevenue: 90,
    exp: 25,
    icon: '🍓',
    color: 'bg-red-100 text-red-600 border-red-300'
  },
  sunflower: {
    id: 'sunflower',
    name: '阳光向日葵',
    growTimeSeconds: 20,
    seedCost: 50,
    harvestRevenue: 130,
    exp: 35,
    icon: '🌻',
    color: 'bg-amber-100 text-amber-600 border-amber-300'
  },
  heart_berry: {
    id: 'heart_berry',
    name: '连心果',
    growTimeSeconds: 30,
    seedCost: 100,
    harvestRevenue: 280,
    exp: 70,
    icon: '💖',
    color: 'bg-pink-100 text-pink-600 border-pink-300'
  }
};

export const INITIAL_FARM_TILES: FarmTile[] = [
  { id: 0, cropId: 'rose', plantedAt: Date.now() - 8000, growthStage: 3, watered: true, needsWater: false },
  { id: 1, cropId: 'strawberry', plantedAt: Date.now() - 16000, growthStage: 4, watered: true, needsWater: false },
  { id: 2, cropId: 'sunflower', plantedAt: Date.now() - 2000, growthStage: 1, watered: false, needsWater: true },
  { id: 3, growthStage: 0, watered: false, needsWater: false },
  { id: 4, growthStage: 0, watered: false, needsWater: false },
  { id: 5, growthStage: 0, watered: false, needsWater: false },
  { id: 6, growthStage: 0, watered: false, needsWater: false },
  { id: 7, growthStage: 0, watered: false, needsWater: false },
  { id: 8, growthStage: 0, watered: false, needsWater: false }
];

export const INITIAL_COUPLE_TASKS: CoupleTask[] = [
  {
    id: 't1',
    title: '发送一次心跳想念',
    description: '通过首页心跳按钮向对方传递一次手感震动/即时推送。',
    rewardCoins: 20,
    category: 'daily',
    completedA: true,
    completedB: false
  },
  {
    id: 't2',
    title: '同桌模式背单词 10 个',
    description: '进入同桌模式，陪伴彼此背完至少 10 个英词。',
    rewardCoins: 30,
    category: 'daily',
    completedA: true,
    completedB: true
  },
  {
    id: 't3',
    title: '在小院农场收割一次连心果',
    description: '共同浇水培育并收获一次情侣农场作物。',
    rewardCoins: 40,
    category: 'daily',
    completedA: false,
    completedB: true
  },
  {
    id: 't4',
    title: '同屏看片交流 15 分钟',
    description: '在看片房间内发送 3 条弹幕或语音互动。',
    rewardCoins: 50,
    category: 'weekly',
    completedA: true,
    completedB: false
  },
  {
    id: 't5',
    title: '更新一条共同日记或旧照',
    description: '分享今天生活里发现的微小幸福。',
    rewardCoins: 35,
    category: 'weekly',
    completedA: false,
    completedB: false
  }
];
