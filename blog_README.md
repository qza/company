# Blog agent

Weekly log publisher for qza.github.io

## Setup

```bash
pip install -r requirements.txt
export ANTHROPIC_API_KEY=your_key_here
```

## Publish a post

```bash
python post.py
```

You'll be prompted to enter bullet points about your week.
Claude shapes them into a post, you confirm, it updates blog.html.
Then push to GitHub:

```bash
git add -A && git commit -m "log: week notes" && git push
```

## File structure

```
blog-agent/
  post.py          ← run this
  posts.json       ← all posts stored here (auto-created)
  requirements.txt

github-pages/
  index.html       ← CV (deploy to qza/resume)
  blog.html        ← blog (updated by agent)
  CNAME            ← add uwp.rs if pointing domain here
```

## GitHub Pages setup

1. Push github-pages/ contents to qza/resume repo (root)
2. Settings → Pages → Source: main branch, / (root)
3. Site live at qza.github.io/resume or qza.github.io if repo named correctly

## Cloudflare DNS for uwp.rs → UWP site

Point uwp.rs to a separate repo (qza/uwp-site or similar):
```
A    @    185.199.108.153
A    @    185.199.109.153
A    @    185.199.110.153
A    @    185.199.111.153
CNAME  www  qza.github.io
```
Add CNAME file containing: uwp.rs
