import json
import os
import time
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

USERNAME = os.environ["RA_USERNAME"]
API_KEY = os.environ["RA_API_KEY"]
BASE = "https://retroachievements.org/API/API_GetUserCompletionProgress.php"

def get_page(offset):
    params = urlencode({"u": USERNAME, "y": API_KEY, "c": 500, "o": offset})
    request = Request(f"{BASE}?{params}", headers={"User-Agent": "MasteryGallery/1.0"})
    with urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))

def value(item, lower, upper):
    return item.get(lower, item.get(upper))

def main():
    all_results = []
    offset = 0
    while True:
        payload = get_page(offset)
        results = payload.get("results", payload.get("Results", []))
        total = payload.get("total", payload.get("Total", len(results)))
        all_results.extend(results)
        offset += len(results)
        if not results or offset >= total:
            break
        time.sleep(1)

    mastered = []
    seen = set()
    for item in all_results:
        award = str(value(item, "highestAwardKind", "HighestAwardKind") or "").lower()
        # Keep fully mastered games only; beaten/completed games are excluded.
        if award not in {"mastered", "mastered-hardcore"}:
            continue
        game_id = value(item, "gameId", "GameID")
        if game_id in seen:
            continue
        seen.add(game_id)
        icon = value(item, "imageIcon", "ImageIcon") or ""
        if icon.startswith("/"):
            icon = "https://retroachievements.org" + icon
        mastered.append({
            "gameId": game_id,
            "title": value(item, "title", "Title") or "Unknown game",
            "consoleName": value(item, "consoleName", "ConsoleName") or "",
            "image": icon
        })

    mastered.sort(key=lambda game: game["title"].casefold())
    output = Path("data/mastered-games.json")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({
        "username": USERNAME,
        "updatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "games": mastered
    }, indent=2), encoding="utf-8")
    print(f"Saved {len(mastered)} mastered games for {USERNAME}.")

if __name__ == "__main__":
    main()
