export const LIGHT_LEVELS = ['bright', 'diffused', 'shade'] as const;
 
export type LightLevel = (typeof LIGHT_LEVELS)[number];
 
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
 
export type Season = (typeof SEASONS)[number];
 
export interface SeasonCare {
  watering: number;
  light: LightLevel;
  lightText: string;
}
 
export interface Plant {
  readonly id: string;
  plantCode: string;
  addedAt: string;
  title: string;
  fullTitle: string;
  light: LightLevel;
  watering: number;
  maxHeight: number;
  repotMonth: number;
  repotMonths: readonly number[];
  petSafe: boolean;
  toxicNote: string | null;
  summary: string;
  description: string;
  image: string;
  imageSmall: string;
  imageAlt: string;
  careBySeason: Record<Season, SeasonCare>;
}
 
export type NewPlant = Omit<Plant, 'id'>;
 