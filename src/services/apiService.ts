import {
  PartnerProfile,
  MissYouLog,
  ScheduledPush,
  DiaryEntry,
  PhotoAlbumItem,
  AnniversaryItem,
  PartnerLocation
} from '../types';

export interface InitDataResponse {
  partnerA: PartnerProfile;
  partnerB: PartnerProfile;
  missYouLogs: MissYouLog[];
  scheduledPushes: ScheduledPush[];
  diaries: DiaryEntry[];
  albums: PhotoAlbumItem[];
  anniversaries: AnniversaryItem[];
  locations: PartnerLocation[];
  coupleCoins: number;
}

export const apiService = {
  // Check Supabase connection status
  async checkSupabaseStatus(): Promise<{ active: boolean; url?: string }> {
    try {
      const res = await fetch('/api/supabase/status');
      return await res.json();
    } catch {
      return { active: false };
    }
  },

  // Fetch initial combined application state
  async fetchInitData(): Promise<InitDataResponse | null> {
    try {
      const res = await fetch('/api/init-data');
      const json = await res.json();
      if (json.success && json.data) {
        return json.data;
      }
      return null;
    } catch (err) {
      console.error('Failed to fetch init data from server:', err);
      return null;
    }
  },

  // Update Status
  async updateStatus(partnerId: string, status: string): Promise<boolean> {
    try {
      const res = await fetch('/api/profiles/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ partnerId, status })
      });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to update status:', err);
      return false;
    }
  },

  // Update Mood
  async updateMood(partnerId: string, emoji: string, label: string, note: string): Promise<boolean> {
    try {
      const updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const res = await fetch('/api/profiles/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ partnerId, emoji, label, note, updatedAt })
      });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to update mood:', err);
      return false;
    }
  },

  // Send Miss You Log
  async sendMissYou(log: Omit<MissYouLog, 'read'>): Promise<boolean> {
    try {
      const res = await fetch('/api/miss-you', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(log)
      });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to send miss you log:', err);
      return false;
    }
  },

  // Reply Miss You Log
  async replyMissYou(logId: string, replyText: string): Promise<boolean> {
    try {
      const res = await fetch('/api/miss-you/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logId, replyText })
      });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to reply miss you:', err);
      return false;
    }
  },

  // Add Scheduled Push
  async addScheduledPush(push: ScheduledPush): Promise<boolean> {
    try {
      const res = await fetch('/api/scheduled-pushes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(push)
      });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to add scheduled push:', err);
      return false;
    }
  },

  // Toggle Scheduled Push
  async toggleScheduledPush(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/scheduled-pushes/${id}/toggle`, { method: 'PUT' });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to toggle scheduled push:', err);
      return false;
    }
  },

  // Add Diary Entry
  async addDiary(diary: any, activePartnerId: string): Promise<DiaryEntry | null> {
    try {
      const res = await fetch('/api/diaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...diary, activePartnerId })
      });
      const json = await res.json();
      if (json.success) return json.diary;
      return null;
    } catch (err) {
      console.error('Failed to add diary:', err);
      return null;
    }
  },

  // Like / Unlike Diary
  async likeDiary(id: string, partnerId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/diaries/${id}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ partnerId })
      });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to like diary:', err);
      return false;
    }
  },

  // Comment on Diary
  async commentDiary(id: string, author: string, text: string): Promise<any | null> {
    try {
      const res = await fetch(`/api/diaries/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, text })
      });
      const json = await res.json();
      if (json.success) return json.comment;
      return null;
    } catch (err) {
      console.error('Failed to comment diary:', err);
      return null;
    }
  },

  // Delete Diary
  async deleteDiary(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/diaries/${id}`, { method: 'DELETE' });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to delete diary:', err);
      return false;
    }
  },

  // Add Photo
  async addPhoto(photo: any, activePartnerId: string): Promise<PhotoAlbumItem | null> {
    try {
      const res = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...photo, activePartnerId })
      });
      const json = await res.json();
      if (json.success) return json.photo;
      return null;
    } catch (err) {
      console.error('Failed to add photo:', err);
      return null;
    }
  },

  // Like / Unlike Photo
  async likePhoto(id: string, partnerId: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/albums/${id}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ partnerId })
      });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to like photo:', err);
      return false;
    }
  },

  // Comment on Photo
  async commentPhoto(id: string, author: string, text: string): Promise<any | null> {
    try {
      const res = await fetch(`/api/albums/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, text })
      });
      const json = await res.json();
      if (json.success) return json.comment;
      return null;
    } catch (err) {
      console.error('Failed to comment photo:', err);
      return null;
    }
  },

  // Delete Photo
  async deletePhoto(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/albums/${id}`, { method: 'DELETE' });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to delete photo:', err);
      return false;
    }
  },

  // Add Anniversary
  async addAnniversary(item: Omit<AnniversaryItem, 'id'>): Promise<AnniversaryItem | null> {
    try {
      const res = await fetch('/api/anniversaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      const json = await res.json();
      if (json.success) return json.anniversary;
      return null;
    } catch (err) {
      console.error('Failed to add anniversary:', err);
      return null;
    }
  },

  // Delete Anniversary
  async deleteAnniversary(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/anniversaries/${id}`, { method: 'DELETE' });
      const json = await res.json();
      return json.success;
    } catch (err) {
      console.error('Failed to delete anniversary:', err);
      return false;
    }
  },

  // Update Coins
  async updateCoins(delta: number): Promise<number | null> {
    try {
      const res = await fetch('/api/coins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta })
      });
      const json = await res.json();
      if (json.success) return json.coupleCoins;
      return null;
    } catch (err) {
      console.error('Failed to update coins:', err);
      return null;
    }
  }
};
