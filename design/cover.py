# Takes the cover, which is the Experiments page's picture of the game. Run `node models/bake.mjs cover` once, and serve the folder above on port 4190.
#   python3 design/cover.py path/to/foxglove.jpg
import io, sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_context(viewport=dict(width=1200, height=800), device_scale_factor=2, reduced_motion='reduce').new_page(); g.set_default_timeout(300000)
    g.goto('http://localhost:4190/foxglove/design/cover.html'); g.wait_for_function('!!window.__parts'); g.wait_for_timeout(500); g.evaluate('__cover()')
    Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((1200, 800), Image.LANCZOS).save(sys.argv[1], quality=90); b.close()
