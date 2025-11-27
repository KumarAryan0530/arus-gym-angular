export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: Date;
}

export enum GymFeature {
  POOL = 'Olympic Size Pool',
  CROSSFIT = 'Crossfit Arena',
  SAUNA = 'Steam & Sauna',
  TRAINERS = 'Certified Trainers'
}

export interface BookingDetails {
  name?: string;
  time?: string;
  type: 'tour' | 'consultation';
}
