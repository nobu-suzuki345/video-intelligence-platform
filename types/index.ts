// 動画分析結果の型定義

export interface VideoMetadata {
  id: string;
  filename: string;
  duration: number;
  size: number;
  format: string;
  uploadedAt: string;
}

export interface EntityType {
  type: 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'PRODUCT' | 'TECHNOLOGY' | 'BRAND' | 'OBJECT' | 'TEXT' | 'OTHER';
  name: string;
  confidence: number;
  timestamps?: number[];
  context?: string;
}

export interface VisualEntity extends EntityType {
  source: 'visual';
  frameIndex?: number;
}

export interface AudioEntity extends EntityType {
  source: 'audio';
}

export interface TranscriptionSegment {
  text: string;
  start: number;
  end: number;
  confidence?: number;
}

export interface Transcription {
  fullText: string;
  segments: TranscriptionSegment[];
  language: string;
  duration: number;
}

export interface QualityScore {
  overall: number;
  technical: number;
  visual: number;
  audio: number;
  content: number;
}

export interface ImprovementSuggestion {
  category: 'technical' | 'visual' | 'audio' | 'content';
  severity: 'low' | 'medium' | 'high';
  description: string;
  timestamp?: number;
}

export interface VideoEmbedding {
  model: string;
  dimensions: number;
  vector: number[];
  textSummary: string;
  generatedAt: string;
}

export interface PlatformScore {
  platform: string;
  score: number;
  reasons: string[];
  isRecommended: boolean;
}

export interface TweetSuggestion {
  type: 'empathy' | 'question' | 'story';
  text: string;
  hashtags: string[];
}

export interface SnsOptimization {
  platformScores: PlatformScore[];
  twitter: {
    score: number;
    viralPotential: number;
    tweetSuggestions: TweetSuggestion[];
    bestPostingTimes: string[];
    engagementPrediction: {
      impressions: string;
      likes: string;
      retweets: string;
      replies: string;
    };
  };
  linkedin: {
    score: number;
    captionSuggestion: string;
    hashtags: string[];
  };
  youtube: {
    score: number;
    titleSuggestion: string;
    descriptionSuggestion: string;
  };
  tiktok: {
    score: number;
    captionSuggestion: string;
    trendingHashtags: string[];
  };
  instagram: {
    score: number;
    captionSuggestion: string;
    hashtags: string[];
  };
}

export interface VideoAnalysisResult {
  metadata: VideoMetadata;
  transcription: Transcription;
  visualEntities: VisualEntity[];
  audioEntities: AudioEntity[];
  qualityScore: QualityScore;
  improvements: ImprovementSuggestion[];
  snsOptimization?: SnsOptimization;
  embedding?: VideoEmbedding;
  knowledgeGraph?: {
    nodes: string[];
    edges: Array<[string, string, string]>;
  };
  processingTime: number;
}

export interface AnalysisProgress {
  stage: 'uploading' | 'extracting' | 'transcribing' | 'analyzing_frames' | 'extracting_entities' | 'evaluating' | 'complete' | 'error';
  progress: number;
  message: string;
  error?: string;
}

