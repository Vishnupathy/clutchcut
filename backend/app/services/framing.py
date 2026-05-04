from app.models.schemas import AspectRatio, ClipSettings, FacePosition, FocusPoint


EXPORT_SIZES = {
    AspectRatio.youtube: (1920, 1080),
    AspectRatio.square: (1080, 1080),
    AspectRatio.vertical: (1080, 1920),
}


def average_focus(focus: list[FocusPoint], start: float, end: float) -> FocusPoint:
    window = [point for point in focus if start <= point.time <= end]
    if not window:
        return FocusPoint(time=start, x=0.5, y=0.5)
    return FocusPoint(
        time=start,
        x=sum(point.x for point in window) / len(window),
        y=sum(point.y for point in window) / len(window),
        width=sum(point.width for point in window) / len(window),
        height=sum(point.height for point in window) / len(window),
    )


def ffmpeg_crop_expression(aspect_ratio: AspectRatio, focus: FocusPoint) -> str:
    if aspect_ratio == AspectRatio.youtube:
        return "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2"
    if aspect_ratio == AspectRatio.square:
        x_expr = f"(iw-min(iw\\,ih))*{focus.x:.3f}"
        return f"crop=min(iw\\,ih):min(iw\\,ih):{x_expr}:(ih-min(iw\\,ih))/2,scale=1080:1080"
    x_expr = f"(iw-ih*9/16)*{focus.x:.3f}"
    return f"crop=ih*9/16:ih:{x_expr}:0,scale=1080:1920"


def face_overlay_position(position: FacePosition, width: int, height: int) -> str:
    margin = 36
    positions = {
        FacePosition.top: f"(main_w-overlay_w)/2:{margin}",
        FacePosition.bottom: f"(main_w-overlay_w)/2:main_h-overlay_h-{margin}",
        FacePosition.top_left: f"{margin}:{margin}",
        FacePosition.top_right: f"main_w-overlay_w-{margin}:{margin}",
        FacePosition.bottom_left: f"{margin}:main_h-overlay_h-{margin}",
        FacePosition.bottom_right: f"main_w-overlay_w-{margin}:main_h-overlay_h-{margin}",
    }
    return positions.get(position, f"main_w-overlay_w-{margin}:main_h-overlay_h-{margin}")


def face_overlay_size(settings: ClipSettings) -> tuple[int, int]:
    if settings.aspect_ratio == AspectRatio.vertical:
        return 432, 324
    if settings.aspect_ratio == AspectRatio.square:
        return 324, 243
    return 320, 180

