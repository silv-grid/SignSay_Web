// Shared recognition and capture types. Camera frames remain in memory.

export interface LearningSession {
  id: string;
  createdAt: string;
  lastActiveAt: string;
  currentLessonId?: string;
  recordings: RecordingSession[];
}

export interface RecordingSession {
  id: string;
  sessionId: string;
  lessonId: string;
  expectedSign: string;
  videoBlob?: string; // Base64 encoded video
  frames: CapturedFrame[];
  aiResults: AIResult[];
  bestResult?: AIResult;
  createdAt: string;
  completedAt?: string;
}

export interface CapturedFrame {
  id: string;
  timestamp: number;
  imageBase64: string;
}

export interface AIResult {
  frameId: string;
  timestamp: string;
  predictions: Prediction[];
  topPrediction: Prediction | null;
  isMatch: boolean;
}

export interface Prediction {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  class: string;
  class_id: number;
  detection_id: string;
}
