export type Gender = 'male' | 'female';
export type StyleType = 'casual' | 'semi' | 'formal';
export type WeatherTier = 'hot' | 'warm' | 'mild' | 'cool' | 'cold';

export interface OutfitItems {
  top: string;
  bottom: string;
  outer?: string;
  shoes: string;
}

export interface StyleOption {
  style: StyleType;
  label: string;
  items: OutfitItems;
  illustrationKey: string; // e.g. "male_mild_casual"
  comment?: string;        // Claude가 채워줌
}

export interface WeatherData {
  temp: number;
  tempMin: number;
  tempMax: number;
  description: string;
  icon: string;
  cityName: string;
}
