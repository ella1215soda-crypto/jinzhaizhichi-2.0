import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

import {
  INITIAL_PARTNER_A,
  INITIAL_PARTNER_B,
  INITIAL_MISS_YOU_LOGS,
  INITIAL_SCHEDULED_PUSHES,
  INITIAL_DIARIES,
  INITIAL_ALBUMS,
  INITIAL_ANNIVERSARIES,
  INITIAL_LOCATIONS
} from "./src/data/initialData.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "10mb" }));

// --------------------------------------------------------------------
// Supabase Database Client Setup
// --------------------------------------------------------------------
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";

let supabase: SupabaseClient | null = null;
const isSupabaseActive = Boolean(supabaseUrl && supabaseKey && !supabaseUrl.includes("your-project"));

if (isSupabaseActive) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log("✅ Supabase client successfully initialized.");
  } catch (err) {
    console.warn("⚠️ Failed to initialize Supabase client, falling back to local storage:", err);
  }
} else {
  console.log("ℹ️ Supabase environment variables not detected or using placeholder. Running with memory store fallback.");
}

// In-Memory Fallback State (used when Supabase is not configured)
const memoryStore = {
  partnerA: { ...INITIAL_PARTNER_A },
  partnerB: { ...INITIAL_PARTNER_B },
  missYouLogs: [...INITIAL_MISS_YOU_LOGS],
  scheduledPushes: [...INITIAL_SCHEDULED_PUSHES],
  diaries: [...INITIAL_DIARIES],
  albums: [...INITIAL_ALBUMS],
  anniversaries: [...INITIAL_ANNIVERSARIES],
  locations: { ...INITIAL_LOCATIONS },
  coupleCoins: 320,
};

// --------------------------------------------------------------------
// Server-side Gemini AI client initialization helper
// --------------------------------------------------------------------
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// --------------------------------------------------------------------
// REST API ENDPOINTS
// --------------------------------------------------------------------

// 1. Supabase connection status
app.get("/api/supabase/status", (req, res) => {
  res.json({
    active: isSupabaseActive,
    url: isSupabaseActive ? supabaseUrl : null,
  });
});

// 2. Fetch all initial data for the App
app.get("/api/init-data", async (req, res) => {
  try {
    if (supabase && isSupabaseActive) {
      // 2.1 Fetch profiles
      const { data: profiles } = await supabase.from("partner_profiles").select("*");
      const partnerAData = profiles?.find((p) => p.id === "partnerA");
      const partnerBData = profiles?.find((p) => p.id === "partnerB");

      const partnerA = partnerAData
        ? {
            id: partnerAData.id,
            name: partnerAData.name,
            avatar: partnerAData.avatar,
            city: partnerAData.city,
            timezone: partnerAData.timezone,
            timeOffsetHours: partnerAData.time_offset_hours ?? 0,
            weather: partnerAData.weather || INITIAL_PARTNER_A.weather,
            status: partnerAData.status || INITIAL_PARTNER_A.status,
            battery: partnerAData.battery ?? 88,
            moodToday: partnerAData.mood_today || INITIAL_PARTNER_A.moodToday,
            avatarSetup: partnerAData.avatar_setup || INITIAL_PARTNER_A.avatarSetup,
          }
        : memoryStore.partnerA;

      const partnerB = partnerBData
        ? {
            id: partnerBData.id,
            name: partnerBData.name,
            avatar: partnerBData.avatar,
            city: partnerBData.city,
            timezone: partnerBData.timezone,
            timeOffsetHours: partnerBData.time_offset_hours ?? 1,
            weather: partnerBData.weather || INITIAL_PARTNER_B.weather,
            status: partnerBData.status || INITIAL_PARTNER_B.status,
            battery: partnerBData.battery ?? 65,
            moodToday: partnerBData.mood_today || INITIAL_PARTNER_B.moodToday,
            avatarSetup: partnerBData.avatar_setup || INITIAL_PARTNER_B.avatarSetup,
          }
        : memoryStore.partnerB;

      // 2.2 Miss You Logs
      const { data: rawLogs } = await supabase.from("miss_you_logs").select("*").order("created_at", { ascending: false });
      const missYouLogs = rawLogs
        ? rawLogs.map((l) => ({
            id: l.id,
            from: l.from_partner,
            to: l.to_partner,
            type: l.type,
            message: l.message,
            timestamp: l.timestamp,
            read: l.read,
            repliedMessage: l.replied_message,
          }))
        : memoryStore.missYouLogs;

      // 2.3 Scheduled Pushes
      const { data: rawPushes } = await supabase.from("scheduled_pushes").select("*").order("created_at", { ascending: false });
      const scheduledPushes = rawPushes
        ? rawPushes.map((p) => ({
            id: p.id,
            title: p.title,
            time: p.time,
            frequency: p.frequency,
            sender: p.sender,
            enabled: p.enabled,
          }))
        : memoryStore.scheduledPushes;

      // 2.4 Diaries with Likes and Comments
      const { data: rawDiaries } = await supabase.from("diaries").select("*").order("created_at", { ascending: false });
      const { data: rawDiaryLikes } = await supabase.from("diary_likes").select("*");
      const { data: rawDiaryComments } = await supabase.from("diary_comments").select("*").order("created_at", { ascending: true });

      const diaries = rawDiaries
        ? rawDiaries.map((d) => {
            const likes = rawDiaryLikes?.filter((l) => l.diary_id === d.id).map((l) => l.partner_id) || [];
            const comments =
              rawDiaryComments
                ?.filter((c) => c.diary_id === d.id)
                .map((c) => ({
                  id: c.id,
                  author: c.author,
                  text: c.text,
                  timestamp: c.timestamp,
                })) || [];

            return {
              id: d.id,
              author: d.author,
              title: d.title,
              content: d.content,
              tags: d.tags || [],
              photos: d.photos || [],
              location: d.location,
              timestamp: d.timestamp,
              heartLikes: likes,
              comments,
            };
          })
        : memoryStore.diaries;

      // 2.5 Albums with Likes and Comments
      const { data: rawAlbums } = await supabase.from("photo_albums").select("*").order("created_at", { ascending: false });
      const { data: rawPhotoLikes } = await supabase.from("photo_likes").select("*");
      const { data: rawPhotoComments } = await supabase.from("photo_comments").select("*").order("created_at", { ascending: true });

      const albums = rawAlbums
        ? rawAlbums.map((p) => {
            const likes = rawPhotoLikes?.filter((l) => l.photo_id === p.id).map((l) => l.partner_id) || [];
            const comments =
              rawPhotoComments
                ?.filter((c) => c.photo_id === p.id)
                .map((c) => ({
                  id: c.id,
                  author: c.author,
                  text: c.text,
                  timestamp: c.timestamp,
                })) || [];

            return {
              id: p.id,
              title: p.title,
              category: p.category,
              url: p.url,
              caption: p.caption || "",
              uploader: p.uploader,
              uploadDate: p.upload_date,
              likes,
              comments,
            };
          })
        : memoryStore.albums;

      // 2.6 Anniversaries
      const { data: rawAnnis } = await supabase.from("anniversaries").select("*").order("created_at", { ascending: false });
      const anniversaries = rawAnnis
        ? rawAnnis.map((a) => ({
            id: a.id,
            title: a.title,
            date: a.date,
            type: a.type,
            isCountdown: a.is_countdown,
            notes: a.notes || "",
          }))
        : memoryStore.anniversaries;

      // 2.7 Partner Locations
      const { data: rawLocations } = await supabase.from("partner_locations").select("*");
      let locations = memoryStore.locations;
      if (rawLocations && rawLocations.length > 0) {
        const locA = rawLocations.find((l) => l.partner_id === "partnerA");
        const locB = rawLocations.find((l) => l.partner_id === "partnerB");
        locations = {
          partnerA: locA
            ? {
                partnerId: "partnerA",
                city: locA.city,
                district: locA.district,
                placeName: locA.place_name,
                lat: locA.lat,
                lng: locA.lng,
                updatedAt: locA.updated_at,
                distanceKm: locA.distance_km,
                batteryLevel: locA.battery_level,
                isCharging: locA.is_charging,
                weatherDesc: locA.weather_desc,
                speed: locA.speed,
              }
            : memoryStore.locations.partnerA,
          partnerB: locB
            ? {
                partnerId: "partnerB",
                city: locB.city,
                district: locB.district,
                placeName: locB.place_name,
                lat: locB.lat,
                lng: locB.lng,
                updatedAt: locB.updated_at,
                distanceKm: locB.distance_km,
                batteryLevel: locB.battery_level,
                isCharging: locB.is_charging,
                weatherDesc: locB.weather_desc,
                speed: locB.speed,
              }
            : memoryStore.locations.partnerB,
        };
      }

      // 2.8 Couple State
      const { data: stateData } = await supabase.from("couple_state").select("couple_coins").eq("id", 1).single();
      const coupleCoins = stateData ? stateData.couple_coins : memoryStore.coupleCoins;

      return res.json({
        success: true,
        source: "supabase",
        data: {
          partnerA,
          partnerB,
          missYouLogs,
          scheduledPushes,
          diaries,
          albums,
          anniversaries,
          locations: [locations.partnerA, locations.partnerB],
          coupleCoins,
        },
      });
    }

    // Fallback to memory store
    return res.json({
      success: true,
      source: "memory",
      data: {
        partnerA: memoryStore.partnerA,
        partnerB: memoryStore.partnerB,
        missYouLogs: memoryStore.missYouLogs,
        scheduledPushes: memoryStore.scheduledPushes,
        diaries: memoryStore.diaries,
        albums: memoryStore.albums,
        anniversaries: memoryStore.anniversaries,
        locations: [memoryStore.locations.partnerA, memoryStore.locations.partnerB],
        coupleCoins: memoryStore.coupleCoins,
      },
    });
  } catch (err: any) {
    console.error("Error fetching init-data:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Partner Status
app.post("/api/profiles/status", async (req, res) => {
  try {
    const { partnerId, status } = req.body;
    if (supabase && isSupabaseActive) {
      await supabase.from("partner_profiles").update({ status, updated_at: new Date().toISOString() }).eq("id", partnerId);
    }
    if (partnerId === "partnerA") memoryStore.partnerA.status = status;
    else memoryStore.partnerB.status = status;

    res.json({ success: true, partnerId, status });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Partner Mood
app.post("/api/profiles/mood", async (req, res) => {
  try {
    const { partnerId, emoji, label, note, updatedAt } = req.body;
    const moodToday = { emoji, label, note, updatedAt };

    if (supabase && isSupabaseActive) {
      await supabase
        .from("partner_profiles")
        .update({ mood_today: moodToday, updated_at: new Date().toISOString() })
        .eq("id", partnerId);
    }
    if (partnerId === "partnerA") memoryStore.partnerA.moodToday = moodToday;
    else memoryStore.partnerB.moodToday = moodToday;

    res.json({ success: true, partnerId, moodToday });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Send Miss You Log
app.post("/api/miss-you", async (req, res) => {
  try {
    const { id, from, to, type, message, timestamp } = req.body;
    const newLog = {
      id: id || Date.now().toString(),
      from,
      to,
      type,
      message,
      timestamp,
      read: false,
    };

    if (supabase && isSupabaseActive) {
      await supabase.from("miss_you_logs").insert({
        id: newLog.id,
        from_partner: from,
        to_partner: to,
        type,
        message,
        timestamp,
        read: false,
      });
    }

    memoryStore.missYouLogs.unshift(newLog);
    res.json({ success: true, log: newLog });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Reply Miss You Log
app.post("/api/miss-you/reply", async (req, res) => {
  try {
    const { logId, replyText } = req.body;
    if (supabase && isSupabaseActive) {
      await supabase.from("miss_you_logs").update({ read: true, replied_message: replyText }).eq("id", logId);
    }

    const log = memoryStore.missYouLogs.find((l) => l.id === logId);
    if (log) {
      log.read = true;
      log.repliedMessage = replyText;
    }

    res.json({ success: true, logId, replyText });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Add Scheduled Push
app.post("/api/scheduled-pushes", async (req, res) => {
  try {
    const { id, title, time, frequency, sender, enabled } = req.body;
    const newPush = {
      id: id || Date.now().toString(),
      title,
      time,
      frequency: frequency || "daily",
      sender,
      enabled: enabled !== undefined ? enabled : true,
    };

    if (supabase && isSupabaseActive) {
      await supabase.from("scheduled_pushes").insert({
        id: newPush.id,
        title,
        time,
        frequency: newPush.frequency,
        sender,
        enabled: newPush.enabled,
      });
    }

    memoryStore.scheduledPushes.push(newPush);
    res.json({ success: true, push: newPush });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Toggle Scheduled Push
app.put("/api/scheduled-pushes/:id/toggle", async (req, res) => {
  try {
    const { id } = req.params;
    const push = memoryStore.scheduledPushes.find((p) => p.id === id);
    const nextEnabled = push ? !push.enabled : true;

    if (supabase && isSupabaseActive) {
      await supabase.from("scheduled_pushes").update({ enabled: nextEnabled }).eq("id", id);
    }

    if (push) push.enabled = nextEnabled;
    res.json({ success: true, id, enabled: nextEnabled });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create Diary Entry
app.post("/api/diaries", async (req, res) => {
  try {
    const { author, title, content, tags, photos, location, activePartnerId } = req.body;
    const id = Date.now().toString();
    const timestamp = new Date().toLocaleString();

    const newDiary = {
      id,
      author,
      title,
      content,
      tags: tags || [],
      photos: photos || [],
      location,
      timestamp,
      heartLikes: [activePartnerId || author],
      comments: [],
    };

    if (supabase && isSupabaseActive) {
      await supabase.from("diaries").insert({
        id,
        author,
        title,
        content,
        tags: tags || [],
        photos: photos || [],
        location,
        timestamp,
      });

      await supabase.from("diary_likes").insert({
        diary_id: id,
        partner_id: activePartnerId || author,
      });
    }

    memoryStore.diaries.unshift(newDiary);
    res.json({ success: true, diary: newDiary });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Like / Unlike Diary
app.post("/api/diaries/:id/like", async (req, res) => {
  try {
    const { id } = req.params;
    const { partnerId } = req.body;

    let hasLiked = false;
    const diary = memoryStore.diaries.find((d) => d.id === id);
    if (diary) {
      hasLiked = diary.heartLikes.includes(partnerId);
      diary.heartLikes = hasLiked ? diary.heartLikes.filter((p) => p !== partnerId) : [...diary.heartLikes, partnerId];
    }

    if (supabase && isSupabaseActive) {
      if (hasLiked) {
        await supabase.from("diary_likes").delete().eq("diary_id", id).eq("partner_id", partnerId);
      } else {
        await supabase.from("diary_likes").insert({ diary_id: id, partner_id: partnerId });
      }
    }

    res.json({ success: true, diaryId: id, partnerId, liked: !hasLiked });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Comment on Diary
app.post("/api/diaries/:id/comments", async (req, res) => {
  try {
    const { id } = req.params;
    const { author, text } = req.body;
    const commentId = Date.now().toString();
    const timestamp = "刚刚";

    const newComment = { id: commentId, author, text, timestamp };

    if (supabase && isSupabaseActive) {
      await supabase.from("diary_comments").insert({
        id: commentId,
        diary_id: id,
        author,
        text,
        timestamp,
      });
    }

    const diary = memoryStore.diaries.find((d) => d.id === id);
    if (diary) diary.comments.push(newComment);

    res.json({ success: true, diaryId: id, comment: newComment });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete Diary
app.delete("/api/diaries/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase && isSupabaseActive) {
      await supabase.from("diaries").delete().eq("id", id);
    }
    memoryStore.diaries = memoryStore.diaries.filter((d) => d.id !== id);
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create Photo Album Item
app.post("/api/albums", async (req, res) => {
  try {
    const { title, category, url, caption, uploader, activePartnerId } = req.body;
    const id = Date.now().toString();
    const uploadDate = new Date().toISOString().split("T")[0];

    const newPhoto = {
      id,
      title,
      category,
      url,
      caption: caption || "",
      uploader,
      uploadDate,
      likes: [activePartnerId || uploader],
      comments: [],
    };

    if (supabase && isSupabaseActive) {
      await supabase.from("photo_albums").insert({
        id,
        title,
        category,
        url,
        caption,
        uploader,
        upload_date: uploadDate,
      });

      await supabase.from("photo_likes").insert({
        photo_id: id,
        partner_id: activePartnerId || uploader,
      });
    }

    memoryStore.albums.unshift(newPhoto);
    res.json({ success: true, photo: newPhoto });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Like / Unlike Photo
app.post("/api/albums/:id/like", async (req, res) => {
  try {
    const { id } = req.params;
    const { partnerId } = req.body;

    let hasLiked = false;
    const photo = memoryStore.albums.find((p) => p.id === id);
    if (photo) {
      hasLiked = photo.likes.includes(partnerId);
      photo.likes = hasLiked ? photo.likes.filter((p) => p !== partnerId) : [...photo.likes, partnerId];
    }

    if (supabase && isSupabaseActive) {
      if (hasLiked) {
        await supabase.from("photo_likes").delete().eq("photo_id", id).eq("partner_id", partnerId);
      } else {
        await supabase.from("photo_likes").insert({ photo_id: id, partner_id: partnerId });
      }
    }

    res.json({ success: true, photoId: id, partnerId, liked: !hasLiked });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Comment on Photo
app.post("/api/albums/:id/comments", async (req, res) => {
  try {
    const { id } = req.params;
    const { author, text } = req.body;
    const commentId = Date.now().toString();
    const timestamp = "刚刚";

    const newComment = { id: commentId, author, text, timestamp };

    if (supabase && isSupabaseActive) {
      await supabase.from("photo_comments").insert({
        id: commentId,
        photo_id: id,
        author,
        text,
        timestamp,
      });
    }

    const photo = memoryStore.albums.find((p) => p.id === id);
    if (photo) photo.comments.push(newComment);

    res.json({ success: true, photoId: id, comment: newComment });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete Photo
app.delete("/api/albums/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase && isSupabaseActive) {
      await supabase.from("photo_albums").delete().eq("id", id);
    }
    memoryStore.albums = memoryStore.albums.filter((p) => p.id !== id);
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Add Anniversary
app.post("/api/anniversaries", async (req, res) => {
  try {
    const { title, date, type, isCountdown, notes } = req.body;
    const id = Date.now().toString();
    const newAnni = { id, title, date, type, isCountdown, notes: notes || "" };

    if (supabase && isSupabaseActive) {
      await supabase.from("anniversaries").insert({
        id,
        title,
        date,
        type,
        is_countdown: isCountdown,
        notes,
      });
    }

    memoryStore.anniversaries.push(newAnni);
    res.json({ success: true, anniversary: newAnni });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete Anniversary
app.delete("/api/anniversaries/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (supabase && isSupabaseActive) {
      await supabase.from("anniversaries").delete().eq("id", id);
    }
    memoryStore.anniversaries = memoryStore.anniversaries.filter((a) => a.id !== id);
    res.json({ success: true, id });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update Couple Coins
app.post("/api/coins", async (req, res) => {
  try {
    const { delta } = req.body;
    const newCoins = Math.max(0, memoryStore.coupleCoins + delta);

    if (supabase && isSupabaseActive) {
      await supabase.from("couple_state").upsert({ id: 1, couple_coins: newCoins });
    }

    memoryStore.coupleCoins = newCoins;
    res.json({ success: true, coupleCoins: newCoins });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --------------------------------------------------------------------
// AI Gemini API Endpoints
// --------------------------------------------------------------------

// API Endpoint for AI Love Letter Generator
app.post("/api/gemini/love-letter", async (req, res) => {
  try {
    const { partnerName, myName, occasion, tone, keywords } = req.body;
    const ai = getAiClient();
    const prompt = `你是一位深情浪漫的情书大师。请为一对异地恋情侣撰写一封无比真诚、温馨、动人的情书。
发送人: ${myName || "我"}
接收人: ${partnerName || "亲爱的"}
场景/场合: ${occasion || "日常想念"}
语气风格: ${tone || "深情又带点俏皮"}
核心回忆/细节: ${keywords || "每天都想你，期待下次重逢"}

请输出一封结构优雅、情真意切的情书（含深情标题和落款），全篇约 300-500 字，充满异地恋特有的思念与陪伴温暖。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error("Gemini love letter error:", error);
    res.status(500).json({ success: false, error: error.message || "生成情书失败" });
  }
});

// API Endpoint for Sweet Conflict Resolution & Comfort Coach
app.post("/api/gemini/sweet-advice", async (req, res) => {
  try {
    const { mood, situation } = req.body;
    const ai = getAiClient();
    const prompt = `你是一位专注异地恋情感辅导与陪伴的情感树洞知心姐姐。
对方目前的状态/心情: ${mood || "感到孤独思念"}
具体情况: ${situation || "今天工作很累，对方不能立刻在身边照顾"}

请提供：
1. 3条高情商、超甜且暖心的回复话术示例（可以直接复制发送给对方）
2. 2个可以立刻一起线上玩的治愈互动小建议（如：一起听同一首歌、视频连线各做各的事）
3. 一段温暖鼓励的话。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error("Gemini advice error:", error);
    res.status(500).json({ success: false, error: error.message || "生成建议失败" });
  }
});

// API Endpoint for Custom Chemistry Quiz Generator
app.post("/api/gemini/quiz-gen", async (req, res) => {
  try {
    const { topic } = req.body;
    const ai = getAiClient();
    const prompt = `请生成 3 道用于情侣默契问答（猜词或了解彼此）的有趣题目。
主题: ${topic || "日常生活与偏好"}
请以 JSON 格式返回，格式如下:
[
  {
    "question": "题目内容",
    "options": ["选项A", "选项B", "选项C", "选项D"],
    "analysis": "这道题能够测出你们在XX方面的默契程度哦"
  }
]
请直接返回纯 JSON 代码，不需要 markdown 标记。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error("Gemini quiz gen error:", error);
    res.status(500).json({ success: false, error: error.message || "生成题目失败" });
  }
});

// --------------------------------------------------------------------
// Vite Middleware / Static Server
// --------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
