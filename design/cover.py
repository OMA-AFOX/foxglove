# Takes the cover, which is the Experiments page's picture of the game. Serve the folder above on port 4190 first.
#   python3 design/cover.py path/to/foxglove.jpg
import io, sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_context(viewport=dict(width=1200, height=800), device_scale_factor=2).new_page()
    g.goto('http://localhost:4190/foxglove/design/cover-3d.html'); g.wait_for_function('!!window.done'); g.wait_for_timeout(300)
    Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((1200, 800), Image.LANCZOS).save(sys.argv[1], quality=91, subsampling=0); b.close()
