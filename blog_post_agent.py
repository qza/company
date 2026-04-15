#!/usr/bin/env python3
"""
Blog post agent for qza.github.io/blog
Usage: python post.py

You type a few bullet points about your week.
Claude shapes them into a readable post.
The post is saved as JSON and injected into blog.html.
"""

import os, sys, json, re
from datetime import datetime
from pathlib import Path
import anthropic

BLOG_DATA = Path(__file__).parent / "posts.json"
BLOG_HTML = Path(__file__).parent.parent / "github-pages" / "blog.html"
POSTS_DIR = Path(__file__).parent.parent / "github-pages" / "posts"

SYSTEM_PROMPT = """You are an editor helping Zoran Koković maintain a weekly log.
Zoran is a software engineer and civic tech builder in Belgrade — founder of radnaakcija.rs,
managing partner at Goobit, active in the Serbian NGO/grants space.

You receive rough bullet points about his week and write a short blog post.

Rules:
- First person, Zoran's voice — direct, thoughtful, no corporate speak
- 150–250 words max. Tight. No padding.
- One paragraph summary, then 2-3 short paragraphs
- End with one sentence that looks forward or asks a question
- Suggest a short title (5 words max) and one tag (e.g. "Civic tech", "Engineering", "Grants", "Reflection")
- Return ONLY valid JSON in this exact format, nothing else:
{
  "title": "...",
  "tag": "...",
  "body": "..."
}"""

def load_posts():
    if BLOG_DATA.exists():
        return json.loads(BLOG_DATA.read_text())
    return []

def save_posts(posts):
    BLOG_DATA.write_text(json.dumps(posts, indent=2, ensure_ascii=False))

def get_bullets():
    print("\n" + "─" * 50)
    print("  Weekly log — what happened this week?")
    print("  Enter bullet points (one per line).")
    print("  Empty line when done.")
    print("─" * 50 + "\n")
    lines = []
    while True:
        line = input("  · ").strip()
        if not line:
            break
        lines.append(line)
    if not lines:
        print("Nothing entered. Exiting.")
        sys.exit(0)
    return lines

def shape_with_claude(bullets):
    client = anthropic.Anthropic()
    bullet_text = "\n".join(f"- {b}" for b in bullets)
    print("\n  Shaping with Claude...\n")
    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=600,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": f"This week:\n{bullet_text}"}]
    )
    raw = message.content[0].text.strip()
    # Strip markdown fences if present
    raw = re.sub(r'^```json\s*', '', raw)
    raw = re.sub(r'\s*```$', '', raw)
    return json.loads(raw)

def inject_into_html(posts):
    """Regenerate the post list in blog.html"""
    if not BLOG_HTML.exists():
        print("  blog.html not found, skipping HTML injection")
        return

    html = BLOG_HTML.read_text()

    post_html = ""
    for p in reversed(posts):  # newest first
        body_preview = p['body'][:200].rsplit(' ', 1)[0] + '…'
        post_html += f"""
    <div class="post-item">
      <div class="post-meta">
        <span class="post-date">{p['date']}</span>
        <span class="post-tag">{p['tag']}</span>
      </div>
      <div class="post-title">{p['title']}</div>
      <div class="post-excerpt">{body_preview}</div>
      <span class="post-read-more">Read more →</span>
      <div class="post-full" style="display:none">{p['body']}</div>
    </div>"""

    # Replace the post-list content
    new_html = re.sub(
        r'(<div class="post-list" id="post-list">).*?(</div>\n\n<footer)',
        r'\1' + post_html + r'\n  </div>\n\n<footer',
        html,
        flags=re.DOTALL
    )
    BLOG_HTML.write_text(new_html)
    print(f"  blog.html updated with {len(posts)} post(s)")

def main():
    bullets = get_bullets()
    post_data = shape_with_claude(bullets)

    post = {
        "date": datetime.now().strftime("%d %b %Y"),
        "title": post_data["title"],
        "tag": post_data["tag"],
        "body": post_data["body"],
        "bullets": bullets
    }

    print("─" * 50)
    print(f"  Title: {post['title']}")
    print(f"  Tag:   {post['tag']}")
    print(f"\n  {post['body'][:300]}...")
    print("─" * 50)

    confirm = input("\n  Publish this? [y/N] ").strip().lower()
    if confirm != 'y':
        print("  Cancelled.")
        sys.exit(0)

    posts = load_posts()
    posts.append(post)
    save_posts(posts)
    inject_into_html(posts)

    print(f"\n  ✓ Post saved. {len(posts)} total post(s) in posts.json")
    print("  ✓ blog.html updated")
    print("\n  Next: git add -A && git commit -m 'log: " + post['title'].lower() + "' && git push")
    print()

if __name__ == "__main__":
    main()
