from enum import Enum
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field


class AspectRatio(str, Enum):
    youtube = "16:9"
    square = "1:1"
    vertical = "9:16"


class FacePosition(str, Enum):
    off = "off"
    top = "top"
    bottom = "bottom"
    top_left = "top-left"
    top_right = "top-right"
    bottom_left = "bottom-left"
    bottom_right = "bottom-right"


class Platform(str, Enum):
    youtube = "youtube"
    reels = "reels"
    shorts = "shorts"
    square = "square"


class SignalPoint(BaseModel):
    time: float
    audio: float = 0
    motion: float = 0
    face: float = 0
    combined: float = 0


class FocusPoint(BaseModel):
    time: float
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)
    width: float = Field(default=0.35, ge=0, le=1)
    height: float = Field(default=0.35, ge=0, le=1)


class HighlightEvent(BaseModel):
    id: str
    start: float
    peak: float
    end: float
    confidence: float
    title: str
    triggers: list[str]
    recommended_duration: float


class ProcessingStep(BaseModel):
    id: str
    label: str
    status: Literal["queued", "processing", "complete", "failed"] = "queued"
    progress: int = Field(default=0, ge=0, le=100)


class ProcessingChunk(BaseModel):
    index: int
    start: float
    end: float
    status: Literal["queued", "processing", "complete", "failed"] = "queued"


class ClipSettings(BaseModel):
    aspect_ratio: AspectRatio = AspectRatio.vertical
    platform: Platform = Platform.reels
    face_cam_enabled: bool = True
    face_position: FacePosition = FacePosition.bottom_right
    text_overlay: str = ""
    soundtrack_enabled: bool = False


class JobStatus(str, Enum):
    queued = "queued"
    processing = "processing"
    completed = "completed"
    ready = "ready"
    failed = "failed"


class MediaAsset(BaseModel):
    filename: str
    url: str | None = None
    path: Path | None = Field(default=None, exclude=True)


class JobResult(BaseModel):
    job_id: str
    status: JobStatus
    message: str = ""
    gameplay: MediaAsset | None = None
    webcam: MediaAsset | None = None
    soundtrack: MediaAsset | None = None
    events: list[HighlightEvent] = []
    clips: list[HighlightEvent] = []
    signal: list[SignalPoint] = []
    focus: list[FocusPoint] = []
    progress: int = Field(default=0, ge=0, le=100)
    steps: list[ProcessingStep] = []
    chunks: list[ProcessingChunk] = []
    default_settings: ClipSettings = ClipSettings()


class ExportRequest(BaseModel):
    event_id: str
    settings: ClipSettings


class ExportResult(BaseModel):
    job_id: str
    event_id: str
    status: Literal["ready", "failed"]
    url: str | None = None
    message: str = ""
