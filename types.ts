
export type ClothingCategory = 'top' | 'bottom' | 'shoes' | 'layer' | 'accessory';

export interface ClothingItem {
  id: string;
  name: string;
  category: ClothingCategory;
  color: string;
  styleTags: string[];
  image?: string; // Base64 string or URL
}

export interface OutfitRecommendation {
  id: string;
  name: string;
  items: string[]; // IDs of the items
  itemNames: string[]; // Names for display
  reasoning: string;
  confidenceScore: number;
  accessories: string[];
  warnings: string[];
  visualSuggestion: string; // Description of how to wear it
  // New visual fields
  visualLayout?: string;
  visualizationType?: 'user_photo' | 'avatar'; // Track which type was decided
  imageDescription?: string;
  generatedImageUrl?: string;
}

export interface WornHistoryItem {
    id: string;
    date: string; // ISO date string
    outfit: OutfitRecommendation;
}

export interface DislikedOutfit {
    id: string;
    name: string;
    reason: string;
    date: string;
}

export type Theme = 'light' | 'dark' | 'christmas';

export interface UserPreferences {
  stylePersona: string;
  preferredFit: 'slim' | 'regular' | 'relaxed' | 'oversized';
  lovedColors: string[];
  avoidColors: string[];
  comfortLevel: 'high' | 'medium' | 'low'; // Priority on comfort
  likedOutfits: OutfitRecommendation[];
  dislikedOutfits: DislikedOutfit[];
  wornHistory: WornHistoryItem[];
  userPhotos: string[]; // Array of Base64 strings for user full-body photos
  theme?: Theme;
}

export enum AppView {
  WARDROBE = 'WARDROBE',
  STYLIST = 'STYLIST',
  HISTORY = 'HISTORY',
}