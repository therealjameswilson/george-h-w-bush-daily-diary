"""Build a portable reader from local copies of both repository branches."""
import base64,csv,hashlib,html,json,re,sys,zipfile,shutil,os
from pathlib import Path
web=Path(__file__).resolve().parents[1]
if len(sys.argv)!=3:raise SystemExit('Run python3 reconstruction/prepare.py BACKUP_BRANCH_FOLDER NEW_DESTINATION')
aux=Path(sys.argv[1]).resolve()
target=Path(sys.argv[2]).resolve()
if target.exists():raise SystemExit('Choose a new directory')
if not (aux/'pdf/1989/GHWB-1989-01-20-backup.pdf').is_file():raise SystemExit('Supply the backup-files branch directory')
target.mkdir(parents=True)
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def compact(x):return json.dumps(x,separators=(',',':'))
closed=target/'George-HW-Bush-Daily-Diary-Closed-System'
plain=target/'George-HW-Bush-PDFs'
def zipdir(folder,path,paths,prefix='',level=1):
 with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=level) as z:
  for n in paths:
   store=n.endswith(('.jpg','.zip','.pdf'))
   z.write(folder/n,prefix+n,compress_type=zipfile.ZIP_STORED if store else zipfile.ZIP_DEFLATED)
def templates():
 closed.mkdir(exist_ok=True);plain.mkdir(exist_ok=True)
 for p in list((web/'reconstruction').glob('*'))+[web/n for n in ['records.js','app.js','style.css','mark.svg','hero.jpg','provenance.csv','originals.sha256','exceptions.html']]+list(web.glob('excerpts-*.js')):
  if p.is_file() and p.name!="prepare.py":shutil.copyfile(p,closed/p.name)
 for p in [web/'positions',web/'pdf/related']:
  if p.exists():shutil.copytree(p,closed/p.relative_to(web),dirs_exist_ok=True)
 viewer=web/'reconstruction/viewer'
 shutil.copytree(viewer,closed/'viewer',dirs_exist_ok=True)
 idx=(web/'index.html').read_text().replace('<html lang="en">','<html lang="en" data-closed>')
 idx=idx[:idx.index('<div class="links">')]+'</dialog><div id="toast" role="status"></div></body></html>'
 idx=idx.replace('href="#download"','href="START-HERE.txt"')
 (closed/'index.html').write_text(idx)
 app=closed/'app.js'
 app.write_text(re.sub(r"const remote='[^']*'", "const remote=''", app.read_text()))
 s=re.sub('<a class="external"[^>]*>Original PDF</a>','',(web/'related.html').read_text())
 s=re.sub('<a class="external"[^>]*>([^<]+)</a>',r'<span>\1</span>',s)
 (closed/'related.html').write_text(s)
 shutil.copyfile(web/'provenance.csv',plain/'provenance.csv')
def files():
 (closed/'recovery/days').mkdir(exist_ok=True,parents=True)
 inventory=list(csv.DictReader((web/'provenance.csv').open(encoding='utf-8-sig')))
 s=['<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>George H. W. Bush Daily Diary · PDF index</title><style>body{max-width:850px;margin:3em auto;padding:0 15px;color:#102c4d;font:17px/1.5 Georgia,serif}a{color:#164b7c}a+b{margin-left:10px}section{border-bottom:1px solid #cbd4dc;padding:12px 0}h2{background:#eee;padding:12px}p{margin:.5em 0}</style><h1>George H. W. Bush Daily Diary</h1><p>Standalone PDF index · Use Find to locate a date or OA/ID. Each file ends with its source note. <a href="provenance.csv">All citations</a></p>']
 for y in ['1989','1990','1991','1992','1993','Related']:s.append('<a href="#'+y+'">'+y+'</a> &nbsp; ')
 last=''
 for r in sorted(inventory,key=lambda x:((x['Date'] or 'Z'),x['PDF'].replace('.pdf','!'))):
  n=r['PDF'];p=(aux if 'backup' in n else web)/n
  t=plain/n;t.parent.mkdir(exist_ok=True,parents=True)
  if not t.exists() or sha(t)!=r['PDF_SHA256']:shutil.copyfile(p,t)
  if sha(t)!=r['PDF_SHA256']:raise ValueError('PDF checksum mismatch '+n)
  if r['Date']:
   key=p.stem[5:]
   wrapper=closed/'recovery/days'/(key+'.js')
   data=b'window.localPDFs['+compact(key).encode()+b']="'+base64.b64encode(t.read_bytes())+b'";'
   if not wrapper.exists() or wrapper.read_bytes()!=data:wrapper.write_bytes(data)
  year=r['Date'][:4] or 'Related'
  if year!=last:s.append(f'<h2 id="{year}">{year}</h2>');last=year
  s.append('<section><a href="'+n+'">'+(r['Date'] or html.escape(r['Folder']))+'</a><b>'+html.escape(r['Type'])+'</b> · '+r['Last_scan_page']+' source page(s)<p>'+html.escape(r['Source_note'])+'</p><small>'+html.escape(r['Editorial_note'])+'</small></section>')
 (plain/'BROWSE.html').write_text(''.join(s)+'</html>')
 shutil.copyfile(plain/'BROWSE.html',closed/'PDF-INDEX.template')
def seal():
 paths=sorted(p.relative_to(closed).as_posix() for p in closed.rglob('*') if p.is_file() and 'recovery' not in p.parts and p.name!='SHA256SUMS' and not p.name.startswith('.'))
 zipdir(closed,closed/'recovery/site.zip',paths)
 paths+=['recovery/site.zip']+['recovery/days/'+p.name for p in sorted((closed/'recovery/days').glob('*.js'))]
 (closed/'SHA256SUMS').write_text(''.join(sha(closed/n)+'  '+n+'\n' for n in paths))
 print('sealed',len(paths),flush=True)
templates()
files()
seal()
print('Open',closed/'index.html')
print('Or browse the exported PDFs at',plain/'BROWSE.html')
