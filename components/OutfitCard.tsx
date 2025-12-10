import React, { useState } from 'react';
import { OutfitRecommendation, ClothingItem } from '../types';
import { Sparkles, AlertCircle, Image as ImageIcon, Loader2, User, Info, CalendarCheck, Heart, Check, ThumbsDown, X, Camera } from 'lucide-react';
import { generateOutfitVisualization, generateAvatarPrompt } from '../services/geminiService';

interface OutfitCardProps {
  outfit: OutfitRecommendation;
  wardrobe: ClothingItem[]; 
  userPhotos?: string[]; // Pass user photos if available
  onRate?: (outfit: OutfitRecommendation, rating: 'like' | 'dislike', reason?: string) => void;
  onWear?: (outfit: OutfitRecommendation) => void;
  isLiked?: boolean;
}

const FEEDBACK_REASONS = [
    "Too formal",
    "Too casual",
    "Color clash",
    "Not my style",
    "Too basic",
    "Weather mismatch",
    "Uncomfortable"
];

const OutfitCard: React.FC<OutfitCardProps> = ({ outfit, wardrobe, userPhotos = [], onRate, onWear, isLiked = false }) => {
  const [userRating, setUserRating] = useState<'like' | 'dislike' | null>(isLiked ? 'like' : null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeVisualMode, setActiveVisualMode] = useState<'preview' | 'avatar' | 'user_tryon' | null>(null);
  const [isWorn, setIsWorn] = useState(false);

  // Confidence color logic
  const matchColor = outfit.confidenceScore > 85 
    ? 'bg-emerald-50 text-emerald-700 border-emerald-100 ring-1 ring-emerald-500/10' 
    : outfit.confidenceScore > 70 
        ? 'bg-amber-50 text-amber-700 border-amber-100 ring-1 ring-amber-500/10' 
        : 'bg-red-50 text-red-700 border-red-100 ring-1 ring-red-500/10';
  
  const visualItems = outfit.items.map(id => wardrobe.find(w => w.id === id)).filter(Boolean) as ClothingItem[];

  const handleLike = () => {
      const newRating = userRating === 'like' ? null : 'like';
      setUserRating(newRating);
      setShowFeedback(false);
      if (onRate && newRating) onRate(outfit, 'like');
  };

  const handleDislikeStart = () => {
      if (userRating === 'dislike') {
          setUserRating(null);
          setShowFeedback(false);
      } else {
          setShowFeedback(true);
      }
  };

  const handleFeedbackSubmit = (reason: string) => {
      setUserRating('dislike');
      setShowFeedback(false);
      if (onRate) onRate(outfit, 'dislike', reason);
  };

  const handleWear = () => {
      setIsWorn(true);
      if (onWear) onWear(outfit);
  };

  // Standard preview (Mannequin/Flat lay if no user photo, or User Photo if visualizationType says so)
  const handleVisualize = async () => {
    if (!outfit.imageDescription) return;
    setIsGenerating(true);
    
    // FORCE logic: If user photos exist, ALWAYS try to use them first, regardless of AI suggestion
    const mode = userPhotos.length > 0 ? 'user_tryon' : 'preview';
    setActiveVisualMode(mode);
    
    try {
        // If user try-on is recommended and photos exist, pick one.
        // We rotate based on outfit ID hash or random to vary it if multiple photos exist.
        let selectedPhoto: string | undefined = undefined;
        if (mode === 'user_tryon') {
            const index = Math.abs(outfit.id.split('').reduce((a,b)=>a+b.charCodeAt(0),0)) % userPhotos.length;
            selectedPhoto = userPhotos[index];
        }

        const imageUrl = await generateOutfitVisualization(outfit.imageDescription, visualItems, selectedPhoto);
        setGeneratedImage(imageUrl);
    } catch (e) {
        console.error(e);
        setActiveVisualMode(null);
    } finally {
        setIsGenerating(false);
    }
  };

  // Explicit Avatar fallback if user wants to see it on a mannequin specifically
  const handleTryOnAvatar = async () => {
    setIsGenerating(true);
    setActiveVisualMode('avatar');
    setGeneratedImage(null); 
    try {
        const prompt = await generateAvatarPrompt(visualItems);
        const imageUrl = await generateOutfitVisualization(prompt, visualItems);
        setGeneratedImage(imageUrl);
    } catch (e) {
        console.error(e);
        setActiveVisualMode(null);
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="relative group bg-white rounded-3xl transition-all duration-300 h-full flex flex-col shadow-card hover:shadow-hover">
      
      {/* Subtle Gradient Border on Hover */}
      <div className="absolute -inset-[1px] bg-gradient-to-br from-brand-200 via-purple-200 to-brand-200 rounded-[25px] opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none blur-[1px]"></div>
      
      <div className="relative bg-white rounded-3xl overflow-hidden flex flex-col h-full z-10">
        {/* Header */}
        <div className="p-6 pb-4 flex justify-between items-start border-b border-slate-50 relative">
            <div>
                <h3 className="text-xl font-extrabold text-slate-900 leading-tight mb-2">
                {outfit.name}
                </h3>
                <div className="flex flex-wrap gap-2">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wide ${matchColor}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-60"></span>
                        {outfit.confidenceScore}% Match
                    </span>
                    {userPhotos.length > 0 && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold border border-purple-100 bg-purple-50 text-purple-700 uppercase tracking-wide">
                            <Camera size={10} className="mr-1" /> Virtual Try-On Ready
                        </span>
                    )}
                </div>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={handleDislikeStart}
                    className={`p-2 rounded-full transition-all ${userRating === 'dislike' ? 'bg-slate-100 text-slate-800' : 'text-slate-300 hover:bg-slate-50 hover:text-slate-600'}`}
                    title="Not for me"
                >
                    <ThumbsDown size={20} className={userRating === 'dislike' ? 'fill-current' : ''} />
                </button>
                <button 
                    onClick={handleLike}
                    className={`p-2 rounded-full transition-all ${userRating === 'like' ? 'bg-rose-50 text-rose-500' : 'text-slate-300 hover:bg-rose-50 hover:text-rose-500'}`}
                    title="Save to Favorites"
                >
                    <Heart size={20} className={userRating === 'like' ? 'fill-current' : ''} />
                </button>
            </div>

            {/* Feedback Popover */}
            {showFeedback && (
                <div className="absolute top-16 right-4 w-56 bg-white rounded-xl shadow-xl border border-slate-100 z-50 animate-fade-in p-3">
                    <div className="flex justify-between items-center mb-2 px-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Why isn't this working?</span>
                        <button onClick={() => setShowFeedback(false)} className="text-slate-300 hover:text-slate-500"><X size={12}/></button>
                    </div>
                    <div className="space-y-1">
                        {FEEDBACK_REASONS.map(reason => (
                            <button
                                key={reason}
                                onClick={() => handleFeedbackSubmit(reason)}
                                className="w-full text-left px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-brand-600 rounded-lg transition-colors"
                            >
                                {reason}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>

        <div className="px-6 pt-5 flex-grow">
            {/* Visual Section */}
            <div className="mb-6 bg-slate-50/50 rounded-2xl p-2 border border-slate-100">
                {generatedImage ? (
                    <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden group/image shadow-sm">
                        <img src={generatedImage} alt={outfit.name} className="w-full h-full object-cover transition-transform duration-700 group-hover/image:scale-105" />
                        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm text-brand-900 text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-wider shadow-md border border-brand-100 flex items-center gap-1">
                            <Sparkles size={10} className="text-brand-600"/> 
                            {activeVisualMode === 'user_tryon' ? 'Virtual Try-On' : activeVisualMode === 'avatar' ? '3D Avatar' : 'AI Preview'}
                        </div>
                        <button 
                            onClick={() => { setGeneratedImage(null); setActiveVisualMode(null); }}
                            className="absolute top-3 right-3 bg-black/60 text-white p-1.5 rounded-full hover:bg-black/80 transition-colors backdrop-blur-sm"
                        >
                            <span className="sr-only">Close</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>
                ) : (
                    <div className="p-1">
                        <div className="grid grid-cols-2 gap-2 mb-3">
                            {visualItems.map((item, idx) => (
                                <div key={idx} className={`relative aspect-square rounded-xl overflow-hidden bg-white border border-slate-100 shadow-sm ${idx === 0 && visualItems.length % 2 !== 0 ? 'row-span-2 aspect-auto' : ''}`}>
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 bg-slate-50/50 p-2 text-center group-hover:bg-white transition-colors">
                                            <div className="mb-1 text-slate-300 group-hover:text-brand-200 transition-colors">
                                                <Info size={20} />
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{item.name}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-3">
                            {outfit.imageDescription && (
                                <button 
                                    onClick={handleVisualize}
                                    disabled={isGenerating}
                                    className={`flex-1 py-3 border rounded-xl text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-sm
                                        ${userPhotos.length > 0 
                                            ? 'bg-gradient-to-r from-brand-600 to-purple-600 text-white border-transparent hover:shadow-lg' 
                                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                                        }`}
                                >
                                    {isGenerating ? <Loader2 size={14} className="animate-spin"/> : <ImageIcon size={14} />}
                                    {userPhotos.length > 0 ? 'Try On Now' : 'Preview Look'}
                                </button>
                            )}
                            
                            {/* Only show explicit avatar option if Try On is available, so user has a fallback option */}
                            {userPhotos.length > 0 && (
                                <button 
                                    onClick={handleTryOnAvatar}
                                    disabled={isGenerating}
                                    className="px-4 py-3 bg-white text-slate-600 border border-slate-200 rounded-xl text-xs font-bold uppercase tracking-wide flex items-center justify-center hover:bg-slate-50 hover:text-slate-900 transition-all disabled:opacity-50 shadow-sm"
                                    title="View as Mannequin"
                                >
                                    <User size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
            
            {outfit.accessories.length > 0 && (
            <div className="mb-6">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1.5 pl-1">
                    <Sparkles size={10} className="text-brand-400"/> Accessories
                </h4>
                <div className="flex flex-wrap gap-2">
                {outfit.accessories.map((acc, idx) => (
                    <span key={idx} className="text-xs px-3 py-1.5 bg-slate-50 text-slate-600 rounded-lg font-semibold border border-slate-100">
                    {acc}
                    </span>
                ))}
                </div>
            </div>
            )}

            <div className="mb-6">
                <p className="text-sm text-slate-600 leading-relaxed italic border-l-2 border-brand-200 pl-4 py-1">
                "{outfit.reasoning}"
                </p>
            </div>
            
            {outfit.visualSuggestion && (
                <div className="flex gap-3 items-start p-4 bg-brand-50/40 rounded-xl border border-brand-100/50 mb-2">
                    <Info size={18} className="text-brand-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-brand-900 leading-relaxed">
                        <span className="font-bold block mb-1 text-brand-700 uppercase text-[10px] tracking-wider">Styling Tip</span>
                        {outfit.visualSuggestion}
                    </p>
                </div>
            )}
        </div>

        <div className="px-6 pb-6 pt-4 flex gap-3 border-t border-slate-50 mt-auto">
            <button 
                onClick={handleWear}
                disabled={isWorn}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl border transition-all text-sm font-bold ${
                    isWorn 
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-default' 
                    : 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/20 hover:bg-brand-700 hover:shadow-lg hover:-translate-y-0.5'
                }`}
            >
                {isWorn ? <Check size={18} /> : <CalendarCheck size={18} />}
                {isWorn ? "Worn Today" : "Wear Today"}
            </button>
        </div>

        {outfit.warnings.length > 0 && (
            <div className="bg-amber-50 px-6 py-4 border-t border-amber-100">
            <div className="flex items-center gap-2 text-[10px] font-bold text-amber-700 uppercase tracking-wide mb-1.5">
                <AlertCircle size={12} /> Stylist Note
            </div>
            <ul className="text-xs text-amber-900/80 space-y-1 ml-1 list-disc list-inside">
                {outfit.warnings.map((warn, idx) => (
                <li key={idx}>{warn}</li>
                ))}
            </ul>
            </div>
        )}
      </div>
    </div>
  );
};

export default OutfitCard;