"""Writes dist/: the same app with all still pictures in one script (pictures.js), for hosts that limit the number of files."""
import base64, json, os, shutil
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(HERE, 'dist'); os.makedirs(D, exist_ok=True)
pics = {f[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(HERE, 'img', f), 'rb').read()).decode() for f in sorted(os.listdir(os.path.join(HERE, 'img')))}
open(os.path.join(D, 'pictures.js'), 'w').write('const PICS = ' + json.dumps(pics, separators=(',', ':')) + ';\n')
shutil.copytree(os.path.join(HERE, 'anim'), os.path.join(D, 'anim'), dirs_exist_ok=True)
for f in ('exercises.js', 'plan.js', 'app.js', 'styles.css'): shutil.copy(os.path.join(HERE, f), D)
page = open(os.path.join(HERE, 'index.html')).read()
open(os.path.join(D, 'index.html'), 'w').write(page.replace('<script src="exercises.js">', '<script src="pictures.js"></script>\n<script src="exercises.js">'))
