# Erzeugt aus src/img die Web-Bilder in img/ (WebP, zwei Größen) und das Vorschaubild für WhatsApp & Co.
import json, os, shutil
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); B = json.load(open(f'{R}/src/bilder.json', encoding='utf8'))
os.makedirs(f'{R}/img', exist_ok=True); M = {}
for k, v in B.items():
    im = Image.open(f'{R}/src/img/{k}.jpg').convert('RGB'); n = v[0]
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    im.save(f'{R}/img/{n}.webp', quality=76, method=6); M[k] = {'w': im.width, 'h': im.height}
    if im.width >= 1200:
        s = im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS); s.save(f'{R}/img/{n}-800.webp', quality=74, method=6); M[k]['s'] = 1
im = Image.open(f'{R}/src/img/anlage-front.jpg').convert('RGB'); h = round(im.width * 630 / 1200); t = (im.height - h) // 2
im.crop((0, t, im.width, t + h)).resize((1200, 630), Image.LANCZOS).save(f'{R}/img/baobab-view-diani-vorschau.jpg', quality=82, optimize=True)
shutil.copy(f'{R}/src/img/gym-film.mp4', f'{R}/img/gym-film.mp4')
json.dump(M, open(f'{R}/src/bildmasse.json', 'w'), indent=0)
