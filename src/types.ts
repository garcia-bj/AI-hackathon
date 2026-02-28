export enum ToxicityLevel {
  OPTIMAL = 'ÓPTIMO',
  MODERATE = 'MODERADO',
  CRITICAL = 'CRÍTICO',
}

export interface Report {
  id: string;
  province: string;
  zoneName: string;
  timestamp: string;
  description: string;
  level: ToxicityLevel;
  coords: { lat: number; lng: number };
  hazardLevel: number;
  toxicityIndex: number;
  toxicityTrend: number;
  aqiScore: number;
  aqiTrend: number;
  riskLevel: string;
  no2Value: number;
  pm25Value: number;
}

export interface MedicalCenter {
  id: string;
  name: string;
  type: 'Hospital' | 'Clínica' | 'Centro de Salud';
  address: string;
  phone: string;
  specialties: string[];
  zones: string[]; // Zones it serves
}

export type View = 'map' | 'reports' | 'analysis' | 'alerts' | 'profile' | 'medical-centers' | 'chat';
