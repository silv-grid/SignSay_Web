// Session-based storage for SignSay learning sessions
// No authentication - each device/browser gets a unique session

const SESSION_KEY = "signsay_session";
const RECORDINGS_KEY = "signsay_recordings";
const ALPHABET_PROGRESS_KEY = "signsay_alphabet_progress";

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

// Generate a unique session ID
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// Generate a unique recording ID
export function generateRecordingId(): string {
  return `rec_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// Get or create the current session
export function getSession(): LearningSession {
  if (typeof window === "undefined") {
    return createNewSession();
  }

  const stored = localStorage.getItem(SESSION_KEY);
  if (stored) {
    try {
      const session = JSON.parse(stored) as LearningSession;
      // Update last active time
      session.lastActiveAt = new Date().toISOString();
      saveSession(session);
      return session;
    } catch {
      // Invalid session data, create new
      return createNewSession();
    }
  }
  return createNewSession();
}

// Create a new session
function createNewSession(): LearningSession {
  const session: LearningSession = {
    id: generateSessionId(),
    createdAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
    recordings: [],
  };

  if (typeof window !== "undefined") {
    saveSession(session);
  }

  return session;
}

// Save session to storage
function saveSession(session: LearningSession): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

// Start a new recording session
export function startRecordingSession(
  lessonId: string,
  expectedSign: string,
): RecordingSession {
  const session = getSession();

  const recording: RecordingSession = {
    id: generateRecordingId(),
    sessionId: session.id,
    lessonId,
    expectedSign,
    frames: [],
    aiResults: [],
    createdAt: new Date().toISOString(),
  };

  return recording;
}

// Save a recording session
export function saveRecordingSession(recording: RecordingSession): void {
  const session = getSession();

  // Update or add the recording
  const existingIndex = session.recordings.findIndex(
    (r) => r.id === recording.id,
  );
  if (existingIndex >= 0) {
    session.recordings[existingIndex] = recording;
  } else {
    session.recordings.push(recording);
  }

  // Keep only last 10 recordings to save space
  if (session.recordings.length > 10) {
    session.recordings = session.recordings.slice(-10);
  }

  saveSession(session);
}

// Get a specific recording
export function getRecording(recordingId: string): RecordingSession | null {
  const session = getSession();
  return session.recordings.find((r) => r.id === recordingId) || null;
}

// Get the latest recording
export function getLatestRecording(): RecordingSession | null {
  const session = getSession();
  return session.recordings.length > 0
    ? session.recordings[session.recordings.length - 1]
    : null;
}

// Store the current recording result temporarily for the results page
const CURRENT_RESULT_KEY = "signsay_current_result";

export interface CurrentResult {
  recordingId: string;
  videoUrl: string;
  expectedSign: string;
  lessonId: string;
  lessonTitle: string;
  alphabetLetter?: string;
  aiResults: AIResult[];
  bestResult: AIResult | null;
  overallConfidence: number;
  isMatch: boolean;
  timestamp: string;
}

export interface AlphabetProgress {
  currentUnlockedLetterIndex: number;
  completedLetters: string[];
  updatedAt: string;
}

const defaultAlphabetProgress = (): AlphabetProgress => ({
  currentUnlockedLetterIndex: 0,
  completedLetters: [],
  updatedAt: new Date().toISOString(),
});

const normalizeLetter = (letter: string): string =>
  letter.trim().toUpperCase();

const getAlphabetIndex = (letter: string): number => {
  const normalized = normalizeLetter(letter);
  const code = normalized.charCodeAt(0);
  if (Number.isNaN(code)) return -1;
  const index = code - 65;
  return index >= 0 && index <= 25 ? index : -1;
};

const saveAlphabetProgress = (progress: AlphabetProgress): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(ALPHABET_PROGRESS_KEY, JSON.stringify(progress));
  }
};

export function getAlphabetProgress(): AlphabetProgress {
  if (typeof window === "undefined") {
    return defaultAlphabetProgress();
  }

  const stored = localStorage.getItem(ALPHABET_PROGRESS_KEY);
  if (!stored) {
    const initial = defaultAlphabetProgress();
    saveAlphabetProgress(initial);
    return initial;
  }

  try {
    const parsed = JSON.parse(stored) as AlphabetProgress;
    const normalizedLetters = Array.isArray(parsed.completedLetters)
      ? parsed.completedLetters.map((letter) => normalizeLetter(letter))
      : [];
    return {
      currentUnlockedLetterIndex:
        typeof parsed.currentUnlockedLetterIndex === "number"
          ? parsed.currentUnlockedLetterIndex
          : 0,
      completedLetters: normalizedLetters,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    const fallback = defaultAlphabetProgress();
    saveAlphabetProgress(fallback);
    return fallback;
  }
}

export function isLetterUnlocked(letter: string): boolean {
  const index = getAlphabetIndex(letter);
  if (index === -1) return false;
  const progress = getAlphabetProgress();
  return progress.currentUnlockedLetterIndex >= index;
}

export function markLetterCompleted(letter: string): AlphabetProgress {
  const progress = getAlphabetProgress();
  const normalized = normalizeLetter(letter);
  if (!progress.completedLetters.includes(normalized)) {
    progress.completedLetters = [...progress.completedLetters, normalized];
  }
  progress.updatedAt = new Date().toISOString();
  saveAlphabetProgress(progress);
  return progress;
}

export function unlockNextLetter(letter: string): AlphabetProgress {
  const progress = getAlphabetProgress();
  const index = getAlphabetIndex(letter);
  if (index === -1) return progress;
  const nextIndex = Math.min(25, index + 1);
  progress.currentUnlockedLetterIndex = Math.max(
    progress.currentUnlockedLetterIndex,
    nextIndex,
  );
  progress.updatedAt = new Date().toISOString();
  saveAlphabetProgress(progress);
  return progress;
}

export function saveCurrentResult(result: CurrentResult): void {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(CURRENT_RESULT_KEY, JSON.stringify(result));
  }
}

export function getCurrentResult(): CurrentResult | null {
  if (typeof window === "undefined") return null;

  const stored = sessionStorage.getItem(CURRENT_RESULT_KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as CurrentResult;
    } catch {
      return null;
    }
  }
  return null;
}

export function clearCurrentResult(): void {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(CURRENT_RESULT_KEY);
  }
}
