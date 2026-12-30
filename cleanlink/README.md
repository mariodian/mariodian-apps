# CleanLink website

Product site for [CleanLink](https://github.com/mariodian/cleanlink) (*Copy & Clean URL*), an Apple Shortcut that strips tracking parameters from links on iPhone, iPad, and Mac.

**URL:** [https://apps.mariodian.com/cleanlink/](https://apps.mariodian.com/cleanlink/)

## Pages

| File | Description |
|------|-------------|
| `index.html` | Landing page |
| `privacy.html` | Privacy Policy |
| `terms.html` | Terms of Service |

## Stack

Static HTML, CSS, and a small JS file. No build step. Relative paths work at `/cleanlink/` or at the domain root.

## Local preview

```bash
cd cleanlink
python3 -m http.server 4175
# open http://127.0.0.1:4175/
```

## Brand assets

Icons and demo video come from the product repo. Refresh when media changes:

```bash
CLEANLINK_SRC=../../Dev/cleanlink  # adjust path
sips -z 256 256 "$CLEANLINK_SRC/media/icons/cleanlink.icon/Assets/icon_1024.png" --out assets/icon-256.png
ffmpeg -y -i "$CLEANLINK_SRC/media/video/cleanlink-demo.mp4" -vf "scale=720:-2" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart -an assets/cleanlink-demo.mp4
ffmpeg -y -ss 2 -i assets/cleanlink-demo.mp4 -vframes 1 -q:v 3 assets/demo-poster.jpg
```

## Contact

Privacy and terms: [GitHub Issues](https://github.com/mariodian/cleanlink/issues) · [@mariodian](https://x.com/mariodian)
