import React, { useState } from 'react';
import { ClothingItem, OutfitRecommendation, UserPreferences } from '../types';
import { generateOutfits } from '../services/geminiService';
import OutfitCard from './OutfitCard';
import { Wand2, MapPin, Calendar, Loader2, CloudSun, SlidersHorizontal, Settings2, Thermometer, UserCircle2, Briefcase, Heart, PartyPopper, Plane, Dumbbell, Church, Ban, Palette, Ruler, X, ArrowRight } from 'lucide-react';

interface StylistInterfaceProps {
  wardrobe: ClothingItem[];
  preferences: UserPreferences;
  setPreferences: React.Dispatch<React.SetStateAction<UserPreferences>>;
  onWearOutfit: (outfit: OutfitRecommendation) => void;
}

const STYLE_PERSONAS = [
  "Classic",
  "Relaxed / Natural",
  "Dramatic",
  "Creative",
  "Romantic / Soft",
  "Chic / Elegant / Polished",
  "Edgy / Rebellious",
  "Minimalist",
  "Bohemian",
  "Sporty"
];

// Helper icon component since Sparkles is already imported but I need it inside the array map potentially
const SparklesIcon = ({size}: {size: number}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"/></svg>;

const COMMON_OCCASIONS = [
    { label: "Work", icon: <Briefcase size={14} /> },
    { label: "Casual", icon: <UserCircle2 size={14} /> },
    { label: "Date Night", icon: <Heart size={14} /> },
    { label: "Party", icon: <PartyPopper size={14} /> },
    { label: "Travel", icon: <Plane size={14} /> },
    { label: "Gym / Sport", icon: <Dumbbell size={14} /> },
    { label: "Wedding Guest", icon: <SparklesIcon size={14} /> },
    { label: "Religious", icon: <Church size={14} /> },
];

const COMMON_WEATHER = [
    "Sunny", "Rainy", "Cloudy", "Cold", "Hot", "Windy", "Snowy"
];

const StylistInterface: React.FC<StylistInterfaceProps> = ({ wardrobe, preferences, setPreferences, onWearOutfit }) => {
  const [occasion, setOccasion] = useState('');
  const [destination, setDestination] = useState('');
  const [weather, setWeather] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [outfits, setOutfits] = useState<OutfitRecommendation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Helper inputs for colors
  const [loveColorInput, setLoveColorInput] = useState('');
  const [avoidColorInput, setAvoidColorInput] = useState('');

  const handleStyleMe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!occasion || !destination) return;
    if (wardrobe.length < 5) {
        setError("To give you the best advice, we need at least 5 items in your wardrobe.");
        return;
    }

    setIsLoading(true);
    setError(null);
    setOutfits([]);

    try {
      const results = await generateOutfits(wardrobe, occasion, destination, preferences, weather);
      setOutfits(results);
    } catch (err: any) {
        let msg = "Something went wrong. Please try again.";
        if (err.message && err.message.includes('API Key')) {
            msg = "Missing API Key. Please ensure your environment is configured.";
        }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRateOutfit = (outfit: OutfitRecommendation, rating: 'like' | 'dislike', reason?: string) => {
    setPreferences(prev => {
        const isAlreadyLiked = prev.likedOutfits.some(o => o.id === outfit.id);
        const isAlreadyDisliked = prev.dislikedOutfits.some(o => o.id === outfit.id);

        let newLiked = [...prev.likedOutfits];
        let newDisliked = [...prev.dislikedOutfits];

        if (rating === 'like') {
            if (isAlreadyLiked) {
                // Unlike if already liked
                newLiked = newLiked.filter(o => o.id !== outfit.id);
            } else {
                newLiked.push(outfit);
                newDisliked = newDisliked.filter(o => o.id !== outfit.id); 
            }
        } else {
             // Dislike
             if (!isAlreadyDisliked) {
                 newDisliked.push({
                     id: outfit.id,
                     name: outfit.name,
                     reason: reason || "Unspecified",
                     date: new Date().toISOString()
                 });
             }
             newLiked = newLiked.filter(o => o.id !== outfit.id); 
        }

        return {
            ...prev,
            likedOutfits: newLiked,
            dislikedOutfits: newDisliked
        };
    });
  };

  const addLoveColor = () => {
      if(loveColorInput && !preferences.lovedColors.includes(loveColorInput)) {
          setPreferences({...preferences, lovedColors: [...preferences.lovedColors, loveColorInput]});
          setLoveColorInput('');
      }
  }
  const addAvoidColor = () => {
      if(avoidColorInput && !preferences.avoidColors.includes(avoidColorInput)) {
          setPreferences({...preferences, avoidColors: [...preferences.avoidColors, avoidColorInput]});
          setAvoidColorInput('');
      }
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 animate-slide-up">
      
      {/* Header Section */}
      <div className="text-center mb-10 sm:mb-14">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-brand-600 text-xs font-bold uppercase tracking-wider mb-5 border border-brand-100 shadow-sm">
            <Wand2 size={12} /> AI Stylist
        </div>
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mb-4">
            Dress for the Moment.
        </h2>
        <p className="text-slate-500 max-w-xl mx-auto text-lg leading-relaxed">
            Tell us where you're going, and let AI curate the perfect look from your wardrobe.
        </p>
      </div>

      {/* Input Section Container */}
      <div className="relative mb-14 group">
        {/* Gradient Border Background */}
        <div className="absolute -inset-[2px] bg-gradient-to-r from-brand-300 via-indigo-300 to-purple-300 rounded-[26px] opacity-60 blur-sm group-hover:opacity-80 transition duration-500 animate-gradient-xy"></div>
        
        <div className="relative bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl border border-white p-6 sm:p-10">
            <form onSubmit={handleStyleMe}>
                <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest">
                        <SlidersHorizontal size={14} /> Style Context
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-10">
                    <div className="relative group/field">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2.5">
                            Occasion
                        </label>
                        <div className="relative mb-3">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/field:text-brand-600 transition-colors" size={20} />
                            <input
                                type="text"
                                value={occasion}
                                onChange={(e) => setOccasion(e.target.value)}
                                placeholder="e.g. Wedding Guest"
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                            />
                        </div>
                        {/* Occasion Chips */}
                        <div className="flex flex-wrap gap-2">
                            {COMMON_OCCASIONS.map((occ) => (
                                <button
                                    key={occ.label}
                                    type="button"
                                    onClick={() => setOccasion(occ.label)}
                                    className={`text-[10px] px-2.5 py-1.5 rounded-lg font-bold border flex items-center gap-1.5 transition-all ${occasion === occ.label ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-600 border-slate-100 hover:border-slate-300 hover:bg-white'}`}
                                >
                                    {occ.icon} {occ.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="relative group/field">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2.5">
                            Destination
                        </label>
                        <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/field:text-brand-600 transition-colors" size={20} />
                            <input
                                type="text"
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                placeholder="e.g. Art Gallery"
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="relative group/field">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2.5">
                            Weather (Optional)
                        </label>
                        <div className="relative mb-3">
                            <CloudSun className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/field:text-brand-600 transition-colors" size={20} />
                            <input
                                type="text"
                                value={weather}
                                onChange={(e) => setWeather(e.target.value)}
                                placeholder="e.g. 24°C, Breezy"
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:bg-white outline-none transition-all font-medium"
                            />
                        </div>
                         {/* Weather Chips */}
                         <div className="flex flex-wrap gap-2">
                            {COMMON_WEATHER.map((w) => (
                                <button
                                    key={w}
                                    type="button"
                                    onClick={() => setWeather(w)}
                                    className={`text-[10px] px-2.5 py-1.5 rounded-lg font-bold border transition-all ${weather === w ? 'bg-brand-50 text-brand-700 border-brand-200' : 'bg-slate-50 text-slate-500 border-slate-100 hover:border-slate-300'}`}
                                >
                                    {w}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Settings Bar */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-6 p-5 bg-slate-50/80 rounded-2xl border border-slate-100 w-full mb-4">
                        <div className="flex items-center gap-2 text-slate-700 font-bold text-sm bg-white px-3 py-1.5 rounded-lg shadow-sm border border-slate-200/60 shrink-0">
                            <Settings2 size={16} className="text-brand-600" /> Preferences
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                            {/* Comfort */}
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                                    <Thermometer size={14} /> Comfort
                                </div>
                                <div className="flex gap-1 bg-white p-1 rounded-lg border border-slate-200">
                                    {['high', 'medium', 'low'].map(level => (
                                        <button 
                                            key={level}
                                            type="button"
                                            onClick={() => setPreferences({...preferences, comfortLevel: level as any})}
                                            className={`flex-1 px-3 py-1.5 rounded-md text-xs font-bold capitalize transition-all ${preferences.comfortLevel === level ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                                        >
                                            {level}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Persona */}
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                                    <UserCircle2 size={14} /> Persona
                                </div>
                                <div className="relative w-full">
                                    <select 
                                        value={preferences.stylePersona}
                                        onChange={(e) => setPreferences({...preferences, stylePersona: e.target.value})}
                                        className="bg-white border border-slate-200 rounded-lg pl-4 pr-10 py-2 w-full text-xs text-slate-900 font-bold focus:border-brand-500 focus:outline-none shadow-sm appearance-none cursor-pointer"
                                    >
                                        {STYLE_PERSONAS.map(p => (
                                            <option key={p} value={p}>{p}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>

                             {/* Fit */}
                             <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wide">
                                    <Ruler size={14} /> Fit
                                </div>
                                <div className="relative w-full">
                                    <select 
                                        value={preferences.preferredFit}
                                        onChange={(e) => setPreferences({...preferences, preferredFit: e.target.value as any})}
                                        className="bg-white border border-slate-200 rounded-lg pl-4 pr-10 py-2 w-full text-xs text-slate-900 font-bold focus:border-brand-500 focus:outline-none shadow-sm appearance-none cursor-pointer"
                                    >
                                        <option value="slim">Slim</option>
                                        <option value="regular">Regular</option>
                                        <option value="relaxed">Relaxed</option>
                                        <option value="oversized">Oversized</option>
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button 
                        type="button" 
                        onClick={() => setShowAdvanced(!showAdvanced)} 
                        className="text-xs font-bold text-brand-600 flex items-center gap-1 hover:underline ml-1"
                    >
                        {showAdvanced ? "Hide Color Preferences" : "Show Color Preferences"}
                    </button>

                    {showAdvanced && (
                        <div className="mt-4 p-5 bg-slate-50/50 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up">
                             {/* Love Colors */}
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                    <Heart size={12} className="text-rose-500 fill-current" /> Loved Colors
                                </label>
                                <div className="flex gap-2 mb-2">
                                    <input 
                                        type="text" 
                                        value={loveColorInput} 
                                        onChange={(e) => setLoveColorInput(e.target.value)}
                                        placeholder="e.g. Navy, Pastel"
                                        className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-brand-500"
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLoveColor())}
                                    />
                                    <button type="button" onClick={addLoveColor} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-brand-600">Add</button>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {preferences.lovedColors.map(c => (
                                        <span key={c} className="inline-flex items-center px-2 py-1 rounded bg-rose-50 text-rose-600 border border-rose-100 text-[10px] font-bold">
                                            {c} 
                                            <button onClick={() => setPreferences({...preferences, lovedColors: preferences.lovedColors.filter(x => x !== c)})} className="ml-1 hover:text-rose-800"><X size={10} /></button>
                                        </span>
                                    ))}
                                    {preferences.lovedColors.length === 0 && <span className="text-[10px] text-slate-400 italic">No colors added</span>}
                                </div>
                             </div>

                             {/* Avoid Colors */}
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                    <Ban size={12} className="text-slate-500" /> Avoid Colors
                                </label>
                                <div className="flex gap-2 mb-2">
                                    <input 
                                        type="text" 
                                        value={avoidColorInput} 
                                        onChange={(e) => setAvoidColorInput(e.target.value)}
                                        placeholder="e.g. Neon, Brown"
                                        className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-brand-500"
                                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAvoidColor())}
                                    />
                                    <button type="button" onClick={addAvoidColor} className="bg-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-300">Add</button>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {preferences.avoidColors.map(c => (
                                        <span key={c} className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold">
                                            {c} 
                                            <button onClick={() => setPreferences({...preferences, avoidColors: preferences.avoidColors.filter(x => x !== c)})} className="ml-1 hover:text-slate-800"><X size={10} /></button>
                                        </span>
                                    ))}
                                    {preferences.avoidColors.length === 0 && <span className="text-[10px] text-slate-400 italic">No colors added</span>}
                                </div>
                             </div>
                        </div>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isLoading || !occasion || !destination}
                    className={`w-full py-4 rounded-2xl font-bold text-lg tracking-wide shadow-lg transition-all duration-300 flex items-center justify-center gap-3 relative overflow-hidden group/btn
                        ${isLoading 
                            ? 'bg-slate-100 text-slate-400 cursor-wait shadow-none' 
                            : 'bg-gradient-to-r from-brand-600 to-brand-500 text-white hover:shadow-2xl hover:shadow-brand-500/40 hover:-translate-y-1 active:translate-y-0'
                        }
                    `}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="animate-spin" size={24} /> 
                            <span>Styling in progress...</span>
                        </>
                    ) : (
                        <>
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/25 to-white/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700 ease-in-out pointer-events-none"></div>
                            <Wand2 size={24} className="group-hover/btn:rotate-12 transition-transform duration-300" /> 
                            <span>Generate Outfits</span>
                        </>
                    )}
                </button>
            </form>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 text-red-700 p-5 rounded-2xl border border-red-100 mb-10 text-center text-sm font-medium flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            {error}
        </div>
      )}

      {/* Results Grid */}
      {outfits.length > 0 ? (
        <div className="animate-fade-in">
            <div className="flex items-center gap-4 mb-8">
                <div className="h-10 w-1.5 bg-gradient-to-b from-brand-500 to-brand-700 rounded-full shadow-lg shadow-brand-500/30"></div>
                <div>
                    <h3 className="text-2xl font-bold text-slate-900">Recommended Looks</h3>
                    <p className="text-slate-500 text-sm">Curated based on your wardrobe and preferences.</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-10">
                {outfits.map((outfit) => (
                    <OutfitCard 
                        key={outfit.id} 
                        outfit={outfit} 
                        wardrobe={wardrobe} 
                        userPhotos={preferences.userPhotos}
                        onRate={handleRateOutfit} 
                        onWear={onWearOutfit}
                        isLiked={preferences.likedOutfits.some(o => o.id === outfit.id)}
                    />
                ))}
            </div>
        </div>
      ) : (
          !isLoading && (
              <div className="text-center py-16 opacity-50 animate-fade-in">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                     <Wand2 size={24} className="text-slate-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-600">Ready to style?</h3>
                  <p className="text-sm text-slate-400 max-w-sm mx-auto mt-2">
                      Tell us where you're going above, and we'll suggest outfits tailored to your wardrobe.
                  </p>
              </div>
          )
      )}
    </div>
  );
};

export default StylistInterface;