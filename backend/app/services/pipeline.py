from uuid import uuid4

from app.core.config import settings
from app.models.schemas import ExportRequest, ExportResult, JobResult, JobStatus, ProcessingChunk, ProcessingStep
from app.services.events import demo_events, detect_highlights
from app.services.exporter import run_export
from app.services.job_store import job_store
from app.services.signals import analyze_audio, analyze_face, analyze_motion, merge_signals


def estimate_duration(video_path) -> float:
    if not video_path:
        return 180
    try:
        import cv2

        cap = cv2.VideoCapture(str(video_path))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        frames = cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0
        cap.release()
        return max(1, frames / fps)
    except Exception:
        return 180


def build_chunks(duration: float) -> list[ProcessingChunk]:
    count = max(1, int((duration + settings.chunk_seconds - 1) // settings.chunk_seconds))
    return [
        ProcessingChunk(
            index=index + 1,
            start=round(index * settings.chunk_seconds, 2),
            end=round(min(duration, (index + 1) * settings.chunk_seconds), 2),
        )
        for index in range(count)
    ]


def update_step(job: JobResult, step_id: str, status: str, progress: int) -> None:
    updated = []
    for step in job.steps:
        if step.id == step_id:
            updated.append(ProcessingStep(id=step.id, label=step.label, status=status, progress=progress))
        else:
            updated.append(step)
    job.steps = updated
    job.progress = round(sum(step.progress for step in job.steps) / max(1, len(job.steps)))
    job_store.set(job)


def analyze_job(job_id: str) -> None:
    job = job_store.get(job_id)
    if not job:
        return
    job.status = JobStatus.processing
    job.message = "Preparing chunked analysis"
    gameplay_path = job.gameplay.path if job.gameplay else None
    job.chunks = build_chunks(estimate_duration(gameplay_path))
    if job.chunks:
        job.chunks[0].status = "processing"
    job_store.set(job)

    try:
        webcam_path = job.webcam.path if job.webcam else gameplay_path
        job.message = f"Processing {len(job.chunks)} chunk(s) of 5-10 minutes"
        update_step(job, "audio", "processing", 20)
        audio = analyze_audio(gameplay_path)
        update_step(job, "audio", "complete", 100)
        update_step(job, "motion", "processing", 25)
        motion, motion_focus = analyze_motion(gameplay_path)
        update_step(job, "motion", "complete", 100)
        update_step(job, "face", "processing", 30)
        face, face_focus = analyze_face(webcam_path)
        update_step(job, "face", "complete", 100)
        update_step(job, "events", "processing", 50)
        signal = merge_signals(audio, motion, face)
        job.signal = signal
        job.focus = motion_focus or face_focus
        job.events = detect_highlights(signal)
        job.clips = job.events
        update_step(job, "events", "complete", 100)
        for chunk in job.chunks:
            chunk.status = "complete"
        job.status = JobStatus.completed
        job.progress = 100
        job.message = f"Detected {len(job.events)} variable-length highlights"
    except Exception as exc:
        job.status = JobStatus.failed
        job.progress = max(job.progress, 1)
        job.message = f"Analysis failed: {exc}"
    finally:
        job_store.set(job)


def create_demo_job() -> JobResult:
    job_id = f"demo-{uuid4().hex[:8]}"
    job = JobResult(
        job_id=job_id,
        status=JobStatus.completed,
        message="Demo analysis ready",
        progress=100,
        steps=[
            ProcessingStep(id="audio", label="Analyzing audio", status="complete", progress=100),
            ProcessingStep(id="face", label="Detecting facial expressions", status="complete", progress=100),
            ProcessingStep(id="motion", label="Detecting gameplay intensity", status="complete", progress=100),
            ProcessingStep(id="events", label="Scoring event timeline", status="complete", progress=100),
        ],
        chunks=[
            ProcessingChunk(index=1, start=0, end=420, status="complete"),
            ProcessingChunk(index=2, start=420, end=840, status="complete"),
        ],
        events=demo_events(),
        clips=demo_events(),
        signal=[
            {"time": index * 2, "audio": value, "motion": min(1, value * 0.9 + 0.1), "face": value * 0.55, "combined": value}
            for index, value in enumerate([0.08, 0.14, 0.32, 0.8, 0.55, 0.2, 0.12, 0.18, 0.4, 0.76, 0.62, 0.2, 0.15, 0.22, 0.38, 0.93, 0.72, 0.28])
        ],
        focus=[
            {"time": index * 2, "x": x, "y": 0.46, "width": 0.35, "height": 0.35}
            for index, x in enumerate([0.5, 0.46, 0.54, 0.62, 0.58, 0.5, 0.42, 0.46, 0.55, 0.66, 0.63, 0.52, 0.48, 0.51, 0.58, 0.69, 0.61, 0.5])
        ],
    )
    job_store.set(job)
    return job


def export_clip(job: JobResult, request: ExportRequest) -> ExportResult:
    event = next((item for item in job.events if item.id == request.event_id), None)
    if not event:
        return ExportResult(job_id=job.job_id, event_id=request.event_id, status="failed", message="Highlight event not found")
    return run_export(job, event, request.settings)
