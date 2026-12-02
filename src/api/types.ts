export type ClothCategory =
  | "top"
  | "bottom"
  | "outerwear"
  | "one_piece"
  | "footwear"
  | "accessory";

export type Season = "all" | "spring_fall" | "summer" | "winter";

export interface User {
  id: string;
  email: string;
  username: string;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Cloth {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: ClothCategory;
  subcategory: string | null;
  color: string | null;
  primary_color?: string | null;
  fit: string | null;
  styles: string | null;
  style_list: string[];
  weather: string | null;
  season: Season;
  image_path: string;
  image_url: string;
  protected_image_url: string;
  is_clean: boolean;
  is_favorite: boolean;
  created_at: string;
}

export interface GarmentAIAnalysis {
  name: string;
  description: string;
  category: ClothCategory;
  subcategory: string;
  color: string;
  fit: string;
  styles: string[];
  weather: string;
  season: Season;
}

export interface ClothUpdatePayload {
  name?: string;
  description?: string;
  category?: ClothCategory;
  subcategory?: string;
  color?: string;
  fit?: string;
  styles?: string[] | string;
  weather?: string;
  season?: Season;
  is_clean?: boolean;
  is_favorite?: boolean;
}

export interface OutfitClothItem {
  cloth: Cloth;
  slot_role: string | null;
}

export interface Outfit {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  occasion: string | null;
  weather: string | null;
  ai_reasoning: string | null;
  is_ai_generated: boolean;
  created_at: string;
  items: OutfitClothItem[];
}

export interface GenerateOutfitsRequest {
  prompt?: string;
  occasion?: string;
  weather?: string;
  must_include_cloth_ids?: string[];
  count?: number;
  only_clean?: boolean;
  save_immediately?: boolean;
  language?: "en" | "es";
}

export interface TranslateResponse {
  translations: string[];
}
