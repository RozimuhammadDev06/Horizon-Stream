import re
from urllib.parse import parse_qs, urlparse


def youtube_thumbnail(video_url):
    """YouTube URL uchun muqova manzili; boshqa URL uchun bo'sh satr."""
    try:
        url = urlparse(video_url or "")
        if url.scheme not in ("http", "https"):
            return ""
        parts = url.path.strip("/").split("/")
        if url.hostname == "youtu.be":
            video_id = parts[0]
        elif url.hostname in (
            "youtube.com", "www.youtube.com", "m.youtube.com",
            "youtube-nocookie.com", "www.youtube-nocookie.com",
        ):
            if url.path == "/watch":
                video_id = parse_qs(url.query).get("v", [""])[0]
            elif len(parts) == 2 and parts[0] in ("embed", "shorts", "live"):
                video_id = parts[1]
            else:
                return ""
        else:
            return ""
        if re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
            return f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg"
    except ValueError:
        pass
    return ""
