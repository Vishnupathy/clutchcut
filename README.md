# ClutchCut Studio

ClutchCut Studio is a full-stack prototype for event-driven gameplay highlight detection and adaptive social-video framing. It uploads or records a single gameplay video, analyzes audio intensity, motion, and face signals from that media, then presents a simplified After Effects-inspired timeline for editing platform-ready clips.

## Stack

- Frontend: React, TailwindCSS, Framer Motion
- Backend: FastAPI
- Processing: Librosa, MediaPipe, OpenCV, FFmpeg

## Project Structure

```text
backend/
  app/
    api/              FastAPI routes
    core/             settings and storage paths
    models/           Pydantic schemas
    services/         detection, framing, export, and job orchestration
frontend/
  src/
    api/              backend client
    components/       preview, timeline, inspector, project bar
    pages/            ingest, processing, clip explorer, editor
    store/            Zustand editor/workflow state
```

## Setup

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

FFmpeg must be available on your system path for final video rendering:

```bash
ffmpeg -version
```

The backend can still analyze and return demo clips if optional AI packages are unavailable, but install the full requirements for real media processing.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

## Demo Flow

1. Home / Ingest: record screen + audio or import one long gameplay video.
2. Processing: watch chunk progress and AI steps for audio, facial expression, gameplay intensity, and event scoring.
3. Clip Explorer: review 10-15 variable-length AI clips with labels, timestamps, previews, and right-click `Edit Clip`.
4. Editor: selected clips appear as editable timeline blocks with video and audio tracks.
5. Controls: switch aspect ratio, face-cam placement, text overlay, voice volume, and soundtrack volume.
6. Export: render the selected clip with adaptive framing and overlays.

## Processing Design

The backend creates variable-length clips by detecting event envelopes instead of slicing fixed durations. Long videos are planned into 5-10 minute chunks, then audio spikes, motion bursts, and face signals are normalized into a combined excitement curve. The event detector searches for start-to-peak-to-end windows, merges nearby events, and pads each clip based on confidence and signal shape.

Adaptive framing computes motion focus from gameplay frames and face position from webcam frames. Export profiles then decide how to crop and composite:

- 16:9: keep original gameplay layout.
- 1:1: center on gameplay focus with optional face overlay.
- 9:16: prioritize gameplay focus and optionally reserve/overlay face cam near the bottom.

## API

- `GET /api/health`
- `POST /api/jobs` upload a single gameplay video
- `POST /api/jobs/demo` create a demo job without media
- `GET /api/jobs/{job_id}` returns status, progress, steps, chunks, clips, signal, and focus metadata
- `POST /api/jobs/{job_id}/export`
- `GET /media/{path}` serve generated assets
