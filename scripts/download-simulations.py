"""Download the 120 simulation videos and their scoring windows.

Usage: python3 scripts/download-simulations.py

The videos come from thithulaixe.vn and the windows from taplai.com, which uses
the same cut of each video. Do not take the windows from thithulaixe.vn: from
about number 11 on they do not match the danger in the video.

The videos are for private study on this machine: they stay out of git and must
not be published again. Files that are already complete are skipped, so an
interrupted run can simply be started again.
"""

import json
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src/data/simulations.json"
VIDEOS = ROOT / "public/simulations"
WINDOWS = "https://taplai.com/thi-thu-mo-phong-120-tinh-huong-giao-thong-online.html"
VIDEO = "https://s3.thithulaixe.vn/thithulaixe-media/simulation/videos/video_{}.webm"


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                body = response.read()
                if len(body) != int(response.headers.get("Content-Length") or len(body)):
                    raise OSError("incomplete download")
                return body
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2 * (attempt + 1))


def load_windows():
    page = fetch(WINDOWS).decode("utf-8")
    start = page.index("{", page.index("MOPHONG_DATA"))
    items, _ = json.JSONDecoder().raw_decode(page[start:])
    return {int(key): [item["time1"], item["time2"]] for key, item in items.items()}


def load_video(number):
    target = VIDEOS / f"{number}.webm"
    if target.exists():
        return

    body = fetch(VIDEO.format(number))
    if body[:4] != b"\x1aE\xdf\xa3":
        raise ValueError("not a WebM file")
    partial = target.with_suffix(".part")
    partial.write_bytes(body)
    partial.rename(target)


def main():
    simulations = json.loads(DATA.read_text())
    windows = load_windows()
    failed = []

    with ThreadPoolExecutor(4) as pool:
        jobs = [(item, pool.submit(load_video, item["id"])) for item in simulations]
        for item, job in jobs:
            try:
                job.result()
                item["window"] = windows[item["id"]]
                print(item["id"], item["window"], flush=True)
            except Exception as error:
                failed.append(item["id"])
                print(item["id"], "FAILED", error, flush=True)

    text = json.dumps(simulations, ensure_ascii=False, indent=1)
    text = re.sub(r"\[\s+([\d.]+),\s+([\d.]+)\s+\]", r"[\1, \2]", text)
    DATA.write_text(text + "\n")
    sys.exit(f"Failed: {failed}" if failed else 0)


main()
