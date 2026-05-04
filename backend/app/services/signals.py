from __future__ import annotations

from pathlib import Path

import numpy as np

from app.core.config import settings
from app.models.schemas import FocusPoint, SignalPoint


def normalize(values: list[float]) -> list[float]:
    if not values:
        return []
    array = np.asarray(values, dtype=np.float32)
    low = float(np.percentile(array, 5))
    high = float(np.percentile(array, 95))
    if high - low < 1e-6:
        return [0 for _ in values]
    clipped = np.clip((array - low) / (high - low), 0, 1)
    return clipped.tolist()


def analyze_audio(video_path: Path | None) -> list[SignalPoint]:
    if not video_path:
        return []
    try:
        import librosa

        y, sr = librosa.load(str(video_path), sr=settings.sample_rate, mono=True)
        hop_length = max(256, int(settings.analysis_stride_seconds * sr))
        rms = librosa.feature.rms(y=y, frame_length=hop_length * 2, hop_length=hop_length)[0]
        values = normalize(rms.tolist())
        return [SignalPoint(time=i * settings.analysis_stride_seconds, audio=value) for i, value in enumerate(values)]
    except Exception:
        return []


def analyze_motion(video_path: Path | None) -> tuple[list[SignalPoint], list[FocusPoint]]:
    if not video_path:
        return [], []
    try:
        import cv2

        cap = cv2.VideoCapture(str(video_path))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        frame_step = max(1, int(fps * settings.analysis_stride_seconds))
        prev_gray = None
        raw_motion: list[float] = []
        focus: list[FocusPoint] = []
        frame_idx = 0
        sample_idx = 0

        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if frame_idx % frame_step != 0:
                frame_idx += 1
                continue

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            time = frame_idx / fps
            if prev_gray is None:
                raw_motion.append(0)
                focus.append(FocusPoint(time=time, x=0.5, y=0.5))
            else:
                diff = cv2.absdiff(gray, prev_gray)
                _, thresh = cv2.threshold(diff, 28, 255, cv2.THRESH_BINARY)
                motion_score = float(np.mean(thresh) / 255)
                raw_motion.append(motion_score)

                moments = cv2.moments(thresh)
                if moments["m00"] > 1:
                    height, width = thresh.shape
                    x = float(moments["m10"] / moments["m00"] / width)
                    y = float(moments["m01"] / moments["m00"] / height)
                    focus.append(FocusPoint(time=time, x=x, y=y))
                else:
                    focus.append(FocusPoint(time=time, x=0.5, y=0.5))

            prev_gray = gray
            frame_idx += 1
            sample_idx += 1

        cap.release()
        values = normalize(raw_motion)
        return [SignalPoint(time=i * settings.analysis_stride_seconds, motion=value) for i, value in enumerate(values)], focus
    except Exception:
        return [], []


def analyze_face(webcam_path: Path | None) -> tuple[list[SignalPoint], list[FocusPoint]]:
    if not webcam_path:
        return [], []
    try:
        import cv2
        import mediapipe as mp

        cap = cv2.VideoCapture(str(webcam_path))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        frame_step = max(1, int(fps * settings.analysis_stride_seconds))
        detector = mp.solutions.face_detection.FaceDetection(model_selection=0, min_detection_confidence=0.45)
        signals: list[SignalPoint] = []
        focus: list[FocusPoint] = []
        frame_idx = 0

        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if frame_idx % frame_step != 0:
                frame_idx += 1
                continue
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            result = detector.process(rgb)
            time = frame_idx / fps
            if result.detections:
                box = result.detections[0].location_data.relative_bounding_box
                confidence = float(result.detections[0].score[0])
                focus.append(FocusPoint(time=time, x=box.xmin + box.width / 2, y=box.ymin + box.height / 2, width=box.width, height=box.height))
                signals.append(SignalPoint(time=time, face=confidence))
            else:
                focus.append(FocusPoint(time=time, x=0.5, y=0.5))
                signals.append(SignalPoint(time=time, face=0))
            frame_idx += 1

        detector.close()
        cap.release()
        return signals, focus
    except Exception:
        return [], []


def merge_signals(audio: list[SignalPoint], motion: list[SignalPoint], face: list[SignalPoint]) -> list[SignalPoint]:
    length = max(len(audio), len(motion), len(face), 1)
    merged: list[SignalPoint] = []
    for index in range(length):
        audio_value = audio[index].audio if index < len(audio) else 0
        motion_value = motion[index].motion if index < len(motion) else 0
        face_value = face[index].face if index < len(face) else 0
        combined = min(1, audio_value * 0.42 + motion_value * 0.43 + face_value * 0.15)
        merged.append(
            SignalPoint(
                time=index * settings.analysis_stride_seconds,
                audio=audio_value,
                motion=motion_value,
                face=face_value,
                combined=combined,
            )
        )
    return merged

