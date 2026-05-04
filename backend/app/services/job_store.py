from pathlib import Path
from threading import Lock

from app.models.schemas import ClipSettings, JobResult, JobStatus, MediaAsset, ProcessingStep


class JobStore:
    def __init__(self) -> None:
        self._jobs: dict[str, JobResult] = {}
        self._lock = Lock()

    def create(
        self,
        job_id: str,
        gameplay_path: Path,
        webcam_path: Path | None,
        soundtrack_path: Path | None,
        face_cam_enabled: bool,
    ) -> JobResult:
        job = JobResult(
            job_id=job_id,
            status=JobStatus.queued,
            message="Queued for analysis",
            gameplay=MediaAsset(filename=gameplay_path.name, path=gameplay_path, url=f"/media/uploads/{job_id}/{gameplay_path.name}"),
            webcam=MediaAsset(filename=webcam_path.name, path=webcam_path, url=f"/media/uploads/{job_id}/{webcam_path.name}") if webcam_path else None,
            soundtrack=MediaAsset(filename=soundtrack_path.name, path=soundtrack_path, url=f"/media/uploads/{job_id}/{soundtrack_path.name}") if soundtrack_path else None,
            default_settings=ClipSettings(face_cam_enabled=face_cam_enabled),
            steps=[
                ProcessingStep(id="audio", label="Analyzing audio"),
                ProcessingStep(id="face", label="Detecting facial expressions"),
                ProcessingStep(id="motion", label="Detecting gameplay intensity"),
                ProcessingStep(id="events", label="Scoring event timeline"),
            ],
        )
        self.set(job)
        return job

    def set(self, job: JobResult) -> None:
        with self._lock:
            self._jobs[job.job_id] = job

    def get(self, job_id: str) -> JobResult | None:
        with self._lock:
            return self._jobs.get(job_id)


job_store = JobStore()
