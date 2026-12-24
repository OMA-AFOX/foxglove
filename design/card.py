# Takes the Experiments page's thumbnail; card.json says where everyone stands. Serve the folder above on port 4190 first.
import json,io
from playwright.sync_api import sync_playwright
from PIL import Image
v=json.load(open('/home/claude/exp/foxglove/design/card.json'))[0]; O='/home/claude/site/public/experiments-art/foxglove.jpg'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--ignore-gpu-blocklist'])
    g=b.new_context(viewport=dict(width=1200,height=800),device_scale_factor=2,reduced_motion='reduce').new_page(); g.set_default_timeout(300000)
    g.goto('http://localhost:4190/foxglove/?still'); g.wait_for_function('!!window.__draw')
    g.add_style_tag(content='.home,p,strong{display:none!important}#stage{transition:none!important}main{left:0!important;right:0!important;max-width:none!important;width:100%!important;bottom:46px!important;text-align:center}h1{font-size:172px!important}')
    g.evaluate('v=>{const T=__title;T.view(v);(new Function("T",v.js))(T);__draw(2);__draw(2.02)}',v)
    Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((1200,800),Image.LANCZOS).save(O,quality=88); b.close()
i=Image.open(O); W=Image.new('RGB',(1500,800),'white'); W.paste(i,(0,0)); W.paste(i.resize((275,183),Image.LANCZOS),(1212,0)); W.save('/tmp/s/cd.png')
