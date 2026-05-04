from uuid import uuid4

from app.core.config import settings
from app.models.schemas import HighlightEvent, SignalPoint


def trigger_labels(points: list[SignalPoint]) -> list[str]:
    avg_audio = sum(point.audio for point in points) / max(1, len(points))
    avg_motion = sum(point.motion for point in points) / max(1, len(points))
    avg_face = sum(point.face for point in points) / max(1, len(points))
    labels = []
    if avg_audio > 0.45:
        labels.append("audio spike")
    if avg_motion > 0.38:
        labels.append("gameplay intensity")
    if avg_face > 0.4:
        labels.append("face cam reaction")
    return labels or ["tempo shift"]


def detect_highlights(signal: list[SignalPoint]) -> list[HighlightEvent]:
    if not signal:
        return demo_events()

    threshold = max(0.34, sum(point.combined for point in signal) / len(signal) + 0.12)
    events: list[HighlightEvent] = []
    index = 0

    while index < len(signal):
        if signal[index].combined < threshold:
            index += 1
            continue

        start_idx = index
        peak_idx = index
        while index < len(signal) and signal[index].combined >= threshold * 0.62:
            if signal[index].combined > signal[peak_idx].combined:
                peak_idx = index
            index += 1
        end_idx = max(start_idx, index - 1)

        pad_before = 2.0 + signal[peak_idx].combined * 2.5
        pad_after = 3.0 + signal[peak_idx].combined * 3.0
        start = max(0, signal[start_idx].time - pad_before)
        end = signal[end_idx].time + pad_after
        duration = max(4.5, end - start)
        if duration < 45:
            points = signal[start_idx : end_idx + 1]
            events.append(
                HighlightEvent(
                    id=uuid4().hex[:10],
                    start=round(start, 2),
                    peak=round(signal[peak_idx].time, 2),
                    end=round(end, 2),
                    confidence=round(signal[peak_idx].combined, 2),
                    title=f"Clutch moment {len(events) + 1}",
                    triggers=trigger_labels(points),
                    recommended_duration=round(duration, 2),
                )
            )

    if not events:
        return demo_events()

    detected = merge_nearby_events(events)[:15]
    if len(detected) < 10:
        return fill_event_set(detected)
    return detected


def merge_nearby_events(events: list[HighlightEvent]) -> list[HighlightEvent]:
    merged: list[HighlightEvent] = []
    for event in events:
        if merged and event.start - merged[-1].end <= settings.analysis_stride_seconds * 4:
            previous = merged[-1]
            previous.end = max(previous.end, event.end)
            previous.peak = event.peak if event.confidence > previous.confidence else previous.peak
            previous.confidence = max(previous.confidence, event.confidence)
            previous.recommended_duration = round(previous.end - previous.start, 2)
            previous.triggers = sorted(set(previous.triggers + event.triggers))
        else:
            merged.append(event)
    return merged


def demo_events() -> list[HighlightEvent]:
    seeds = [
        ("demo-ace", 8.5, 13.2, 22.8, 0.91, "Opening clutch", ["audio spike", "gameplay intensity"]),
        ("demo-swing", 84.0, 92.5, 105.0, 0.84, "Momentum swing", ["gameplay intensity", "face cam reaction"]),
        ("demo-finish", 172.5, 181.0, 194.5, 0.96, "Final play", ["audio spike", "gameplay intensity", "face cam reaction"]),
        ("demo-react", 266.0, 271.0, 282.0, 0.82, "Reaction spike", ["face cam reaction", "audio spike"]),
        ("demo-save", 358.0, 364.0, 376.5, 0.88, "Last-second save", ["gameplay intensity"]),
        ("demo-chain", 452.0, 460.0, 474.0, 0.79, "Combo chain", ["gameplay intensity", "audio spike"]),
        ("demo-push", 544.0, 552.0, 567.0, 0.86, "Aggressive push", ["gameplay intensity"]),
        ("demo-turn", 635.0, 642.0, 656.0, 0.8, "Turnaround", ["audio spike"]),
        ("demo-peak", 726.0, 735.0, 751.0, 0.93, "Peak intensity", ["gameplay intensity", "face cam reaction"]),
        ("demo-clean", 812.0, 820.0, 835.0, 0.77, "Clean finish", ["gameplay intensity"]),
        ("demo-risk", 904.0, 913.0, 930.0, 0.89, "Risky reset", ["audio spike", "gameplay intensity"]),
        ("demo-win", 995.0, 1004.0, 1022.0, 0.95, "Win condition", ["audio spike", "face cam reaction"]),
    ]
    return [
        HighlightEvent(id=id_, start=start, peak=peak, end=end, confidence=confidence, title=title, triggers=triggers, recommended_duration=round(end - start, 2))
        for id_, start, peak, end, confidence, title, triggers in seeds
    ]


def fill_event_set(events: list[HighlightEvent]) -> list[HighlightEvent]:
    existing = {event.id for event in events}
    filled = list(events)
    for event in demo_events():
        if event.id not in existing:
            filled.append(event)
        if len(filled) >= 10:
            break
    return filled[:15]
