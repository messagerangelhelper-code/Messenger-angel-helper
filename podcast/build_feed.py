"""Builds podcast/feed.xml (the feed Apple Podcasts and Spotify read) from podcast/episodes.json.

To add an episode:
  1. Put the MP3 in podcast/episodes/ (e.g. 001-dont-deceive-yourself.mp3).
  2. Add an entry at the TOP of episodes.json: file, title, description, date (YYYY-MM-DD),
     and "ai_voice": true if an AI voice reads it.
  3. Run: python3 podcast/build_feed.py   (it fills in each file's size and length)
"""

import json
import os
import subprocess
from datetime import datetime, timezone
from email.utils import format_datetime
from xml.sax.saxutils import escape

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = "https://messengerangelhelper.com"
SHOW = {
    "title": "Truth in Love Podcast",
    "author": "Messager Angel Helper",
    "email": "messagerangelhelper@proton.me",
    "description": ("Real conversations about faith, healing, restoration and walking with Christ in everyday life. "
                    "Truth spoken in love from Messager Angel Helper. “For the love of Christ constraineth us.” 2 Corinthians 5:14"),
    "link": f"{SITE}/podcast.html",
    "image": f"{SITE}/podcast/cover.jpg",
}


def seconds(path: str) -> int:
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                             capture_output=True, text=True, check=True).stdout
        return int(float(out.strip()))
    except Exception:
        return 0


def main():
    episodes = json.load(open(os.path.join(HERE, "episodes.json")))
    items = []
    for n, ep in enumerate(episodes):
        path = os.path.join(HERE, "episodes", ep["file"])
        ep["bytes"] = os.path.getsize(path)
        ep["seconds"] = ep.get("seconds") or seconds(path)
        when = datetime.strptime(ep["date"], "%Y-%m-%d").replace(hour=12, tzinfo=timezone.utc)
        desc = ep["description"] + (" (This episode is read by an AI voice.)" if ep.get("ai_voice") else "")
        url = f"{SITE}/podcast/episodes/{ep['file']}"
        items.append(f"""    <item>
      <title>{escape(ep['title'])}</title>
      <description>{escape(desc)}</description>
      <itunes:summary>{escape(desc)}</itunes:summary>
      <enclosure url="{url}" length="{ep['bytes']}" type="audio/mpeg"/>
      <guid isPermaLink="false">{escape(ep['file'])}</guid>
      <pubDate>{format_datetime(when)}</pubDate>
      <itunes:duration>{ep['seconds']}</itunes:duration>
      <itunes:episode>{len(episodes) - n}</itunes:episode>
      <itunes:explicit>false</itunes:explicit>
    </item>""")
    feed = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>{escape(SHOW['title'])}</title>
    <link>{SHOW['link']}</link>
    <atom:link href="{SITE}/podcast/feed.xml" rel="self" type="application/rss+xml"/>
    <language>en-us</language>
    <description>{escape(SHOW['description'])}</description>
    <itunes:summary>{escape(SHOW['description'])}</itunes:summary>
    <itunes:author>{escape(SHOW['author'])}</itunes:author>
    <itunes:owner><itunes:name>{escape(SHOW['author'])}</itunes:name><itunes:email>{SHOW['email']}</itunes:email></itunes:owner>
    <itunes:image href="{SHOW['image']}"/>
    <image><url>{SHOW['image']}</url><title>{escape(SHOW['title'])}</title><link>{SHOW['link']}</link></image>
    <itunes:category text="Religion &amp; Spirituality"><itunes:category text="Christianity"/></itunes:category>
    <itunes:explicit>false</itunes:explicit>
    <itunes:type>episodic</itunes:type>
{chr(10).join(items)}
  </channel>
</rss>
"""
    open(os.path.join(HERE, "feed.xml"), "w").write(feed)
    json.dump(episodes, open(os.path.join(HERE, "episodes.json"), "w"), indent=2, ensure_ascii=False)
    print(f"feed.xml: {len(items)} episode(s)")


if __name__ == "__main__":
    main()
