export interface SectionBreakdown {
  section: string;
  timeRange: string;
  descriptionJa: string;
  descriptionEn: string;
}

export interface SongAnalysisResponse {
  title: string;
  artist: string;
  genre: string;
  subgenres: string[];
  tempoBpm: number;
  keyScale: string;
  moodVibe: string[];
  instruments: string[];
  commentaryJa: string;
  commentaryEn: string;
  structure: SectionBreakdown[];
  recommendedSceneJa: string;
  recommendedSceneEn: string;
  productionNotesJa: string;
  productionNotesEn: string;
}

export interface AnalysisHistoryItem {
  id: string;
  timestamp: string; // ISO string
  fileName: string;
  fileSize: string;
  result: SongAnalysisResponse;
}
