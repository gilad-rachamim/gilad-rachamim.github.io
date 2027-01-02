import json, base64, sys, io
from PIL import Image, ImageFilter, ImageOps, ImageDraw
from playwright.sync_api import sync_playwright
root='C:/tmp/sipur-wt/tools/sipur_video'
out='C:/tmp/choveret'
with sync_playwright() as pw:
    br=pw.chromium.launch(channel='chrome'); page=br.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto('file:///'+root+'/stage.html')
    for n in range(1,7):
        d=json.load(open(f'{root}/serial/episodes/shemot-{n}.json',encoding='utf-8'))
        for tag,sh in [('t',d['thumb']['shot'])]+[(f's{i}',s) for i,s in enumerate(d['shots'])]:
            sh=dict(sh); sh['a']=[a for a in sh.get('a',[]) if a['k']!='q']
            png=base64.b64decode(page.evaluate('s=>still(s,1920,1080)',sh))
            open(f'{out}/{n}-{tag}.png','wb').write(png)
    print(errs[:3])
    br.close()
# contact sheet
import glob
for n in range(1,7):
    fs=sorted(glob.glob(f'{out}/{n}-*.png'))
    W,H=384,216; sheet=Image.new('RGB',(W*5,H*((len(fs)+4)//5)),'white')
    for i,f in enumerate(fs):
        im=Image.open(f).convert('RGB').resize((W,H)); ImageDraw.Draw(im).text((5,5),f.split('-')[-1][:-4],fill='black')
        sheet.paste(im,((i%5)*W,(i//5)*H))
    sheet.save(f'{out}/sheet{n}.jpg',quality=80); print(n,len(fs))
