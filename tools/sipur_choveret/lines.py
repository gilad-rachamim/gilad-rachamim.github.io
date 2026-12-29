from PIL import Image, ImageChops, ImageFilter, ImageOps, ImageEnhance
o='C:/tmp/choveret/'
pick={1:'s10',2:'s16',3:'s15',4:'f',5:'s13',6:'s8'}
for n,t in pick.items():
    name=f'{t[0]}{t[1:]}' if t!='f' else 't'
    name=t if t!='f' else 't'
    im=Image.open(o+f'{n}-{name}.png').convert('RGB').filter(ImageFilter.MedianFilter(3))
    dx=ImageChops.difference(im,ImageChops.offset(im,2,0)); dy=ImageChops.difference(im,ImageChops.offset(im,0,2))
    d=ImageChops.lighter(dx,dy)
    r,g,b=d.split(); m=ImageChops.lighter(ImageChops.lighter(r,g),b)
    bw=m.point(lambda v:0 if v>14 else 255).filter(ImageFilter.MinFilter(3))
    bw=bw.filter(ImageFilter.MedianFilter(3))
    bw=ImageOps.expand(bw.crop((6,6,1914,1074)),6,0)
    bw.convert('L').save(o+f'line{n}.png')
W,H=640,360
s=Image.new('L',(W*2,H*3),255)
for n in range(1,7):
    s.paste(Image.open(o+f'line{n}.png').resize((W,H),Image.LANCZOS),(((n-1)%2)*W,((n-1)//2)*H))
s.save(o+'lines.jpg')
