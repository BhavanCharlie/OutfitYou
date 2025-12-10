import React, { useRef } from 'react';
import { X, Sun, Moon, Gift, Settings, Check, User, Camera, Plus, Trash2 } from 'lucide-react';
import { Theme } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
  userPhotos: string[];
  onSaveUserPhotos: (photos: string[]) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
    isOpen, 
    onClose, 
    currentTheme, 
    onThemeChange,
    userPhotos,
    onSaveUserPhotos 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result as string;
            onSaveUserPhotos([...userPhotos, base64]);
        };
        reader.readAsDataURL(files[0]);
    }
    // clear input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePhoto = (index: number) => {
      const newPhotos = [...userPhotos];
      newPhotos.splice(index, 1);
      onSaveUserPhotos(newPhotos);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto relative border border-slate-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all z-10"
        >
          <X size={20} />
        </button>

        <div className="p-6 border-b border-slate-100 bg-slate-50/50 sticky top-0 z-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-100 text-brand-600 rounded-lg">
                <Settings size={22} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">App Settings</h2>
          </div>
        </div>

        <div className="p-6 space-y-8">
            {/* User Model Section */}
            <section>
                <div className="flex items-center justify-between mb-4">
                     <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                        <User size={14} /> My Virtual Model
                     </h3>
                     <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{userPhotos.length}/3 Photos</span>
                </div>
                
                <p className="text-xs text-slate-500 mb-4 leading-relaxed bg-blue-50 p-3 rounded-xl border border-blue-100">
                    <strong>Tip:</strong> Upload full-length photos of yourself in neutral poses. The AI will overlay outfits onto these photos for a realistic try-on experience.
                </p>

                <div className="grid grid-cols-3 gap-3">
                    {userPhotos.map((photo, idx) => (
                        <div key={idx} className="relative aspect-[3/4] rounded-xl overflow-hidden group shadow-sm border border-slate-200">
                            <img src={photo} alt={`Model ${idx}`} className="w-full h-full object-cover" />
                            <button 
                                onClick={() => removePhoto(idx)}
                                className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-sm"
                            >
                                <Trash2 size={12} />
                            </button>
                        </div>
                    ))}
                    
                    {userPhotos.length < 3 && (
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="aspect-[3/4] rounded-xl border-2 border-dashed border-slate-200 hover:border-brand-400 hover:bg-brand-50/50 transition-all flex flex-col items-center justify-center gap-2 group"
                        >
                            <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center group-hover:bg-brand-100 group-hover:text-brand-500 transition-colors">
                                <Plus size={20} />
                            </div>
                            <span className="text-xs font-bold text-slate-400 group-hover:text-brand-600">Add Photo</span>
                        </button>
                    )}
                </div>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                />
            </section>

          {/* Theme Section */}
          <section>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Appearance</h3>
            
            <div className="grid grid-cols-1 gap-3">
                {/* Light Mode */}
                <button
                    onClick={() => onThemeChange('light')}
                    className={`flex items-center p-4 rounded-xl border transition-all ${
                        currentTheme === 'light' 
                        ? 'bg-slate-50 border-brand-500 ring-1 ring-brand-500/20' 
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                    <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center mr-4">
                        <Sun size={20} />
                    </div>
                    <div className="text-left flex-1">
                        <span className="block font-bold text-slate-900">Light Mode</span>
                        <span className="text-xs text-slate-500">Clean, bright interface</span>
                    </div>
                    {currentTheme === 'light' && <Check size={20} className="text-brand-600" />}
                </button>

                {/* Dark Mode */}
                <button
                    onClick={() => onThemeChange('dark')}
                    className={`flex items-center p-4 rounded-xl border transition-all ${
                        currentTheme === 'dark' 
                        ? 'bg-slate-800 border-brand-500 ring-1 ring-brand-500/20' 
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-500 flex items-center justify-center mr-4">
                        <Moon size={20} />
                    </div>
                    <div className="text-left flex-1">
                        <span className={`block font-bold ${currentTheme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Dark Mode</span>
                        <span className="text-xs text-slate-500">Easy on the eyes</span>
                    </div>
                    {currentTheme === 'dark' && <Check size={20} className="text-brand-600" />}
                </button>

                {/* Holiday Theme */}
                <button
                    onClick={() => onThemeChange('christmas')}
                    className={`flex items-center p-4 rounded-xl border transition-all relative overflow-hidden group ${
                        currentTheme === 'christmas' 
                        ? 'bg-red-50 border-red-500 ring-1 ring-red-500/20' 
                        : 'bg-white border-slate-200 hover:border-red-200 hover:bg-red-50/30'
                    }`}
                >
                     <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mr-4 z-10">
                        <Gift size={20} />
                    </div>
                    <div className="text-left flex-1 z-10">
                        <span className="block font-bold text-slate-900">Holiday Edition</span>
                        <span className="text-xs text-slate-500">Festive colors & joy</span>
                    </div>
                    {currentTheme === 'christmas' && <Check size={20} className="text-red-600 z-10" />}
                </button>
            </div>
          </section>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end sticky bottom-0 z-10">
             <button 
                onClick={onClose}
                className="px-5 py-2 text-sm font-bold text-slate-600 hover:text-slate-900"
            >
                Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;