from pathlib import Path
from shlex import quote
from subprocess import CalledProcessError, run

from app.core.config import settings
from app.models.schemas import ClipSettings, ExportResult, HighlightEvent, JobResult
from app.services.framing import EXPORT_SIZES, average_focus, face_overlay_position, face_overlay_size, ffmpeg_crop_expression


def build_export_command(job: JobResult, event: HighlightEvent, output_path: Path, settings_model: ClipSettings) -> list[str]:
    if not job.gameplay or not job.gameplay.path:
        raise ValueError("Gameplay media is required for export")

    focus = average_focus(job.focus, event.start, event.end)
    video_filter = ffmpeg_crop_expression(settings_model.aspect_ratio, focus)
    output_width, output_height = EXPORT_SIZES[settings_model.aspect_ratio]
    command = [
        "ffmpeg",
        "-y",
        "-ss",
        str(event.start),
        "-to",
        str(event.end),
        "-i",
        str(job.gameplay.path),
    ]

    filter_complex = ""
    map_args = ["-map", "[vout]"]
    input_index = 1
    if settings_model.face_cam_enabled and settings_model.face_position != "off" and job.webcam and job.webcam.path:
        face_width, face_height = face_overlay_size(settings_model)
        position = face_overlay_position(settings_model.face_position, output_width, output_height)
        command.extend(["-ss", str(event.start), "-to", str(event.end), "-i", str(job.webcam.path)])
        filter_complex = (
            f"[0:v]{video_filter},setsar=1[base];"
            f"[1:v]scale={face_width}:{face_height},format=rgba,"
            f"drawbox=x=0:y=0:w=iw:h=ih:color=white@0.24:t=4[face];"
            f"[base][face]overlay={position}[composited]"
        )
        current = "[composited]"
        input_index += 1
    else:
        filter_complex = f"[0:v]{video_filter},setsar=1[composited]"
        current = "[composited]"

    if settings_model.soundtrack_enabled and job.soundtrack and job.soundtrack.path:
        command.extend(["-i", str(job.soundtrack.path)])
        soundtrack_index = input_index
        filter_complex += (
            f";[0:a]volume=0.82[gameaudio];"
            f"[{soundtrack_index}:a]atrim=0:{event.recommended_duration},asetpts=PTS-STARTPTS,volume=0.18[music];"
            "[gameaudio][music]amix=inputs=2:duration=first:dropout_transition=2[aout]"
        )
        map_args.extend(["-map", "[aout]"])
    else:
        map_args.extend(["-map", "0:a?"])

    if settings_model.text_overlay:
        text = settings_model.text_overlay.replace(":", "\\:").replace("'", "\\'")
        filter_complex += (
            f";{current}drawtext=text='{text}':x=(w-text_w)/2:y=h-text_h-90:"
            "fontsize=54:fontcolor=white:borderw=4:bordercolor=black@0.72[vout]"
        )
    else:
        filter_complex += f";{current}null[vout]"

    command.extend(
        [
            "-filter_complex",
            filter_complex,
            *map_args,
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "20",
            "-c:a",
            "aac",
            "-shortest",
            str(output_path),
        ]
    )
    return command


def run_export(job: JobResult, event: HighlightEvent, settings_model: ClipSettings) -> ExportResult:
    output_dir = settings.storage_dir / "exports" / job.job_id
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"{event.id}-{settings_model.platform}.mp4"

    if not job.gameplay or not job.gameplay.path or not job.gameplay.path.exists():
        return ExportResult(job_id=job.job_id, event_id=event.id, status="ready", url="/demo-export.mp4", message="Demo export placeholder: upload gameplay to render real clips.")

    try:
        command = build_export_command(job, event, output_path, settings_model)
        run(command, check=True, capture_output=True)
        return ExportResult(job_id=job.job_id, event_id=event.id, status="ready", url=f"/media/exports/{job.job_id}/{output_path.name}", message="Export ready")
    except (CalledProcessError, FileNotFoundError, ValueError) as exc:
        command_text = " ".join(quote(part) for part in build_export_command(job, event, output_path, settings_model)) if job.gameplay and job.gameplay.path else ""
        return ExportResult(job_id=job.job_id, event_id=event.id, status="failed", message=f"Export failed: {exc}. Command: {command_text}")
