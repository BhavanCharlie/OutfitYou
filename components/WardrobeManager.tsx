import React, { useState, useRef } from 'react';
import { ClothingItem, ClothingCategory } from '../types';
import { analyzeClothingImage } from '../services/geminiService';
import { Plus, Trash2, Shirt, Columns2, Layers, Footprints, Watch, Camera, Loader2, PackageOpen, Tag, X, Palette, Search, Edit2, UploadCloud, Save, Check, Lightbulb, Shield, User, AlertCircle } from 'lucide-react';

interface WardrobeManagerProps {
  wardrobe: ClothingItem[];
  setWardrobe: React.Dispatch<React.SetStateAction<ClothingItem[]>>;
  userPhotos: string[];
  onSaveUserPhotos: (photos: string[]) => void;
}

const CATEGORIES: { id: ClothingCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'top', label: 'Tops', icon: <Shirt size={18} /> },
  { id: 'bottom', label: 'Bottoms', icon: <Columns2 size={18} className="rotate-90" /> }, 
  { id: 'layer', label: 'Layers', icon: <Layers size={18} /> },
  { id: 'shoes', label: 'Shoes', icon: <Footprints size={18} /> },
  { id: 'accessory', label: 'Accessories', icon: <Watch size={18} /> },
];

const CATEGORY_THEMES: Record<string, { bg: string, text: string, iconBg: string, border: string }> = {
    'top': { bg: 'from-blue-50 to-indigo-50', text: 'text-blue-600', iconBg: 'bg-blue-100 text-blue-600', border: 'group-hover:border-blue-200' },
    'bottom': { bg: 'from-stone-50 to-orange-50', text: 'text-orange-700', iconBg: 'bg-orange-100 text-orange-600', border: 'group-hover:border-orange-200' },
    'layer': { bg: 'from-purple-50 to-fuchsia-50', text: 'text-purple-600', iconBg: 'bg-purple-100 text-purple-600', border: 'group-hover:border-purple-200' },
    'shoes': { bg: 'from-emerald-50 to-teal-50', text: 'text-emerald-600', iconBg: 'bg-emerald-100 text-emerald-600', border: 'group-hover:border-emerald-200' },
    'accessory': { bg: 'from-rose-50 to-pink-50', text: 'text-rose-600', iconBg: 'bg-rose-100 text-rose-600', border: 'group-hover:border-rose-200' },
};

const WardrobeManager: React.FC<WardrobeManagerProps> = ({ wardrobe, setWardrobe, userPhotos, onSaveUserPhotos }) => {
  // Tab State
  const [activeTab, setActiveTab] = useState<'wardrobe' | 'model'>('wardrobe');

  // Form State
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<ClothingCategory>('top');
  const [newItemColor, setNewItemColor] = useState('');
  const [newItemImage, setNewItemImage] = useState<string | null>(null);
  const [newItemTags, setNewItemTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // UI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ClothingCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modelDetected, setModelDetected] = useState<{detected: boolean, image: string} | null>(null);
  
  // Bulk Upload State
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ current: 0, total: 0 });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelInputRef = useRef<HTMLInputElement>(null);
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setNewItemImage(base64);
        analyzeImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleModelPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result as string;
            onSaveUserPhotos([...userPhotos, base64]);
        };
        reader.readAsDataURL(file);
      }
      if (modelInputRef.current) modelInputRef.current.value = '';
  };

  const removeModelPhoto = (index: number) => {
      const newPhotos = [...userPhotos];
      newPhotos.splice(index, 1);
      onSaveUserPhotos(newPhotos);
  };

  const handleBulkFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsBulkProcessing(true);
    setBulkProgress({ current: 0, total: files.length });

    const newItems: ClothingItem[] = [];

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setBulkProgress(prev => ({ ...prev, current: i + 1 }));
        
        try {
            const base64 = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(file);
            });

            const analysis = await analyzeClothingImage(base64);
            
            newItems.push({
                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                name: analysis.name || `Item ${i + 1}`,
                category: (analysis.category as ClothingCategory) || 'top',
                color: analysis.color || 'Unknown',
                styleTags: analysis.styleTags || [],
                image: base64
            });

            // Small delay to avoid API rate limits if any
            await new Promise(r => setTimeout(r, 500));

        } catch (err) {
            console.error(`Failed to process file ${i}`, err);
        }
    }

    setWardrobe(prev => [...newItems, ...prev]);
    setIsBulkProcessing(false);
    setBulkProgress({ current: 0, total: 0 });
    if (bulkInputRef.current) bulkInputRef.current.value = '';
  };

  const analyzeImage = async (base64: string) => {
    setIsAnalyzing(true);
    setModelDetected(null);
    setNewItemTags([]);
    try {
      const analysis = await analyzeClothingImage(base64);
      
      // Smart Detection: If it looks like a person, prompt user
      if (analysis.isModelCandidate) {
          setModelDetected({ detected: true, image: base64 });
      }

      if (analysis.name) setNewItemName(analysis.name);
      if (analysis.category) setNewItemCategory(analysis.category as ClothingCategory);
      if (analysis.color) setNewItemColor(analysis.color);
      if (analysis.styleTags) setNewItemTags(analysis.styleTags);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const confirmModelCandidate = () => {
      if (modelDetected) {
          onSaveUserPhotos([...userPhotos, modelDetected.image]);
          resetForm();
          setActiveTab('model'); // Switch to model tab to show it
          setModelDetected(null);
      }
  };

  const rejectModelCandidate = () => {
      setModelDetected(null);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    if (editingId) {
        setWardrobe(prev => prev.map(item => item.id === editingId ? {
            ...item,
            name: newItemName,
            category: newItemCategory,
            color: newItemColor,
            styleTags: newItemTags,
            image: newItemImage || item.image
        } : item));
        setEditingId(null);
    } else {
        const newItem: ClothingItem = {
            id: Date.now().toString(),
            name: newItemName,
            category: newItemCategory,
            color: newItemColor || 'Neutral',
            styleTags: newItemTags, 
            image: newItemImage || undefined
        };
        setWardrobe(prev => [newItem, ...prev]);
    }
    resetForm();
  };

  const startEditing = (item: ClothingItem) => {
    setEditingId(item.id);
    setNewItemName(item.name);
    setNewItemCategory(item.category);
    setNewItemColor(item.color);
    setNewItemTags(item.styleTags);
    setNewItemImage(item.image || null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const resetForm = () => {
    setNewItemName('');
    setNewItemCategory('top');
    setNewItemColor('');
    setNewItemTags([]);
    setNewItemImage(null);
    setEditingId(null);
    setTagInput('');
    setModelDetected(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDeleteItem = (id: string) => {
    setWardrobe(wardrobe.filter(item => item.id !== id));
    if (editingId === id) resetForm();
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !newItemTags.includes(tag)) {
        setNewItemTags([...newItemTags, tag]);
        setTagInput('');
    }
  };

  const handleKeyDownTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleAddTag();
    }
  };

  const removeTag = (tag: string) => {
      setNewItemTags(newItemTags.filter(t => t !== tag));
  };

  const filteredWardrobe = wardrobe.filter(item => {
    const matchesCategory = activeFilter === 'all' || item.category === activeFilter;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.color.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.styleTags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 animate-slide-up relative">
      <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-gradient-to-b from-brand-100/40 to-purple-100/40 blur-[80px] -z-10 rounded-full pointer-events-none animate-pulse-slow"></div>

      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-6">
        <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight relative inline-block">
                Digital Wardrobe
                <div className="absolute -bottom-2 left-0 w-1/3 h-1.5 bg-gradient-to-r from-brand-500 to-purple-500 rounded-full"></div>
            </h2>
             <p className="text-slate-500 mt-4 text-sm font-medium">Manage your collection and virtual models.</p>
        </div>

        {/* Tab Switcher */}
        <div className="bg-slate-100/80 p-1.5 rounded-xl flex items-center gap-1">
            <button 
                onClick={() => setActiveTab('wardrobe')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'wardrobe' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <Columns2 size={16} /> My Closet
            </button>
            <button 
                onClick={() => setActiveTab('model')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'model' ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <User size={16} /> My Virtual Model
                <span className="bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded-full text-[10px]">{userPhotos.length}</span>
            </button>
        </div>
      </div>

      {/* --- WARDROBE TAB --- */}
      {activeTab === 'wardrobe' && (
        <div className="animate-fade-in">
             <div className="flex items-center gap-4 w-full mb-10">
                <div className="relative group w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-600 transition-colors" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search your wardrobe..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 outline-none shadow-sm transition-all"
                    />
                </div>
                
                {/* Hidden Bulk Input */}
                <input 
                    type="file" 
                    multiple 
                    ref={bulkInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleBulkFiles}
                />
                <button 
                    onClick={() => bulkInputRef.current?.click()}
                    disabled={isBulkProcessing}
                    className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:text-brand-600 hover:border-brand-200 hover:shadow-lg transition-all flex items-center gap-2 font-bold text-sm shrink-0 shadow-sm ml-auto"
                    title="Bulk Upload"
                >
                    {isBulkProcessing ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
                    <span className="hidden sm:inline">Bulk Add</span>
                </button>
            </div>

            {/* Bulk Progress Banner */}
            {isBulkProcessing && (
                <div className="mb-8 bg-brand-50 border border-brand-100 rounded-2xl p-4 flex items-center justify-between animate-fade-in shadow-sm">
                    <div className="flex items-center gap-3">
                        <Loader2 size={24} className="animate-spin text-brand-600" />
                        <div>
                            <h4 className="font-bold text-brand-900">Analyze & Uploading...</h4>
                            <p className="text-xs text-brand-700">Processing image {bulkProgress.current} of {bulkProgress.total}</p>
                        </div>
                    </div>
                    <div className="w-32 h-2 bg-brand-200 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-brand-600 transition-all duration-300 rounded-full"
                            style={{ width: `${(bulkProgress.current / bulkProgress.total) * 100}%` }}
                        ></div>
                    </div>
                </div>
            )}

            {/* Model Detection Alert */}
            {modelDetected && (
                <div className="mb-8 p-4 bg-purple-50 border border-purple-100 rounded-2xl flex items-start gap-4 animate-slide-up shadow-sm">
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-full shrink-0">
                        <User size={24} />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-purple-900 mb-1">We detected a person in this photo!</h4>
                        <p className="text-sm text-purple-700 mb-3">
                            This looks like a full-body photo. Do you want to save this as your <strong>Virtual Model</strong> for try-ons instead of adding it as a clothing item?
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={confirmModelCandidate}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg text-xs font-bold hover:bg-purple-700 transition-colors"
                            >
                                Yes, Use as My Model
                            </button>
                            <button 
                                onClick={rejectModelCandidate}
                                className="px-4 py-2 bg-white border border-purple-200 text-purple-600 rounded-lg text-xs font-bold hover:bg-purple-50 transition-colors"
                            >
                                No, It's an Item
                            </button>
                        </div>
                    </div>
                     <div className="w-16 h-16 rounded-lg overflow-hidden border border-purple-200">
                        <img src={modelDetected.image} className="w-full h-full object-cover" />
                    </div>
                </div>
            )}

            {/* Add/Edit Item Panel */}
            <div className="relative mb-14 group rounded-3xl" ref={formRef}>
                <div className={`absolute -inset-[2px] bg-gradient-to-r rounded-[26px] opacity-70 group-hover:opacity-100 animate-gradient-xy blur-[2px] transition-opacity duration-500 ${editingId ? 'from-amber-300 via-orange-300 to-amber-300' : 'from-brand-300 via-purple-300 to-brand-300'}`}></div>
                
                <div className="relative bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-white/50">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <h3 className={`text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${editingId ? 'text-amber-700' : 'text-slate-700'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center shadow-lg text-white ${editingId ? 'bg-gradient-to-br from-amber-500 to-amber-600 shadow-amber-500/30' : 'bg-gradient-to-br from-brand-500 to-brand-600 shadow-brand-500/30'}`}>
                                {editingId ? <Edit2 size={12}/> : <Plus size={14}/>} 
                            </div>
                            {editingId ? 'Edit Item' : 'Add New Item'}
                        </h3>
                        {(newItemName || editingId) && (
                            <button onClick={resetForm} className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 font-semibold transition-colors">
                                <X size={14}/> Cancel
                            </button>
                        )}
                    </div>
                    
                    <form onSubmit={handleSaveItem} className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                    
                    {/* Image Upload Area */}
                    <div className="md:col-span-3">
                        <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`relative aspect-[3/4] w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group/upload ${
                            newItemImage ? (editingId ? 'border-amber-300 bg-amber-50' : 'border-brand-300 bg-brand-50') : 'border-slate-200 hover:border-brand-400 hover:bg-brand-50/30'
                        }`}
                        >
                        {newItemImage ? (
                            <img src={newItemImage} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-center p-4">
                            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3 group-hover/upload:bg-white group-hover/upload:text-brand-600 group-hover/upload:shadow-lg transition-all duration-300">
                                <Camera size={22} />
                            </div>
                            <span className="text-sm font-semibold text-slate-600 block group-hover/upload:text-brand-700">Upload Photo</span>
                            <span className="text-[11px] text-slate-400 mt-1">Drag & drop or click</span>
                            </div>
                        )}
                        {isAnalyzing && (
                            <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center text-brand-600 z-10">
                            <Loader2 className="animate-spin mb-2" size={28} />
                            <span className="text-xs font-bold tracking-wide uppercase">AI Analyzing...</span>
                            </div>
                        )}
                        </div>
                        {/* Photo Tip */}
                        <div className="mt-3 flex gap-2 p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-500 text-[10px] items-start">
                            <Lightbulb size={12} className="shrink-0 mt-0.5 text-brand-400" />
                            <span className="leading-tight">Tip: Flat, well-lit photos on a plain background work best for AI detection.</span>
                        </div>
                        <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        />
                    </div>

                    {/* Form Fields */}
                    <div className="md:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Item Name</label>
                            <input
                                type="text"
                                value={newItemName}
                                onChange={(e) => setNewItemName(e.target.value)}
                                placeholder={isAnalyzing ? "AI is identifying item..." : "e.g., Navy Wool Blazer"}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all font-medium placeholder-slate-300 shadow-sm"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                            <div className="relative">
                                <select
                                value={newItemCategory}
                                onChange={(e) => setNewItemCategory(e.target.value as ClothingCategory)}
                                className="w-full pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none appearance-none font-medium cursor-pointer shadow-sm"
                                >
                                {CATEGORIES.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                                ))}
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Color & Details</label>
                            <input
                            type="text"
                            value={newItemColor}
                            onChange={(e) => setNewItemColor(e.target.value)}
                            placeholder="e.g., Dark Navy, Textured"
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all font-medium placeholder-slate-300 shadow-sm"
                            />
                        </div>

                        {/* Tag Management */}
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Attributes & Style Tags</label>
                            <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 min-h-[60px] items-center">
                                {newItemTags.map((tag, idx) => (
                                    <span key={idx} className="inline-flex items-center px-2.5 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs rounded-lg font-medium shadow-sm group/tag">
                                        <Tag size={12} className="mr-1.5 text-brand-500"/> {tag}
                                        <button type="button" onClick={() => removeTag(tag)} className="ml-1.5 text-slate-300 hover:text-red-500 transition-colors">
                                            <X size={12} />
                                        </button>
                                    </span>
                                ))}
                                <div className="flex-grow min-w-[120px]">
                                    <input 
                                        type="text" 
                                        value={tagInput}
                                        onChange={(e) => setTagInput(e.target.value)}
                                        onKeyDown={handleKeyDownTag}
                                        onBlur={handleAddTag}
                                        placeholder={newItemTags.length === 0 ? "Type tag & hit Enter..." : "Add tag..."}
                                        className="w-full bg-transparent border-none text-sm focus:ring-0 placeholder-slate-400 text-slate-700"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="md:col-span-2 pt-4">
                            <button
                            type="submit"
                            disabled={!newItemName}
                            className={`w-full sm:w-auto px-8 py-3.5 text-white font-bold rounded-xl transition-all duration-300 text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:translate-y-0 relative overflow-hidden group hover:-translate-y-1 hover:shadow-2xl ${editingId ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 hover:shadow-amber-500/30' : 'bg-gradient-to-r from-slate-900 to-slate-800 hover:from-brand-600 hover:to-brand-500 hover:shadow-brand-500/30'}`}
                            >
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
                            {editingId ? <><Save size={18} /> Update Item</> : <><Plus size={18} /> Add to Wardrobe</>}
                            </button>
                        </div>
                    </div>
                    </form>
                </div>
            </div>

            {/* Filters */}
            <div className="flex overflow-x-auto pb-4 mb-6 gap-3 no-scrollbar border-b border-slate-200 relative">
                <button
                    onClick={() => setActiveFilter('all')}
                    className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-all border-b-2 relative ${
                        activeFilter === 'all' 
                        ? 'border-brand-600 text-brand-600 bg-white shadow-sm z-10' 
                        : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                >
                    All Items
                </button>
                {CATEGORIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveFilter(cat.id)}
                        className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-all border-b-2 whitespace-nowrap relative ${
                            activeFilter === cat.id
                            ? 'border-brand-600 text-brand-600 bg-white shadow-sm z-10' 
                            : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                        }`}
                    >
                        {cat.icon}
                        {cat.label}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 pb-20">
                {filteredWardrobe.length === 0 ? (
                    <div className="col-span-full py-20 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
                            {searchQuery ? <Search size={32} className="text-slate-300" /> : <UploadCloud size={32} className="text-brand-300" />}
                        </div>
                        <h3 className="font-bold text-slate-700 text-xl mb-2">
                            {searchQuery ? "No items match your search" : "Build Your Digital Closet"}
                        </h3>
                        <p className="text-sm max-w-md mx-auto text-slate-500 leading-relaxed mb-6">
                            {searchQuery 
                                ? "Try different keywords or tags." 
                                : "Upload photos of your clothing items. Our AI will automatically detect the category, color, and style, then help you create perfect outfits."}
                        </p>
                        {!searchQuery && (
                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <button 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-6 py-3 bg-brand-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-500/20 hover:bg-brand-700 hover:-translate-y-0.5 transition-all flex items-center gap-2 justify-center"
                                >
                                    <Camera size={18} />
                                    Upload Item
                                </button>
                                <button 
                                    onClick={() => bulkInputRef.current?.click()}
                                    className="px-6 py-3 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-2 justify-center"
                                >
                                    <UploadCloud size={18} />
                                    Bulk Upload
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    filteredWardrobe.map((item) => {
                        const theme = CATEGORY_THEMES[item.category] || CATEGORY_THEMES['top'];
                        const Icon = () => React.cloneElement(CATEGORIES.find(c => c.id === item.category)?.icon as React.ReactElement<any>, { size: 28 });

                        return (
                        <div key={item.id} className={`group relative bg-white rounded-3xl shadow-soft hover:shadow-hover hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden border border-slate-100 ${theme.border}`}>
                            
                            {/* Inner Content */}
                            <div className="relative bg-white flex flex-col h-full">
                                {/* Action Buttons */}
                                <div className="absolute top-2 right-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
                                    <button 
                                        onClick={() => startEditing(item)}
                                        className="p-2 bg-white/90 backdrop-blur-md text-amber-600 border border-amber-100 rounded-full hover:bg-amber-50 hover:shadow-sm transition-all shadow-sm transform hover:scale-105"
                                        title="Edit Item"
                                    >
                                        <Edit2 size={14} />
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteItem(item.id)}
                                        className="p-2 bg-white/90 backdrop-blur-md text-red-500 border border-red-100 rounded-full hover:bg-red-50 hover:shadow-sm transition-all shadow-sm transform hover:scale-105"
                                        title="Remove Item"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                
                                {/* Item Image or Placeholder */}
                                <div className={`w-full aspect-[4/5] relative overflow-hidden ${item.image ? 'bg-slate-100' : `bg-gradient-to-br ${theme.bg}`}`}>
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center group-hover:scale-105 transition-transform duration-500">
                                            <div className={`w-16 h-16 rounded-2xl ${theme.iconBg} shadow-sm flex items-center justify-center mb-4 transform rotate-3 group-hover:rotate-6 transition-transform duration-300`}>
                                                <Icon />
                                            </div>
                                            <span className={`text-[10px] font-bold uppercase tracking-widest ${theme.text} opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300`}>
                                                {item.category}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {/* Colorful Category Badge */}
                                    <div className="absolute top-3 left-3">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md shadow-sm border border-slate-100 ${theme.text}`}>
                                            {CATEGORIES.find(c => c.id === item.category)?.icon}
                                            {item.category}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-4 bg-white relative flex-grow flex flex-col">
                                    <div className="flex justify-between items-start gap-2 mb-1">
                                        <h4 className="font-bold text-slate-800 text-sm truncate leading-tight flex-1" title={item.name}>{item.name}</h4>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-3 font-medium">
                                        <Palette size={12} className={theme.text} /> {item.color}
                                    </div>

                                    {/* Tags Section */}
                                    <div className="flex flex-wrap gap-1.5 mt-auto pt-2 border-t border-slate-50">
                                        {item.styleTags && item.styleTags.length > 0 ? (
                                            item.styleTags.slice(0, 3).map((tag, idx) => (
                                                <span key={idx} className="text-[10px] px-2 py-0.5 bg-slate-50 text-slate-500 rounded-md border border-slate-100 font-semibold truncate max-w-full">
                                                    #{tag}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-[10px] text-slate-300 italic">No tags added</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )})
                )}
            </div>
        </div>
      )}

      {/* --- VIRTUAL MODEL TAB --- */}
      {activeTab === 'model' && (
        <div className="animate-fade-in max-w-4xl mx-auto">
             <div className="mb-10 text-center">
                 <h3 className="text-2xl font-bold text-slate-900 mb-3">Your Virtual Self</h3>
                 <p className="text-slate-500 max-w-xl mx-auto leading-relaxed">
                     Upload full-length photos of yourself. Our AI uses these to visualize outfits directly on your body, giving you a realistic preview of your style.
                 </p>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                 {/* Upload Card */}
                 <div 
                    onClick={() => modelInputRef.current?.click()}
                    className="aspect-[3/4] rounded-3xl border-3 border-dashed border-slate-200 hover:border-brand-400 hover:bg-brand-50/50 transition-all flex flex-col items-center justify-center gap-4 cursor-pointer group bg-slate-50/50"
                 >
                     <div className="w-16 h-16 rounded-full bg-white shadow-sm text-brand-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-slate-100">
                         <Plus size={32} />
                     </div>
                     <div className="text-center">
                         <h4 className="font-bold text-slate-700 group-hover:text-brand-600 text-lg">Add New Photo</h4>
                         <p className="text-xs text-slate-400 mt-1">Full body shot recommended</p>
                     </div>
                 </div>

                 {/* Existing Photos */}
                 {userPhotos.map((photo, idx) => (
                     <div key={idx} className="relative aspect-[3/4] rounded-3xl overflow-hidden group shadow-lg border border-slate-100 bg-white">
                         <img src={photo} alt={`Model ${idx + 1}`} className="w-full h-full object-cover" />
                         
                         <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-sm">
                             <button 
                                onClick={(e) => { e.stopPropagation(); removeModelPhoto(idx); }}
                                className="p-3 bg-white text-red-500 rounded-full hover:bg-red-50 hover:scale-110 transition-all shadow-lg"
                                title="Delete Photo"
                             >
                                 <Trash2 size={20} />
                             </button>
                         </div>
                         <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 shadow-sm border border-white/50">
                             Photo {idx + 1}
                         </div>
                     </div>
                 ))}
             </div>

             <div className="mt-12 p-6 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-4">
                 <div className="p-2 bg-blue-100 text-blue-600 rounded-full shrink-0">
                     <AlertCircle size={24} />
                 </div>
                 <div>
                     <h4 className="font-bold text-blue-900 mb-2">Tips for Best Results</h4>
                     <ul className="text-sm text-blue-800 space-y-2 list-disc list-inside">
                         <li>Use a plain background if possible.</li>
                         <li>Ensure good lighting where your clothes are clearly visible.</li>
                         <li>Stand in a neutral pose with arms slightly away from your body.</li>
                         <li>Avoid wearing baggy clothes in the source photo for better fitting.</li>
                     </ul>
                 </div>
             </div>
             
             <input 
                type="file" 
                ref={modelInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleModelPhotoUpload} 
            />
        </div>
      )}

    </div>
  );
};

export default WardrobeManager;