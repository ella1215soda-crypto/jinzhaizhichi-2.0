-- ====================================================================
-- 近在咫尺 (Close At Hand) 2.0 - Supabase PostgreSQL Database Schema
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Partner Profiles Table
CREATE TABLE IF NOT EXISTS partner_profiles (
  id VARCHAR(50) PRIMARY KEY, -- 'partnerA' or 'partnerB'
  name VARCHAR(100) NOT NULL,
  avatar TEXT,
  city VARCHAR(100),
  timezone VARCHAR(50),
  time_offset_hours INT DEFAULT 0,
  weather JSONB,
  status VARCHAR(255),
  battery INT DEFAULT 100,
  mood_today JSONB,
  avatar_setup JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Miss You Logs Table
CREATE TABLE IF NOT EXISTS miss_you_logs (
  id VARCHAR(100) PRIMARY KEY,
  from_partner VARCHAR(50) NOT NULL REFERENCES partner_profiles(id),
  to_partner VARCHAR(50) NOT NULL REFERENCES partner_profiles(id),
  type VARCHAR(50) NOT NULL, -- 'heartbeat', 'preset', 'custom', 'hug', 'water', 'kiss'
  message TEXT NOT NULL,
  timestamp VARCHAR(100) NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  replied_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Scheduled Pushes Table
CREATE TABLE IF NOT EXISTS scheduled_pushes (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  time VARCHAR(50) NOT NULL,
  frequency VARCHAR(50) NOT NULL, -- 'daily', 'workday', 'weekend'
  sender VARCHAR(50) NOT NULL REFERENCES partner_profiles(id),
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Diaries Table
CREATE TABLE IF NOT EXISTS diaries (
  id VARCHAR(100) PRIMARY KEY,
  author VARCHAR(50) NOT NULL REFERENCES partner_profiles(id),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  photos TEXT[] DEFAULT '{}',
  location VARCHAR(255),
  timestamp VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Diary Likes Table
CREATE TABLE IF NOT EXISTS diary_likes (
  diary_id VARCHAR(100) REFERENCES diaries(id) ON DELETE CASCADE,
  partner_id VARCHAR(50) REFERENCES partner_profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (diary_id, partner_id)
);

-- 7. Diary Comments Table
CREATE TABLE IF NOT EXISTS diary_comments (
  id VARCHAR(100) PRIMARY KEY,
  diary_id VARCHAR(100) REFERENCES diaries(id) ON DELETE CASCADE,
  author VARCHAR(50) NOT NULL REFERENCES partner_profiles(id),
  text TEXT NOT NULL,
  timestamp VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Photo Albums Table
CREATE TABLE IF NOT EXISTS photo_albums (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL, -- 'reunion', 'travel', 'daily', 'milestone'
  url TEXT NOT NULL,
  caption TEXT,
  uploader VARCHAR(50) NOT NULL REFERENCES partner_profiles(id),
  upload_date VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Photo Likes Table
CREATE TABLE IF NOT EXISTS photo_likes (
  photo_id VARCHAR(100) REFERENCES photo_albums(id) ON DELETE CASCADE,
  partner_id VARCHAR(50) REFERENCES partner_profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (photo_id, partner_id)
);

-- 10. Photo Comments Table
CREATE TABLE IF NOT EXISTS photo_comments (
  id VARCHAR(100) PRIMARY KEY,
  photo_id VARCHAR(100) REFERENCES photo_albums(id) ON DELETE CASCADE,
  author VARCHAR(50) NOT NULL REFERENCES partner_profiles(id),
  text TEXT NOT NULL,
  timestamp VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. Anniversaries Table
CREATE TABLE IF NOT EXISTS anniversaries (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  date VARCHAR(50) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'together', 'reunion', 'birthday', 'custom'
  is_countdown BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. Partner Locations Table
CREATE TABLE IF NOT EXISTS partner_locations (
  partner_id VARCHAR(50) PRIMARY KEY REFERENCES partner_profiles(id),
  city VARCHAR(100),
  district VARCHAR(100),
  place_name VARCHAR(255),
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  updated_at VARCHAR(100),
  distance_km DOUBLE PRECISION,
  battery_level INT,
  is_charging BOOLEAN,
  weather_desc VARCHAR(255),
  speed VARCHAR(100)
);

-- 13. Couple Shared App State Table
CREATE TABLE IF NOT EXISTS couple_state (
  id INT PRIMARY KEY DEFAULT 1,
  couple_coins INT DEFAULT 320,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================================
-- Initial Seed Data Insertion
-- ====================================================================

-- Partner Profiles Seed
INSERT INTO partner_profiles (id, name, avatar, city, timezone, time_offset_hours, weather, status, battery, mood_today, avatar_setup)
VALUES 
(
  'partnerA', 
  '小明', 
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  '北京', 
  'UTC+8', 
  0,
  '{"temp": 24, "condition": "微风清爽", "icon": "🌤️"}'::jsonb,
  '☕ 专注阅读中',
  88,
  '{"emoji": "🌿", "label": "沉静从容", "note": "今天北京的风很轻，路过咖啡馆时想起我们一起看过的书。", "updatedAt": "10:30"}'::jsonb,
  '{"hair": "短发造型", "outfit": "灰调羊绒衫", "headwear": "无", "accessory": "复古手表", "bgRoom": "极简书房"}'::jsonb
),
(
  'partnerB', 
  '小红', 
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
  '东京', 
  'UTC+9', 
  1,
  '{"temp": 20, "condition": "细雨微润", "icon": "🌧️"}'::jsonb,
  '🎧 听黑胶唱片',
  65,
  '{"emoji": "🍵", "label": "温暖恬淡", "note": "东京雨后的树叶格外干净，静静感受时光的流淌。", "updatedAt": "11:15"}'::jsonb,
  '{"hair": "长卷发", "outfit": "燕麦色针织开衫", "headwear": "无", "accessory": "温暖热茶", "bgRoom": "和风茶室"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Miss You Logs Seed
INSERT INTO miss_you_logs (id, from_partner, to_partner, type, message, timestamp, read, replied_message)
VALUES 
('m1', 'partnerA', 'partnerB', 'heartbeat', '💓 小明向你发送了一次深度心跳想念！（震动提示）', '10:12', TRUE, '收到啦！抱抱🫂'),
('m2', 'partnerB', 'partnerA', 'water', '🍵 提醒你该喝水啦，别光顾着盯屏幕哦！', '11:00', TRUE, NULL)
ON CONFLICT (id) DO NOTHING;

-- Scheduled Pushes Seed
INSERT INTO scheduled_pushes (id, title, time, frequency, sender, enabled)
VALUES 
('sp1', '晚安深情问候', '22:30', 'daily', 'partnerA', TRUE),
('sp2', '早起互道加油', '08:00', 'workday', 'partnerB', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Diaries Seed
INSERT INTO diaries (id, author, title, content, tags, photos, location, timestamp)
VALUES 
(
  'd1', 'partnerA', '异地第 520 天的小感悟',
  '今天在看片房间和你一起看完了《星际穿越》。虽然我们隔着 1,280 公里，但当电影里播放到那一幕时，你在语音里小声吸鼻子，我立刻感受到了你的情绪。只要心在一起，距离不过是地图上的一个数字。',
  ARRAY['同屏看片', '思念', '重逢倒计时'],
  ARRAY['https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=600&q=80'],
  '北京 • 朝阳',
  '2026-08-08 21:40'
),
(
  'd2', 'partnerB', '同桌背单词打卡第一天！',
  '今天和小明在同桌模式下背完了 30 个情侣浪漫词汇！最后比拼谁记得快，我稍微赢了一点点哈哈~ 这种一起努力的感觉真好！',
  ARRAY['同桌背单词', '共同成长'],
  ARRAY[]::TEXT[],
  NULL,
  '2026-08-09 19:15'
)
ON CONFLICT (id) DO NOTHING;

-- Diary Likes Seed
INSERT INTO diary_likes (diary_id, partner_id) VALUES 
('d1', 'partnerA'), ('d1', 'partnerB'), ('d2', 'partnerA')
ON CONFLICT DO NOTHING;

-- Diary Comments Seed
INSERT INTO diary_comments (id, diary_id, author, text, timestamp) VALUES
('c1', 'd1', 'partnerB', '下次见面我一定要紧紧抱住你至少三分钟不松手！哭哭表情🥺', '2026-08-08 22:05'),
('c2', 'd2', 'partnerA', '明天我一定会反超你的，小学霸！', '2026-08-09 19:30')
ON CONFLICT (id) DO NOTHING;

-- Photo Albums Seed
INSERT INTO photo_albums (id, title, category, url, caption, uploader, upload_date) VALUES
('p1', '云南大理环洱海之旅', 'travel', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80', '那天的阳光很暖，风也很甜，我们约好每年都要去一个新城市！', 'partnerA', '2026-07-15'),
('p2', '机场分别前的最后一抱', 'reunion', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80', '安检口前依依不舍，但我知道下一次拥抱已经在倒计时里啦。', 'partnerB', '2026-06-01'),
('p3', '一周年纪念日烛光晚餐', 'milestone', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80', '虽然是同屏视频连线吃的“隔空烛光晚餐”，依然超级有仪式感！', 'partnerA', '2026-05-20')
ON CONFLICT (id) DO NOTHING;

-- Photo Likes Seed
INSERT INTO photo_likes (photo_id, partner_id) VALUES
('p1', 'partnerA'), ('p1', 'partnerB'),
('p2', 'partnerA'), ('p2', 'partnerB'),
('p3', 'partnerA'), ('p3', 'partnerB')
ON CONFLICT DO NOTHING;

-- Photo Comments Seed
INSERT INTO photo_comments (id, photo_id, author, text, timestamp) VALUES
('c_p1', 'p1', 'partnerB', '好想念大理的云和凉鸡米线！', '07-15 18:20')
ON CONFLICT (id) DO NOTHING;

-- Anniversaries Seed
INSERT INTO anniversaries (id, title, date, type, is_countdown, notes) VALUES
('a1', '相恋纪念日', '2025-03-14', 'together', FALSE, '从那天起，我的人生里多了一份定格的温暖。'),
('a2', '下一次机场拥抱重逢', '2026-08-22', 'reunion', TRUE, '已经买好了北京飞东京的机票，倒计时开始！'),
('a3', '小红的生日', '2026-11-12', 'birthday', TRUE, '秘密筹备惊喜礼盒中...')
ON CONFLICT (id) DO NOTHING;

-- Partner Locations Seed
INSERT INTO partner_locations (partner_id, city, district, place_name, lat, lng, updated_at, distance_km, battery_level, is_charging, weather_desc, speed) VALUES
('partnerA', '北京', '朝阳区', '三里屯独立咖啡书店', 39.934, 116.455, '3分钟前', 2098, 88, FALSE, '24℃ 🌤️ 晴朗', '静止 • 休息中'),
('partnerB', '东京', '涉谷区', '代官山茑屋书店', 35.649, 139.702, '1分钟前', 2098, 65, TRUE, '20℃ 🌧️ 微雨', '静止 • 阅读中')
ON CONFLICT (partner_id) DO NOTHING;

-- Couple State Seed
INSERT INTO couple_state (id, couple_coins) VALUES (1, 320)
ON CONFLICT (id) DO NOTHING;
