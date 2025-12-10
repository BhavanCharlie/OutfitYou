import React, { useState, useEffect, useRef } from 'react';
import { ClothingItem, UserPreferences, AppView, OutfitRecommendation, Theme } from './types';
import WardrobeManager from './components/WardrobeManager';
import StylistInterface from './components/StylistInterface';
import OutfitHistory from './components/OutfitHistory';
import AuthScreens from './components/AuthScreens';
import Onboarding from './components/Onboarding';
import PrivacyModal from './components/PrivacyModal';
import SettingsModal from './components/SettingsModal';
import { Sparkles, LayoutGrid, Globe, Instagram, Twitter, History, LogOut, Trash2, Shield, User, ChevronDown, Settings } from 'lucide-react';

// Start with empty wardrobe as requested
const INITIAL_WARDROBE: ClothingItem[] = [];

const INITIAL_PREFERENCES: UserPreferences = {
  stylePersona: 'Minimalist',
  preferredFit: 'regular',
  lovedColors: [],
  avoidColors: [],
  comfortLevel: 'medium',
  likedOutfits: [],
  dislikedOutfits: [],
  wornHistory: [],
  userPhotos: [], // Initialize empty user photos
  theme: 'light'
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [currentView, setCurrentView] = useState<AppView>(AppView.STYLIST);
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>(INITIAL_WARDROBE);
  const [preferences, setPreferences] = useState<UserPreferences>(INITIAL_PREFERENCES);
  
  // Profile & Settings State
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Mobile Nav Scroll State
  const [isNavVisible, setIsNavVisible] = useState(true);

  // Apply Theme Effect
  useEffect(() => {
    const theme = preferences.theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }, [preferences.theme]);

  useEffect(() => {
    // Check if user has seen onboarding
    const hasSeen = localStorage.getItem('outfitYou_hasSeenOnboarding');
    if (!hasSeen) {
      setShowOnboarding(true);
    }
    // Load saved theme if any (mock implementation)
    const savedTheme = localStorage.getItem('outfitYou_theme') as Theme;
    if (savedTheme) {
        setPreferences(prev => ({ ...prev, theme: savedTheme }));
    }
  }, []);

  useEffect(() => {
    let scrollTimeout: ReturnType<typeof setTimeout>;

    const handleScroll = () => {
      // Always show if at the very top
      if (window.scrollY < 10) {
        setIsNavVisible(true);
        return;
      }

      // Hide while scrolling
      setIsNavVisible(false);

      // Clear existing timeout
      clearTimeout(scrollTimeout);

      // Set timeout to show nav after scrolling stops (200ms delay)
      scrollTimeout = setTimeout(() => {
        setIsNavVisible(true);
      }, 200);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);

  const handleLogin = () => {
      setIsAuthenticated(true);
      const hasSeen = localStorage.getItem('outfitYou_hasSeenOnboarding');
      if (!hasSeen) {
          setShowOnboarding(true);
      }
  };

  const handleLogout = () => {
      setIsAuthenticated(false);
      setShowProfileMenu(false);
      setCurrentView(AppView.STYLIST);
  };

  const handleDeleteData = () => {
      if (window.confirm("Are you sure you want to delete all wardrobe data and preferences? This cannot be undone.")) {
          setWardrobe([]);
          setPreferences(INITIAL_PREFERENCES);
          localStorage.removeItem('outfitYou_hasSeenOnboarding');
          localStorage.removeItem('outfitYou_theme');
          document.documentElement.setAttribute('data-theme', 'light');
          alert("All data has been deleted.");
          handleLogout();
      }
  };

  const handleCompleteOnboarding = () => {
      setShowOnboarding(false);
      localStorage.setItem('outfitYou_hasSeenOnboarding', 'true');
  };

  const handleWearOutfit = (outfit: OutfitRecommendation) => {
    setPreferences(prev => ({
        ...prev,
        wornHistory: [
            ...prev.wornHistory,
            {
                id: Date.now().toString(),
                date: new Date().toISOString(),
                outfit: outfit
            }
        ]
    }));
  };

  const handleThemeChange = (newTheme: Theme) => {
      setPreferences(prev => ({ ...prev, theme: newTheme }));
      localStorage.setItem('outfitYou_theme', newTheme);
  };

  const handleSaveUserPhotos = (photos: string[]) => {
    setPreferences(prev => ({ ...prev, userPhotos: photos }));
  };

  if (!isAuthenticated) {
      return <AuthScreens onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-800 selection:bg-brand-100 selection:text-brand-900 animate-fade-in relative transition-colors duration-300">
      
      {/* Christmas Snow Effect */}
      {preferences.theme === 'christmas' && (
          <div aria-hidden="true">
             {[...Array(12)].map((_, i) => (
                 <div key={i} className="snowflake" style={{ left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 5}s`, opacity: Math.random() }}>❅</div>
             ))}
          </div>
      )}

      {/* Onboarding Overlay */}
      {showOnboarding && <Onboarding onComplete={handleCompleteOnboarding} />}
      
      {/* Modals */}
      <PrivacyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        currentTheme={preferences.theme || 'light'}
        onThemeChange={handleThemeChange}
        userPhotos={preferences.userPhotos}
        onSaveUserPhotos={handleSaveUserPhotos}
      />

      {/* Navigation Bar (Desktop) */}
      <nav className="sticky top-0 z-40 glass-panel border-b border-white/50 shadow-sm transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex items-center gap-2 sm:gap-3 cursor-pointer group" onClick={() => setCurrentView(AppView.STYLIST)}>
              <div className="relative shrink-0">
                <div className="absolute inset-0 bg-brand-400 blur-xl opacity-40 group-hover:opacity-60 transition-opacity rounded-full"></div>
                <div className="relative w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/30 transition-transform group-hover:scale-105">
                  <Sparkles size={20} strokeWidth={2.5} className="fill-white/20" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 leading-none font-display">
                  OutfitYou
                </span>
                <span className="text-[10px] tracking-widest text-brand-600 font-bold uppercase mt-0.5">AI Stylist</span>
              </div>
            </div>
            
            {/* Nav Items & Profile */}
            <div className="flex items-center gap-4">
                {/* Desktop Menu - Hidden on Mobile */}
                <div className="hidden md:flex items-center bg-slate-100/50 p-1.5 rounded-full border border-slate-200/60 backdrop-blur-sm">
                <button
                    onClick={() => setCurrentView(AppView.STYLIST)}
                    className={`flex items-center gap-2 px-4 sm:px-6 py-2 text-sm font-semibold rounded-full transition-all duration-300 ${
                    currentView === AppView.STYLIST 
                        ? 'bg-white text-brand-600 shadow-sm ring-1 ring-black/5' 
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                    }`}
                >
                    <Sparkles size={16} className={currentView === AppView.STYLIST ? "fill-brand-100" : ""} />
                    <span>Stylist</span>
                </button>
                <button
                    onClick={() => setCurrentView(AppView.WARDROBE)}
                    className={`flex items-center gap-2 px-4 sm:px-6 py-2 text-sm font-semibold rounded-full transition-all duration-300 ${
                    currentView === AppView.WARDROBE 
                        ? 'bg-white text-brand-600 shadow-sm ring-1 ring-black/5' 
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                    }`}
                >
                    <LayoutGrid size={16} className={currentView === AppView.WARDROBE ? "fill-brand-100" : ""} />
                    <span>Wardrobe</span>
                </button>
                <button
                    onClick={() => setCurrentView(AppView.HISTORY)}
                    className={`flex items-center gap-2 px-4 sm:px-6 py-2 text-sm font-semibold rounded-full transition-all duration-300 ${
                    currentView === AppView.HISTORY 
                        ? 'bg-white text-brand-600 shadow-sm ring-1 ring-black/5' 
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                    }`}
                >
                    <History size={16} className={currentView === AppView.HISTORY ? "fill-brand-100" : ""} />
                    <span>History</span>
                </button>
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                    <button 
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:bg-white hover:shadow-sm transition-all bg-white/50"
                    >
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center">
                            <User size={16} />
                        </div>
                        <ChevronDown size={14} className="text-slate-400" />
                    </button>

                    {showProfileMenu && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setShowProfileMenu(false)}></div>
                            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-fade-in">
                                <div className="p-4 border-b border-slate-50">
                                    <p className="font-bold text-slate-800">Demo User</p>
                                    <p className="text-xs text-slate-400 truncate">demo@outfityou.com</p>
                                </div>
                                
                                {/* Mobile View Navigation Links (Fallback) */}
                                <div className="p-2 space-y-1 md:hidden border-b border-slate-50">
                                     <button 
                                        onClick={() => { setCurrentView(AppView.STYLIST); setShowProfileMenu(false); }}
                                        className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl transition-colors ${currentView === AppView.STYLIST ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}
                                    >
                                        <Sparkles size={16} /> Stylist
                                    </button>
                                    <button 
                                        onClick={() => { setCurrentView(AppView.WARDROBE); setShowProfileMenu(false); }}
                                        className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl transition-colors ${currentView === AppView.WARDROBE ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}
                                    >
                                        <LayoutGrid size={16} /> Wardrobe
                                    </button>
                                    <button 
                                        onClick={() => { setCurrentView(AppView.HISTORY); setShowProfileMenu(false); }}
                                        className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl transition-colors ${currentView === AppView.HISTORY ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}
                                    >
                                        <History size={16} /> History
                                    </button>
                                </div>

                                <div className="p-2 space-y-1">
                                    <button 
                                        onClick={() => { setShowSettings(true); setShowProfileMenu(false); }}
                                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-brand-600 rounded-xl transition-colors"
                                    >
                                        <Settings size={16} /> Settings
                                    </button>
                                    <button 
                                        onClick={() => { setShowPrivacy(true); setShowProfileMenu(false); }}
                                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-brand-600 rounded-xl transition-colors"
                                    >
                                        <Shield size={16} /> Privacy Policy
                                    </button>
                                    <button 
                                        onClick={handleDeleteData}
                                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                    >
                                        <Trash2 size={16} /> Clear Data
                                    </button>
                                </div>
                                <div className="p-2 border-t border-slate-50 bg-slate-50/50">
                                    <button 
                                        onClick={handleLogout}
                                        className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-bold text-slate-600 hover:bg-white hover:shadow-sm hover:text-slate-900 rounded-xl transition-all border border-transparent hover:border-slate-200"
                                    >
                                        <LogOut size={16} /> Log Out
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow pt-6 sm:pt-10 pb-20 md:pb-12 relative overflow-hidden transition-colors duration-300">
        {/* Subtle Background Elements - Modern Gradient Mesh with Floating Animation */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[1000px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(var(--c-brand-600),0.15),rgba(255,255,255,0))] -z-10 pointer-events-none animate-pulse-slow"></div>
        <div className="absolute top-20 right-0 w-96 h-96 bg-brand-200/20 rounded-full blur-[100px] -z-10 mix-blend-multiply pointer-events-none animate-float"></div>
        <div className="absolute top-40 -left-20 w-96 h-96 bg-blue-200/20 rounded-full blur-[100px] -z-10 mix-blend-multiply pointer-events-none animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-brand-100/10 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
        
        {currentView === AppView.WARDROBE && (
          <WardrobeManager 
            wardrobe={wardrobe} 
            setWardrobe={setWardrobe}
            userPhotos={preferences.userPhotos}
            onSaveUserPhotos={handleSaveUserPhotos}
          />
        )}
        {currentView === AppView.STYLIST && (
          <StylistInterface 
            wardrobe={wardrobe} 
            preferences={preferences} 
            setPreferences={setPreferences} 
            onWearOutfit={handleWearOutfit}
          />
        )}
        {currentView === AppView.HISTORY && (
            <OutfitHistory preferences={preferences} wardrobe={wardrobe} />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar - Instagram Style */}
      <div className={`md:hidden fixed bottom-0 left-0 right-0 z-[60] transition-transform duration-300 ease-in-out ${isNavVisible ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="bg-white/85 backdrop-blur-md border-t border-slate-200/50 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.05)] h-12 flex justify-around items-center px-2">
            <button 
                onClick={() => setCurrentView(AppView.STYLIST)} 
                className={`p-2 rounded-xl transition-all active:scale-95 ${currentView === AppView.STYLIST ? 'text-brand-600 bg-brand-50/50' : 'text-slate-400 hover:text-slate-600'}`}
                aria-label="Stylist"
            >
                <Sparkles size={24} className={currentView === AppView.STYLIST ? "fill-brand-100" : ""} strokeWidth={currentView === AppView.STYLIST ? 2.5 : 2} />
            </button>
            <button 
                onClick={() => setCurrentView(AppView.WARDROBE)} 
                className={`p-2 rounded-xl transition-all active:scale-95 ${currentView === AppView.WARDROBE ? 'text-brand-600 bg-brand-50/50' : 'text-slate-400 hover:text-slate-600'}`}
                aria-label="Wardrobe"
            >
                <LayoutGrid size={24} className={currentView === AppView.WARDROBE ? "fill-brand-100" : ""} strokeWidth={currentView === AppView.WARDROBE ? 2.5 : 2} />
            </button>
            <button 
                onClick={() => setCurrentView(AppView.HISTORY)} 
                className={`p-2 rounded-xl transition-all active:scale-95 ${currentView === AppView.HISTORY ? 'text-brand-600 bg-brand-50/50' : 'text-slate-400 hover:text-slate-600'}`}
                aria-label="History"
            >
                <History size={24} className={currentView === AppView.HISTORY ? "fill-brand-100" : ""} strokeWidth={currentView === AppView.HISTORY ? 2.5 : 2} />
            </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-sm relative z-10 pb-20 md:pb-0 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <h4 className="font-bold text-slate-900 text-sm">OutfitYou AI</h4>
              <p className="text-slate-500 text-xs mt-1">Intelligent wardrobe styling powered by Gemini.</p>
            </div>
            
            <div className="flex items-center gap-6">
               <a href="#" className="text-slate-400 hover:text-brand-600 transition-colors"><Twitter size={18} /></a>
               <a href="#" className="text-slate-400 hover:text-brand-600 transition-colors"><Instagram size={18} /></a>
               <a href="#" className="text-slate-400 hover:text-brand-600 transition-colors"><Globe size={18} /></a>
            </div>
          </div>
          <div className="border-t border-slate-100 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-400">
            <p>&copy; 2024 OutfitYou. All rights reserved.</p>
            <div className="flex gap-4 mt-2 md:mt-0">
                <button onClick={() => setShowPrivacy(true)} className="hover:text-slate-600 cursor-pointer">Privacy Policy</button>
                <span className="hover:text-slate-600 cursor-pointer">Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;