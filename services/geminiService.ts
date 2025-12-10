import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ClothingItem, OutfitRecommendation, UserPreferences, ClothingCategory } from "../types";

// Define the response schema for the outfit generation
const outfitResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    combinations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          outfit_name: { type: Type.STRING },
          items: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of the EXACT 'id' strings from the provided inventory. DO NOT CREATE NEW IDs." },
          visualization_type: { type: Type.STRING, enum: ["user_photo", "avatar"], description: "MUST be 'user_photo' if user photos are available." },
          image_description: { type: Type.STRING, description: "Detailed visual description. IF user_photo: 'The user in the reference photo wearing [items]...'. IF avatar: 'A mannequin wearing...'" },
          why_it_works: { type: Type.STRING },
          confidence_score: { type: Type.NUMBER },
          visualSuggestion: { type: Type.STRING, description: "Styling tip (tuck, roll, etc)." },
          accessories: { type: Type.ARRAY, items: { type: Type.STRING } },
          warnings: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["outfit_name", "items", "visualization_type", "image_description", "why_it_works", "confidence_score"]
      }
    }
  },
  required: ["combinations"]
};

// Define response schema for detailed image analysis
const analysisResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    category: { 
      type: Type.STRING, 
      enum: ['top', 't-shirt', 'shirt', 'jeans', 'trousers', 'shorts', 'dress', 'skirt', 'hoodie', 'jacket', 'blazer', 'sneakers', 'boots', 'sandals', 'accessory'] 
    },
    main_color: { type: Type.STRING },
    secondary_colors: { type: Type.ARRAY, items: { type: Type.STRING } },
    pattern: { 
      type: Type.STRING, 
      enum: ['solid', 'stripes', 'checks', 'floral', 'graphic', 'abstract', 'other'] 
    },
    style: { 
      type: Type.STRING, 
      enum: ['casual', 'smart casual', 'business', 'formal', 'sporty', 'streetwear', 'ethnic'] 
    },
    fit: { 
      type: Type.STRING, 
      enum: ['slim', 'regular', 'relaxed', 'oversized', 'unknown'] 
    },
    best_seasons: { type: Type.ARRAY, items: { type: Type.STRING } },
    short_description: { type: Type.STRING },
    image_crop_hint: { type: Type.STRING },
    is_model_candidate: { type: Type.BOOLEAN, description: "Set to TRUE if the image shows a full-body or 3/4-body human clearly visible. Set to FALSE if it is just a standalone clothing item or flat lay." },
  },
  required: ["category", "main_color", "pattern", "style", "fit", "short_description", "is_model_candidate"]
};

// Schema for avatar prompt generation
const avatarPromptSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    image_prompt: { type: Type.STRING, description: "The detailed image generation prompt." }
  },
  required: ["image_prompt"]
};

const getAi = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to map detailed specific categories to app's generic categories
const mapCategoryToApp = (detected: string): ClothingCategory => {
  const map: Record<string, ClothingCategory> = {
    't-shirt': 'top', 
    'shirt': 'top', 
    'top': 'top', 
    'dress': 'top',
    'jeans': 'bottom', 
    'trousers': 'bottom', 
    'shorts': 'bottom', 
    'skirt': 'bottom',
    'jacket': 'layer', 
    'blazer': 'layer', 
    'hoodie': 'layer',
    'sneakers': 'shoes', 
    'boots': 'shoes', 
    'sandals': 'shoes',
    'accessory': 'accessory'
  };
  return map[detected.toLowerCase()] || 'top';
};

export const analyzeClothingImage = async (base64Image: string): Promise<Partial<ClothingItem> & { isModelCandidate?: boolean }> => {
  const ai = getAi();
  
  const data = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

  const prompt = `
    You are a wardrobe-vision AI.
    Analyze this image. 
    First, detect if this is a standalone CLOTHING ITEM (flat lay, hanger, ghost mannequin) OR a HUMAN MODEL (full body or 3/4 body person).
    
    If it is a human model suitable for virtual try-on, set 'is_model_candidate' to true.
    
    Then, regardless of that, identify the MAIN clothing item visible (e.g. if a person is wearing a shirt, describe the shirt).
    
    Return:
    category: (top / t-shirt / shirt / jeans / trousers / shorts / dress / skirt / hoodie / jacket / blazer / sneakers / boots / sandals / accessory)
    main_color:
    secondary_colors:
    pattern: (solid / stripes / checks / floral / graphic / abstract / other)
    style: (casual / smart casual / business / formal / sporty / streetwear / ethnic)
    fit: (slim / regular / relaxed / oversized / unknown)
    best_seasons: (summer / winter / all-season etc.)
    short_description: 1 line
    image_crop_hint: how to crop it for a clean wardrobe thumbnail (e.g., “center on torso, remove background”)
    is_model_candidate: boolean
    
    Respond in JSON only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: data } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisResponseSchema,
      }
    });

    if (response.text) {
        const result = JSON.parse(response.text);
        
        const appCategory = mapCategoryToApp(result.category);
        
        const tags = [
            result.style, 
            result.pattern !== 'solid' ? result.pattern : null, 
            result.fit !== 'unknown' ? result.fit : null,
            ...(result.best_seasons || [])
        ].filter(Boolean) as string[];

        return {
            name: result.short_description,
            category: appCategory,
            color: result.main_color,
            styleTags: tags,
            isModelCandidate: result.is_model_candidate
        };
    }
    throw new Error("No analysis data returned");
  } catch (error) {
    console.error("Image Analysis Error:", error);
    throw error;
  }
};

export const generateOutfits = async (
  wardrobe: ClothingItem[],
  occasion: string,
  destination: string,
  preferences: UserPreferences,
  weather: string = "Not specified"
): Promise<OutfitRecommendation[]> => {
  const ai = getAi();

  const wardrobeInventory = wardrobe.map(item => ({
    id: item.id,
    name: item.name,
    category: item.category,
    color: item.color,
    styleTags: item.styleTags
  }));

  const hasUserPhotos = preferences.userPhotos && preferences.userPhotos.length > 0;

  // Construct history summary
  const likedSummary = preferences.likedOutfits.slice(-5).map(o => `${o.name} (${o.reasoning})`).join('; ');
  const dislikedSummary = preferences.dislikedOutfits.slice(-5).map(o => `${o.name} - Reason: ${o.reason}`).join('; ');
  const lovedColors = preferences.lovedColors.join(', ');
  const avoidColors = preferences.avoidColors.join(', ');

  const prompt = `
    You are a strictly constrained wardrobe assembling engine.
    
    *** CRITICAL INVENTORY RULES ***
    1. You may ONLY use items from the provided WARDROBE INVENTORY list below.
    2. You MUST use the exact 'id' strings provided. 
    3. DO NOT invent items. DO NOT hallunicate items that are not in the list.
    4. If a category (like shoes) is missing from the wardrobe, do NOT include shoes in the 'items' list. Mention the need for shoes in 'accessories' or 'visualSuggestion' instead.
    
    WARDROBE INVENTORY:
    ${JSON.stringify(wardrobeInventory)}

    USER CONTEXT:
    - Occasion: ${occasion}
    - Destination: ${destination}
    - Weather: ${weather}
    - User Photos Available: ${hasUserPhotos ? "YES" : "NO"}
    
    USER PREFERENCES:
    - Style Persona: ${preferences.stylePersona}
    - Loved Colors: ${lovedColors || "No specific preference"}
    - Avoid Colors: ${avoidColors || "None"}

    VISUALIZATION RULES:
    - IF "User Photos Available" is YES: You MUST set 'visualization_type' to 'user_photo' for ALL outfits.
    - IF "User Photos Available" is NO: Set 'visualization_type' to 'avatar'.

    TASK:
    Generate 4 distinct outfit combinations using ONLY the provided inventory IDs.
    
    Return JSON matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: outfitResponseSchema,
        temperature: 0.5, // Lower temperature to reduce hallucination
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI");

    const data = JSON.parse(jsonText);
    
    return data.combinations.map((outfit: any, index: number) => {
      // Filter out any IDs that might have been hallucinated despite instructions
      const validItems = outfit.items.filter((id: string) => wardrobe.some(w => w.id === id));
      const selectedItems = validItems.map((id: string) => wardrobe.find(w => w.id === id)?.name || "Unknown Item");
      
      return {
        id: `generated-${Date.now()}-${index}`,
        name: outfit.outfit_name,
        items: validItems, // Only use valid IDs
        itemNames: selectedItems,
        reasoning: outfit.why_it_works,
        confidenceScore: outfit.confidence_score,
        accessories: outfit.accessories || [],
        warnings: outfit.warnings || [],
        visualSuggestion: outfit.visualSuggestion || "Wear with confidence.",
        visualizationType: outfit.visualization_type,
        imageDescription: outfit.image_description
      };
    });

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const generateAvatarPrompt = async (items: ClothingItem[]): Promise<string> => {
    const ai = getAi();
    
    const itemsList = items.map(i => `- ID ${i.id}: ${i.color} ${i.name} (${i.category}, ${i.styleTags.join(', ')})`).join('\n');

    const prompt = `
      Using these wardrobe items:
      ${itemsList}

      Generate an image prompt that renders:
      A gender-neutral, simple avatar or mannequin
      Wearing the items listed above.
      
      Style: minimal, flat illustration or 3D mannequin, no face details
      Background: plain, soft gradient, no distractions

      Output a single field: image_prompt that I can send to an image generation model.
      Respond in JSON only.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: avatarPromptSchema
            }
        });
        
        if (response.text) {
            const result = JSON.parse(response.text);
            return result.image_prompt;
        }
        throw new Error("No prompt generated");
    } catch (error) {
        console.error("Avatar Prompt Error:", error);
        throw error;
    }
};

export const generateOutfitVisualization = async (
    description: string, 
    referenceItems: ClothingItem[] = [],
    userPhotoBase64?: string
): Promise<string> => {
    const ai = getAi();
    const parts: any[] = [];

    // 1. Add User Photo if available - This MUST be the first image part for the logic below
    if (userPhotoBase64) {
        const userMatches = userPhotoBase64.match(/^data:(image\/\w+);base64,(.+)$/);
        if (userMatches) {
            parts.push({
                inlineData: {
                    mimeType: userMatches[1],
                    data: userMatches[2]
                }
            });
        }
    }

    // 2. Add reference items (clothing)
    referenceItems.forEach(item => {
        if (item.image) {
            const matches = item.image.match(/^data:(image\/\w+);base64,(.+)$/);
            if (matches) {
                parts.push({
                    inlineData: {
                        mimeType: matches[1],
                        data: matches[2]
                    }
                });
            }
        }
    });

    // 3. Construct prompt
    let promptText = "";

    if (userPhotoBase64) {
        // Explicit instruction mapping the input images
        promptText = `
        TASK: Virtual Try-On / Fashion Editing.
        
        INPUTS:
        - Image 1: THE USER (Reference Person).
        - Images 2+: CLOTHING ITEMS to be worn.
        
        INSTRUCTIONS:
        Generate a photorealistic image of the person from Image 1 wearing the clothing items provided in the subsequent images.
        
        STRICT CONSTRAINTS:
        1. IDENTITY PRESERVATION: The output MUST look exactly like the person in Image 1 (same face, body shape, skin tone, hair, pose).
        2. BACKGROUND: Keep the background consistent with Image 1.
        3. FIT: The clothes must fit the user's body shape naturally.
        
        Outfit Description: ${description}
        `;
    } else {
        promptText = `
        Create a high quality fashion image of a neutral mannequin or model wearing these specific items.
        The images provided are the specific clothing items. Replicate their color, texture, and style exactly.
        ${description}
        `;
    }

    parts.push({ text: promptText });

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image', // Using flash-image for editing/generation
            contents: { parts }
        });
        
        let imageUrl = '';
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                break;
            }
        }
        
        if (!imageUrl) throw new Error("No image generated");
        return imageUrl;
    } catch (error) {
        console.error("Image Gen Error:", error);
        throw error;
    }
}