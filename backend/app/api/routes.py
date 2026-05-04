from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, BackgroundTasks, File, Form, HTTPException, UploadFile

from app.core.config import settings
from app.models.schemas import ExportRequest, ExportResult, JobResult
from app.services.job_store import job_store
from app.services.pipeline import analyze_job, create_demo_job, export_clip

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "clutchcut-studio"}


async def save_upload(upload: UploadFile, job_dir: Path, prefix: str) -> Path:
    suffix = Path(upload.filename or "").suffix or ".webm"
    destination = job_dir / f"{prefix}{suffix}"
    data = await upload.read()
    destination.write_bytes(data)
    return destination


@router.post("/jobs", response_model=JobResult)
async def create_job(
    background_tasks: BackgroundTasks,
    gameplay: UploadFile = File(...),
    face_cam_enabled: bool = Form(True),
) -> JobResult:
    job_id = uuid4().hex
    job_dir = settings.storage_dir / "uploads" / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    gameplay_path = await save_upload(gameplay, job_dir, "gameplay")

    job = job_store.create(job_id, gameplay_path, None, None, face_cam_enabled)
    background_tasks.add_task(analyze_job, job_id)
    return job


@router.post("/jobs/demo", response_model=JobResult)
def demo_job() -> JobResult:
    return create_demo_job()


@router.get("/jobs/{job_id}", response_model=JobResult)
def get_job(job_id: str) -> JobResult:
    job = job_store.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("/jobs/{job_id}/export", response_model=ExportResult)
def export_job_clip(job_id: str, request: ExportRequest) -> ExportResult:
    job = job_store.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return export_clip(job, request)
