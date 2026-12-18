"""Check or rebuild the George H. W. Bush offline reader. Python 3.9+."""
import argparse,base64,csv,hashlib,io,json,shutil,zipfile
from pathlib import Path
root=Path(__file__).resolve().parent
def safe(base,rel):
 p=(base/rel).resolve()
 if p==base or base not in p.parents:raise ValueError('Unsafe path '+rel)
 return p
def digest(data):return hashlib.sha256(data).hexdigest()
def tested(data,wanted,label):
 if digest(data)!=wanted:raise ValueError('Checksum mismatch for '+label)
 return data
def save(base,name,data):
 p=safe(base,name)
 p.parent.mkdir(parents=True,exist_ok=True)
 with p.open('xb') as out:out.write(data)
def run(action,dest):
 sums=(root/'SHA256SUMS').read_bytes()
 hashes={n:h for h,n in (line.split('  ',1) for line in sums.decode().splitlines())}
 def load(n):return tested(safe(root,n).read_bytes(),hashes[n],n)
 if action=='check':
  for n in hashes:
   if not n.startswith('recovery/'):load(n)
 else:
  if not dest:raise ValueError('Supply a new destination directory')
  dest=Path(dest).resolve()
  if dest==root or root in dest.parents:raise ValueError('Use a new directory outside the original')
  dest.mkdir(parents=True,exist_ok=False)
 archive='recovery/site.zip'
 bundle=load(archive)
 with zipfile.ZipFile(io.BytesIO(bundle)) as z:
  entries={n for n in hashes if not n.startswith('recovery/')}
  if set(z.namelist())!=entries:raise ValueError('Incomplete recovery ZIP')
  if action=='restore':
   save(dest,archive,bundle)
   save(dest,'SHA256SUMS',sums)
  for n in sorted(entries):
   data=tested(z.read(n),hashes[n],n)
   if action=='restore' or (action=='export' and n in ('provenance.csv','PDF-INDEX.template')):save(dest,"BROWSE.html" if action=="export" and n=="PDF-INDEX.template" else n,data)
  files=list(csv.DictReader(io.StringIO(z.read('provenance.csv').decode('utf-8-sig'))))
  if len(files)!=2967 or len(set(x['PDF'] for x in files))!=2967:raise ValueError('Unexpected inventory')
  originals=0
  for r in files:
   name=r['PDF']
   if r['Date']:
    key=Path(name).stem.removeprefix('GHWB-')
    n='recovery/days/'+key+'.js'
    b=load(n)
    prefix=('window.localPDFs['+json.dumps(key)+']=').encode()
    if not b.startswith(prefix) or not b.endswith(b';'):raise ValueError(n)
    pdf=base64.b64decode(json.loads(b[len(prefix):-1]),validate=True)
    if action=='restore':save(dest,n,b)
   else:pdf=z.read(name)
   tested(pdf,r['PDF_SHA256'],name)
   if action=='export':save(dest,name,pdf)
   original=safe(root,'originals/'+r['NARA_file'])
   if action=='check' and original.exists():
    tested(original.read_bytes(),r['NARA_SHA256'],original.name)
    originals+=1
 print('Verified',len(files),'reading copies and',originals,'optional originals.')
 if action!='check':print('Open',dest/('index.html' if action=='restore' else 'BROWSE.html'))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('action',choices=['check','restore','export'])
 p.add_argument('dest',nargs='?')
 args=p.parse_args()
 try:run(args.action,args.dest)
 except Exception as e:raise SystemExit('Stopped. '+str(e))
