# SignSay Backend Setup Guide

## Overview

This guide covers setting up the backend for SignSay, including:

- Supabase database configuration
- Roboflow AI integration
- Session-based learning system (no authentication)

---

## 1. Roboflow AI Setup (Already Configured)

Your Roboflow AI is already configured in `.env.local`:

```env
ROBOFLOW_API_KEY=YOUR_ROBOFLOW_API_KEY
ROBOFLOW_API_URL=https://serverless.roboflow.com
ROBOFLOW_WORKSPACE=signsay
ROBOFLOW_WORKFLOW_ID=detect-and-classify-3
```

### How it works:

1. User records their sign in `/learner/learn/lesson/practice`
2. Frames are captured every 500ms during recording
3. Frames are sent to the API route `/api/ai/analyze`
4. API calls Roboflow workflow to detect and classify the sign
5. Results are displayed on `/learner/learn/lesson/results`

### API Response Format:

```json
{
  "success": true,
  "sessionId": "unique-session-id",
  "timestamp": "2026-03-13T10:30:00.000Z",
  "predictions": [
    {
      "x": 919,
      "y": 473.5,
      "width": 492,
      "height": 549,
      "confidence": 0.769,
      "class": "m",
      "class_id": 12,
      "detection_id": "d48eacdd-7bfd-46be-8b7b-6f0891722ae5"
    }
  ],
  "topPrediction": {
    /* highest confidence prediction */
  },
  "expectedSign": "Hospital Check-up",
  "isMatch": true
}
```

---

## 2. Supabase Setup (Step-by-Step)

### Step 1: Create a Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" and sign up (use GitHub for fastest setup)

### Step 2: Create a New Project

1. Click "New Project"
2. Enter project details:
   - **Name**: SignSay
   - **Database Password**: (save this securely!)
   - **Region**: Choose closest to your users
3. Click "Create new project" and wait ~2 minutes

### Step 3: Get Your API Keys

1. Go to **Settings** (gear icon) → **API**
2. Copy these values to your `.env.local`:

```env
# Your Supabase project URL
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co

# Your anon/public key (safe for browser)
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_NEXT_PUBLIC_SUPABASE_ANON_KEY

# Your service role key (server-side only - KEEP SECRET!)
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
```

### Step 4: Create Database Tables

Go to **SQL Editor** in Supabase and run these queries:

```sql
-- =====================================================
-- SIGNSAY DATABASE SCHEMA
-- No authentication - session-based learning
-- =====================================================

-- Learning Sessions Table
-- Tracks each user/device session
CREATE TABLE learning_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_fingerprint TEXT, -- Optional: to identify returning users
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    current_lesson_id TEXT,
    total_practice_time_seconds INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}'
);

-- Practice Recordings Table
-- Stores each practice attempt
CREATE TABLE practice_recordings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES learning_sessions(id),
    lesson_id TEXT NOT NULL,
    expected_sign TEXT NOT NULL,
    detected_sign TEXT,
    confidence DECIMAL(5,4), -- 0.0000 to 1.0000
    is_match BOOLEAN DEFAULT FALSE,
    frames_analyzed INTEGER DEFAULT 0,
    video_duration_seconds DECIMAL(6,2),
    ai_predictions JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_recordings_session ON practice_recordings(session_id);
CREATE INDEX idx_recordings_lesson ON practice_recordings(lesson_id);
CREATE INDEX idx_sessions_active ON learning_sessions(last_active_at DESC);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) - Allow public access
-- Since we don't have auth, enable public access
-- =====================================================

ALTER TABLE learning_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_recordings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read/write (no auth required)
CREATE POLICY "Allow public access to sessions"
ON learning_sessions FOR ALL
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow public access to recordings"
ON practice_recordings FOR ALL
USING (true)
WITH CHECK (true);

-- =====================================================
-- VIEWS FOR ANALYTICS (Optional)
-- =====================================================

-- View for lesson performance
CREATE VIEW lesson_performance AS
SELECT
    lesson_id,
    expected_sign,
    COUNT(*) as total_attempts,
    COUNT(*) FILTER (WHERE is_match = true) as successful_attempts,
    AVG(confidence) as avg_confidence,
    ROUND(
        COUNT(*) FILTER (WHERE is_match = true)::DECIMAL /
        NULLIF(COUNT(*), 0) * 100,
        2
    ) as success_rate
FROM practice_recordings
GROUP BY lesson_id, expected_sign;

-- View for daily activity
CREATE VIEW daily_activity AS
SELECT
    DATE(created_at) as date,
    COUNT(DISTINCT session_id) as unique_sessions,
    COUNT(*) as total_attempts,
    AVG(confidence) as avg_confidence
FROM practice_recordings
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

### Step 5: Install Supabase Client (Optional - for future features)

If you want to use Supabase in the app:

```bash
npm install @supabase/supabase-js
```

Create a Supabase client file:

```typescript
// src/lib/supabase.ts
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

---

## 3. Current Learning Flow Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     LEARNING FLOW                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. /learner/learn                                               │
│     └── Learning Roadmap (select module/lesson)                  │
│                    │                                             │
│                    ▼                                             │
│  2. /learner/learn/lesson                                        │
│     └── Watch Video Tutorial                                     │
│     └── "Try it yourself" button                                 │
│                    │                                             │
│                    ▼                                             │
│  3. /learner/learn/lesson/practice                               │
│     └── Camera opens                                             │
│     └── 3-2-1 countdown                                          │
│     └── Recording starts (max 10s)                               │
│     └── Frames captured every 500ms                              │
│     └── User stops recording                                     │
│     └── AI analyzes frames via /api/ai/analyze                   │
│                    │                                             │
│                    ▼                                             │
│  4. /learner/learn/lesson/results                                │
│     └── Video replay                                             │
│     └── Detected sign badge (top)                                │
│     └── Confidence percentage (floating)                         │
│     └── Expected vs Detected comparison                          │
│     └── "Try Again" or "Back to Lesson" buttons                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Session Management

The app uses browser localStorage for session management (no login required):

- **Session ID**: Auto-generated unique ID per device/browser
- **Recordings**: Stored temporarily in sessionStorage
- **Current Result**: Passed between practice → results page via sessionStorage

Files:

- `src/lib/session.ts` - Session utilities
- `src/lib/hooks/useCamera.ts` - Camera access hook
- `src/lib/hooks/useAIAnalysis.ts` - AI analysis hook

---

## 5. Key Files Reference

| File                                             | Purpose                          |
| ------------------------------------------------ | -------------------------------- |
| `.env.local`                                     | Environment variables (API keys) |
| `src/app/api/ai/analyze/route.ts`                | AI inference API endpoint        |
| `src/lib/session.ts`                             | Session storage utilities        |
| `src/lib/hooks/useCamera.ts`                     | Camera access and recording      |
| `src/lib/hooks/useAIAnalysis.ts`                 | AI analysis hook                 |
| `src/app/learner/learn/lesson/page.tsx`          | Video tutorial page              |
| `src/app/learner/learn/lesson/practice/page.tsx` | Recording page                   |
| `src/app/learner/learn/lesson/results/page.tsx`  | Results page                     |

---

## 6. Testing the Flow

1. Start the dev server:

   ```bash
   npm run dev
   ```

2. Navigate to: `http://localhost:3000/learner/learn`

3. Click on a module → Watch tutorial → Click "Try it yourself"

4. Allow camera access when prompted

5. Tap the record button → perform the sign → stop recording

6. Wait for AI analysis → view results

---

## 7. Troubleshooting

### Camera not working?

- Ensure HTTPS or localhost (required for camera access)
- Check browser permissions for camera
- Try a different browser

### AI not returning results?

- Check `.env.local` has correct Roboflow API key
- Check browser console for API errors
- Verify Roboflow workflow is active

### Supabase connection issues?

- Verify URL and API keys in `.env.local`
- Check if RLS policies are set correctly
- Ensure tables are created

---

## 8. Future Enhancements (Optional)

- [ ] Store recordings in Supabase for analytics
- [ ] Add progress tracking across sessions
- [ ] Implement leaderboard based on practice stats
- [ ] Add real video storage using Supabase Storage
- [ ] Add WebSocket for real-time AI feedback during recording
