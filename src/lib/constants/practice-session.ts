/** How often the monitor loop samples a frame, in ms */
export const MONITOR_POLL_INTERVAL_MS = 200;

/** Canvas resolution used for pixel-diff motion detection */
export const MOTION_CANVAS_WIDTH = 160;
export const MOTION_CANVAS_HEIGHT = 120;

/** Fraction of pixels that must differ by more than MOTION_PIXEL_THRESHOLD to count as a "motion frame" */
export const MOTION_SCORE_THRESHOLD = 0.02; // 2% of pixels

/** Per-pixel brightness-channel delta that counts as "changed" */
export const MOTION_PIXEL_THRESHOLD = 25; // out of 255

/** Consecutive motion frames required to move from monitoring → buffering */
export const MOTION_CONFIRM_FRAMES = 3;

/** Frames held in the pre-roll circular buffer */
export const PREROLL_BUFFER_SIZE = 5;

/** Extra frames captured after last-motion before stopping */
export const POSTROLL_FRAME_COUNT = 3;

/** Milliseconds of continuous inactivity before triggering analysis */
export const INACTIVITY_TIMEOUT_MS = 3000;

/** Hard wall-clock limit per session — forces stop if no natural end condition fires */
export const SESSION_MAX_DURATION_MS = 15000;

/** Maximum frames kept in the assessment buffer (guards against runaway sessions) */
export const MAX_BUFFER_FRAMES = 60;

/** For the frame-subsampling step before sending to AI: keep every Nth frame */
export const ANALYSIS_FRAME_STEP = 2;

/** Maximum frames sent to AI after subsampling */
export const ANALYSIS_MAX_FRAMES = 5;
