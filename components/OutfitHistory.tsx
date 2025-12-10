import React from 'react';
import { UserPreferences, ClothingItem } from '../types';
import OutfitCard from './OutfitCard';
import { History, CalendarClock } from 'lucide-react';

interface OutfitHistoryProps {
  preferences: UserPreferences;
  wardrobe: ClothingItem[];
}

const OutfitHistory: React.FC<OutfitHistoryProps> = ({ preferences, wardrobe }) => {
  const history = [...preferences.wornHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (history.length === 0) {
    return (
        <div className="max-w-4xl mx-auto p-8 text-center animate-fade-in">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                <History size={40} />
            </div>
            <h2 className="text-2xl font-bold text-slate-700 mb-2">No Outfit History Yet</h2>
            <p className="text-slate-500 max-w-md mx-auto">
                When you mark an outfit as "Worn Today" in the Stylist tab, it will appear here so you can track your style journey.
            </p>
        </div>
    );
  }

  // Group by Date
  const groupedHistory: Record<string, typeof history> = {};
  history.forEach(item => {
      const dateKey = new Date(item.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      if (!groupedHistory[dateKey]) groupedHistory[dateKey] = [];
      groupedHistory[dateKey].push(item);
  });

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 animate-slide-up">
        <div className="flex items-center gap-4 mb-10">
            <div className="h-12 w-1.5 bg-gradient-to-b from-purple-500 to-indigo-600 rounded-full shadow-lg shadow-purple-500/30"></div>
            <div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Style Diary</h2>
                <p className="text-slate-500 text-sm font-medium mt-1">Look back at what you wore.</p>
            </div>
        </div>

        <div className="space-y-12 pb-20">
            {Object.entries(groupedHistory).map(([date, items]) => (
                <div key={date} className="relative">
                    <div className="flex items-center gap-3 mb-6 sticky top-20 z-20 bg-slate-50/95 backdrop-blur-sm py-2 rounded-xl w-fit pr-6">
                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-brand-600 shadow-sm">
                            <CalendarClock size={16} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">{date}</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pl-4 border-l-2 border-slate-200 ml-4">
                        {items.map((item) => (
                            <div key={item.id} className="relative">
                                {/* Timeline Dot */}
                                <div className="absolute -left-[25px] top-6 w-4 h-4 rounded-full bg-white border-4 border-brand-500 shadow-sm z-10"></div>
                                <OutfitCard 
                                    outfit={item.outfit} 
                                    wardrobe={wardrobe} 
                                    // Read-only mode for history mostly, but re-wearing or liking is fine
                                    isLiked={preferences.likedOutfits.some(o => o.id === item.outfit.id)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};

export default OutfitHistory;