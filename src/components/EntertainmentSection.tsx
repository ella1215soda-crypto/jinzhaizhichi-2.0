import React, { useState } from 'react';
import { Tv, Gamepad2 } from 'lucide-react';
import { WatchParty } from './WatchParty';
import { MiniGamesSection } from './MiniGamesSection';
import { PartnerProfile } from '../types';

interface EntertainmentSectionProps {
  activePartner: PartnerProfile;
  otherPartner: PartnerProfile;
  coupleCoins: number;
  onUpdateCoins: (delta: number) => void;
}

export const EntertainmentSection: React.FC<EntertainmentSectionProps> = ({
  activePartner,
  otherPartner,
  coupleCoins,
  onUpdateCoins
}) => {
  const [subTab, setSubTab] = useState<'watch' | 'games'>('watch');

  return (
    <div className="min-h-full bg-stone-50 flex flex-col">
      {/* Top Toggle Header */}
      <div className="p-3 bg-stone-900 text-stone-100 border-b border-stone-800 flex items-center justify-center">
        <div className="bg-stone-800 p-1 rounded-2xl flex items-center gap-1 border border-stone-700/80 w-full max-w-xs">
          <button
            onClick={() => setSubTab('watch')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              subTab === 'watch'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            <span>私人放映室</span>
          </button>

          <button
            onClick={() => setSubTab('games')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              subTab === 'games'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>情侣互动游戏</span>
          </button>
        </div>
      </div>

      {/* Sub-tab Content Area */}
      <div className="flex-1">
        {subTab === 'watch' && (
          <WatchParty
            activePartner={activePartner}
            otherPartner={otherPartner}
          />
        )}

        {subTab === 'games' && (
          <MiniGamesSection
            activePartner={activePartner}
            otherPartner={otherPartner}
            coupleCoins={coupleCoins}
            onUpdateCoins={onUpdateCoins}
          />
        )}
      </div>
    </div>
  );
};
