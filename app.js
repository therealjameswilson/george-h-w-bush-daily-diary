'use strict'
const $=id=>document.getElementById(id)
const path={
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
folder:'<path d="M2 7V5a1 1 0 0 1 1-1h6l3 3h9a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 9h20"/>',
archive:'<path d="M4 9v11h16V9M2 4h20v5H2zM10 13h4"/>',
search:'<circle cx="10.7" cy="10.7" r="7.3"/><path d="m16 16 5 5"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
file:'<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM13 2v7h7M8 13h8m-8 4h6"/>',
down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',check:'<path d="m4 12 5 5L20 6"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+path[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const months='January February March April May June July August September October November December'.split(' ')
const weekdays='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')
const closed=document.documentElement.hasAttribute('data-closed')
const offline=closed||location.protocol==='file:'
const scans=$('scans'),year=$('year'),month=$('month'),query=$('query'),gaps=$('gaps')
for(let y=1989;y<=1993;y++)year.add(new Option(y,y))
months.forEach((m,i)=>month.add(new Option(m,String(i+1).padStart(2,'0'))))
year.value='1989';month.value='01'
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const byDate=new Map(rows.map((r,j)=>{
 r.j=j;r.fr=folders[r.i-1]||{naid:186322,foia:'',title:'',cf:''};r.weekday=weekdays[new Date(r.date+'T12:00:00').getDay()]
 let [y,m,d]=r.date.split('-')
 r.match=normalize([r.date,r.title,r.weekday,r.source,r.fr.naid,r.fr.cf,r.ref,m+'/'+d+'/'+y,(+m)+'/'+(+d)+'/'+y,r.kind,r.note].join(' '))
 return [r.id,r]
}))
let kind=''
const tabs=Array.from(document.querySelectorAll('[data-kind]'))
function setKind(v){kind=v;for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.kind===v))}
for(const b of tabs)b.onclick=()=>{setKind(b.dataset.kind);offset=0;render()}
const remote='https://raw.githubusercontent.com/therealjameswilson/george-h-w-bush-daily-diary/020bd201fe624e35a9fce4d041d47c5b41d24c0f/'
const fileURL=r=>closed?r.filename:(r.group==='Backup'?remote:'')+r.filename
const catalog=id=>closed?'NAID '+id:'https://catalog.archives.gov/id/'+id
const external=(url,label)=>closed&&url.startsWith('NAID ')?label:'<a href="'+url+'" rel="noopener" target="_blank">'+label+'</a>'
let noticeTimer
function notify(message){$('toast').textContent=message;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').textContent='',2700)}
async function copy(btn){
 const v=rows[+btn.dataset.copy].source
 try{await navigator.clipboard.writeText(v)}catch{
 const t=document.createElement('textarea');t.value=v;t.style.cssText='position:fixed;left:-999px;top:0';document.body.append(t);t.select()
 let done=false;try{done=document.execCommand('copy')}catch{}t.remove();btn.focus()
 if(!done){prompt('Copy this source note',v);return}
 }
 const old=btn.innerHTML;btn.innerHTML=icon('check')+'Copied';btn.disabled=true
 setTimeout(()=>{btn.innerHTML=old;btn.disabled=false},1600)
}
const copyBtn=(r,long=false)=>'<button class="copy" data-copy="'+r.j+'" aria-label="Copy provenance for '+r.title+'">'+icon('copy')+(long?'Copy provenance':'Copy')+'</button>'
const saveBtn=(r,long=false)=>'<a class="'+(long?'btn':'square')+'" href="'+fileURL(r)+'" download="'+r.filename.split('/').pop()+'" data-save="'+r.j+'" title="Download PDF with provenance" aria-label="Download '+r.title+' PDF">'+icon('download')+(long?'Download PDF':'')+'</a>'
const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const scripts=new Map()
function loadLocal(url){
 if(!scripts.has(url))scripts.set(url,new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src=url
  tag.onload=()=>{tag.remove();resolve()}
  tag.onerror=()=>{tag.remove();scripts.delete(url);reject(Error('Could not load '+url))}
  document.head.append(tag)
 }))
 return scripts.get(url)
}
const keyword=()=>explicitDate(normalize(query.value))?'':normalize(query.value)
const entryURL=r=>'#'+r.id+(keyword()?'?q='+encodeURIComponent(query.value.trim()):'')
function matches(s,q){
 const found=[]
 if(q&&s)for(let i=s.indexOf(q);i>=0;i=s.indexOf(q,i+q.length))found.push([i,i+q.length])
 return found
}
// Map offsets in normalized search text back to the source spelling and punctuation.
function rawRanges(s,q){
 const normalized=normalize(s),ranges=matches(normalized,q)
 if(!ranges.length)return []
 const offsets=[]
 let i=0
 for(const token of s.matchAll(/[a-z0-9]+/gi)){
  if(i)offsets.push(token.index-1)
  for(let j=0;j<token[0].length;j++)offsets.push(token.index+j)
  i++
 }
 return ranges.map(([a,b])=>[offsets[a],offsets[b-1]+1])
}
function highlighted(s,q,excerpt=false){
 const hits=rawRanges(s,q)
 if(!hits.length)return html(s)
 let start=excerpt?Math.max(0,hits[0][0]-70):0
 const end=excerpt?Math.min(s.length,hits[0][1]+88):s.length
 let result=start?'…':''
 for(const [a,b] of hits){
  if(a>=end)break
  result+=html(s.slice(start,a))+'<mark>'+html(s.slice(a,b))+'</mark>'
  start=b
 }
 return result+html(s.slice(start,end))+(end<s.length?'…':'')
}
function excerpt(r,q){
 const s=window.excerpts?.[r.j]
 if(!s||!q||!window.ocr[r.j].includes(q))return ''
 const count=matches(window.ocr[r.j],q).length
 return '<a class="snippet" href="'+entryURL(r)+'"><strong>'+count+' '+(count===1?'match':'matches')+'</strong> '+highlighted(s,q,true)+'</a>'
}
window.diaryMap={}
async function locate(r,q){
 const text=window.ocr?.[r.j],hits=matches(text,q)
 if(!hits.length)return []
 const month=r.date.slice(0,7)
 if(!window.diaryMap[month])await loadLocal('positions/'+month+'.js')
 const tokens=text.split(' '),boxes=[]
 let pos=0
 for(const [page,packed] of window.diaryMap[month][r.id]){
  const raw=atob(packed)
  for(let i=0;i<raw.length;i+=6){
   const pair=j=>((raw.charCodeAt(i+j)<<8)+raw.charCodeAt(i+j+1))
   const l=(pair(0)>>4)/4095,t=(pair(1)&4095)/4095
   const right=(pair(3)>>4)/4095,b=(pair(4)&4095)/4095
   const end=pos+tokens[boxes.length].length
   boxes.push({page,l,t,right,b,pos,end})
   pos=end+1
  }
 }
 if(boxes.length!==tokens.length)throw Error('Mismatched OCR index')
 let i=0
 return hits.map(([start,end])=>{
  while(boxes[i]?.end<=start)i++
  const rects=[]
  for(let j=i;j<boxes.length&&boxes[j].pos<end;j++){
   const w=boxes[j],unit=(w.right-w.l)/(w.end-w.pos)
   const l=w.l+Math.max(0,start-w.pos)*unit,right=w.right-Math.max(0,w.end-end)*unit
   const last=rects.at(-1)
   if(last&&last.page===w.page&&Math.abs(last.t-w.t)<.006&&l>=last.l&&l-last.right<.026){
    last.right=Math.max(last.right,right);last.t=Math.min(last.t,w.t);last.b=Math.max(last.b,w.b)
   }else rects.push({page:w.page,l,t:w.t,right,b:w.b})
  }
  return rects
 })
}
function item(r){
 const regular=!!r.filename,q=keyword(),link=entryURL(r)
 return '<article class="row '+(regular?'':'gap')+'"><div><a class="date" href="'+link+'">'+highlighted(r.title,q)+'</a><div class="meta">'+highlighted(r.kind,q)+(regular?' · '+r.fr.count+(r.fr.count===1?' page':' pages'):'')+'</div></div>'+
 '<div class="prov">'+(regular?'<div class="resultText"><p class="citation">'+highlighted(r.source,q)+'</p>'+(r.empty?'<small class="caution">Folder marker only</small>':'')+(r.mismatch?'<small class="caution">Catalog mismatch · Scan shows '+html(r.scanTitle)+'</small>':'')+excerpt(r,q)+'</div>'+copyBtn(r):'<div><strong>'+highlighted(r.kind,q)+'</strong> · '+highlighted(r.note,q)+(r.ref?' '+external(catalog(r.ref),'Related record'):'')+'</div>')+'</div>'+
 '<div class="doc">'+(r.filename?'<a class="view" href="'+link+'">'+icon('file')+'View PDF</a>'+saveBtn(r):'<a href="'+link+'">Series details</a>')+'</div></article>'
}
let offset=0,found=[],timer,loading,searchBefore
let failed=false
function ensureText(){
 if(window.ocr||failed)return
 if(!loading){
  window.batches=[]
  loading=Promise.all([0,1,2,3].map(i=>loadLocal('excerpts-'+i+'.js'))).then(()=>{
  window.excerpts=window.batches.flat()
  window.ocr=window.excerpts.map(normalize)
 }).catch(()=>{failed=true;notify('Text unavailable. Searching dates and source notes only.')})
 .finally(()=>{loading=null;render()})}
 return loading
}
function explicitDate(q){
 const a=q.match(/^(\d{4}) (\d{1,2}) (\d{1,2})$/)
 const b=q.match(/^(\d{1,2}) (\d{1,2}) (\d{4})$/)
 const c=q.match(/^([a-z]+) (\d{1,2}) (\d{4})$/)
 const m=c?months.findIndex(v=>v.toLowerCase().startsWith(c[1]))+1:0
 const v=a?[a[1],a[2],a[3]]:b?[b[3],b[1],b[2]]:m?[c[3],m,c[2]]:null
 return v&&v.map(n=>String(n).padStart(2,'0')).join('-')
}
function indexInRange(y,m){return +y<1993||+m===1}
function render(){
 let q=normalize(query.value)
 const exact=explicitDate(q)
 if(q&&!exact&&!window.ocr&&!loading)ensureText()
 if(year.value==='1993'&&+month.value>1)month.value='01'
 for(const o of month.options)o.disabled=year.value==='1993'&&+o.value>1
 const y=year.value,m=month.value
 found=rows.filter(r=>(!y||r.date.startsWith(y))&&(!m||r.date.slice(5,7)===m)&&(exact?r.date===exact&&(!kind||kind===r.group):(!kind||kind===r.group)&&(gaps.checked||!r.empty||!!q))&&(exact||!q||(!scans.checked&&r.match.includes(q))||window.ocr?.[r.j].includes(q)))
 const total=found.length
 if(offset>=total)offset=0
 let limit=y&&m?80:25
 const range=total>limit?(offset+1)+'–'+Math.min(total,offset+limit)+' of ':''

 const label=total===1?'file':'files'
 const period=[m?months[+m-1]:'',y].filter(Boolean).join(' ')
 $('status').textContent=loading&&q?'Searching documents…':range+total.toLocaleString('en-US')+' '+label+(period?' in '+period:' across all years')
 $('list').innerHTML=loading&&q&&!exact?'<div class="empty">Searching documents…</div>':found.slice(offset,offset+limit).map(item).join('')||'<div class="empty">No entries found. Try another date or select “Show empty folders”.<br><button id="reset">Clear filters</button></div>'
 let step=y&&m&&!q&&indexInRange(y,m)
 const index=(+y-1989)*12+(+m-1)
 const move=(n)=>{if(step){const k=index+n;year.value=''+(1989+Math.floor(k/12));month.value=String(1+k%12).padStart(2,'0');offset=0}else offset+=n*limit
 render();$('entries').scrollIntoView()}
 const pager=$('pager');pager.replaceChildren()
 if(step||total>limit){
 for(const dir of [-1,1]){
  const b=document.createElement('button');b.className='link'
  b.disabled=dir<0?(step?index===0:offset===0):(step?index===48:offset+limit>=total)
  b.innerHTML=dir<0?icon('left')+'Previous '+(step?'month':'page'):'Next '+(step?'month':'page')+icon('right')
  b.onclick=()=>move(dir);pager.append(b)
 }}
}
query.oninput=()=>{
 if(explicitDate(normalize(query.value))){setKind('');year.value='';month.value=''}
 if(query.value&&!searchBefore){searchBefore=[year.value,month.value];year.value='';month.value=''}
 if(!query.value&&searchBefore){[year.value,month.value]=searchBefore;searchBefore=null}
 offset=0;clearTimeout(timer);timer=setTimeout(render,140)
}
for(let el of [month,year,gaps,scans])el.onchange=()=>{offset=0;render()}
async function bytesFor(r){
 const response=await fetch(fileURL(r))
 if(!response.ok)throw Error('Missing scan')
 const bytes=await response.arrayBuffer()
 if(bytes.byteLength!==r.size)throw Error('Incomplete file')
 return bytes
}
let pdf,lib,readerID=0,pageNo,zoom,turn=0,hits=[],activeHit=-1
window.localPDFs={}
function control(id,k,label){return '<button class="square" id="'+id+'" aria-label="'+label+'" title="'+label+'">'+icon(k)+'</button>'}
async function openDocument(r){
 let m,data
 if(offline){
  await Promise.all([loadLocal('viewer/pdf.js'),loadLocal('viewer/worker.js'),loadLocal('recovery/days/'+r.id+'.js')])
  m=window.pdfjsLib
  const b64=window.localPDFs[r.id]
  const dates=Object.keys(window.localPDFs)
  for(const d of dates.slice(0,-8)){
   delete window.localPDFs[d]
   scripts.delete('recovery/days/'+d+'.js')
  }
  if(!b64)throw Error('Missing local PDF')
  data=Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
 }else{
  const [module,bytes]=await Promise.all([lib??=import('./pdf.min.mjs'),bytesFor(r)])
  m=module
  m.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',location.href).href
  data=new Uint8Array(bytes)
 }
 return m.getDocument({data,isEvalSupported:false}).promise
}
async function reader(r){
 const token=readerID,q=keyword()
 pageNo=r.start||1;zoom=1;hits=[];activeHit=-1
 try{
  const [loaded,positions]=await Promise.all([openDocument(r),locate(r,q).catch(()=>null)])
  if(token!==readerID){loaded.destroy();return}
  pdf=loaded;hits=positions||[]
  if(q){
   $('findbar').hidden=false
   $('term').textContent=query.value.trim()
   $('matchcontrols').hidden=!hits.length
   if(hits.length){
    activeHit=0;pageNo=hits[0][0].page
    $('priorhit').onclick=()=>moveHit(-1)
    $('nexthit').onclick=()=>moveHit(1)
    $('priorhit').disabled=$('nexthit').disabled=hits.length<2
   }else{
    $('hitcount').textContent=positions?(r.match.includes(q)?'Matched in the entry details':'No match in this scan'):'Scan highlights unavailable'
   }
  }
  $('prev').onclick=()=>goPage(pageNo-1);$('next').onclick=()=>goPage(pageNo+1)
  $('larger').onclick=()=>{zoom+=.25;paint(activeHit>=0)}
  $('smaller').onclick=()=>{zoom-=.25;paint(activeHit>=0)}
  $('last').onclick=()=>goPage(pageNo===pdf.numPages?1:pdf.numPages)
  $('readerbar').hidden=false;await paint(hits.length>0)
 }catch(e){
  if(token!==readerID)return
  $('paper').innerHTML='<p>Interactive preview unavailable. <a href="'+fileURL(r)+'" target="_blank" rel="noopener">Open PDF separately</a></p><iframe title="Daily PDF" src="'+fileURL(r)+'"></iframe>'
  $('readerbar').hidden=true;$('findbar').hidden=true
 }
}
function goPage(n){
 pageNo=n;activeHit=hits.findIndex(h=>h.some(b=>b.page===pageNo));paint(activeHit>=0)
}
function moveHit(dir){
 if(activeHit<0){
  let next=hits.findIndex(h=>h[0].page>pageNo)
  if(next<0)next=0
  activeHit=dir>0?next:(next+hits.length-1)%hits.length
 }else activeHit=(activeHit+dir+hits.length)%hits.length
 pageNo=hits[activeHit][0].page
 paint(true)
}
function drawHits(sheet){
 let selected
 hits.forEach((rects,n)=>{
  for(const {page,l,t,right,b} of rects){
   if(page!==pageNo)continue
   const el=document.createElement('mark')
   el.className='scanHit'+(activeHit===n?' currentHit':'')
   el.setAttribute('aria-hidden','true')
   // Trim the OCR line box to the typewritten characters so adjacent lines stay legible.
   Object.assign(el.style,{left:l*100+'%',top:(t+.04*(b-t))*100+'%',width:(right-l)*100+'%',height:(b-t)*92+'%'})
   sheet.append(el)
   if(activeHit===n&&!selected)selected=el
  }
 })
 return selected
}
async function paint(focus=false){
 const token=++turn
 $('prev').disabled=pageNo===1;$('next').disabled=pageNo===pdf.numPages
 $('larger').disabled=zoom>=3;$('smaller').disabled=zoom<=1
 $('pageNo').textContent=pageNo+' / '+pdf.numPages
 $('last').textContent=pageNo===pdf.numPages?'First page':'Provenance'
 if(hits.length)$('hitcount').textContent=activeHit<0?hits.length+(hits.length===1?' match':' matches'):(activeHit+1)+' of '+hits.length
 const page=await pdf.getPage(pageNo)
 if(turn!==token)return
 const canvas=document.createElement('canvas'),paper=$('paper')
 const vp=page.getViewport({scale:Math.min(2900,Math.max(1350,paper.clientWidth*1.8*zoom))/page.getViewport({scale:1}).width})
 canvas.width=vp.width;canvas.height=vp.height;canvas.style.width='100%'
 canvas.setAttribute('aria-label','Scan page '+pageNo)
 await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise
 if(turn!==token)return
 const sheet=document.createElement('div');sheet.className='sheet';sheet.style.width=zoom*100+'%';sheet.append(canvas)
 const selected=drawHits(sheet)
 paper.replaceChildren(sheet)
 if(focus&&selected){
  paper.scrollTop=selected.offsetTop-paper.clientHeight*.42
  paper.scrollLeft=selected.offsetLeft+selected.offsetWidth/2-paper.clientWidth/2
  const box=selected.getBoundingClientRect()
  if(box.bottom>innerHeight-35||box.top<25)selected.scrollIntoView({block:'center',inline:'nearest'})
 }else paper.scrollTo(0,0)
}
function detail(r){
 const q=keyword(),fr=r.fr,has=!!r.filename
 const related=rows.filter(x=>x.date===r.date&&x!==r)
 const switcher=related.length?'<div class="siblings">Also on this date'+related.map(x=>'<a href="#'+x.id+'">'+icon('folder')+html(x.kind)+' · '+x.fr.count+(x.fr.count===1?' page':' pages')+'</a>').join('')+'</div>':''
 const set=found.includes(r)?found:rows.filter(x=>x.group===r.group)
 const i=set.indexOf(r),prev=set[i-1],next=set[i+1]
 const nav=(x,left)=>x?'<a class="link" href="'+entryURL(x)+'" aria-label="'+x.title+'">'+(left?icon('left')+'<span>Previous entry</span>':'<span>Next entry</span>'+icon('right'))+'</a>':''
 $('detail').innerHTML='<div class="detailnav"><a class="back" href="#entries">'+icon('left')+'Daily files</a><div class="group">'+nav(prev,true)+nav(next,false)+'</div></div><div class="detailgrid"><div class="side"><div class="eyebrow">'+highlighted(r.weekday,q)+' · '+highlighted(r.kind,q)+(r.mismatch?' · Catalog date':'')+'</div><h2>'+highlighted(r.title,q)+'</h2>'+
 (r.note?'<p class="note">'+highlighted(r.note,q)+'</p>':'')+(has?saveBtn(r,true):'')+switcher+
 (has?'<div class="box"><div class="eyebrow">'+(!r.empty?'FRUS provenance':has?'Archival reference':'Folder reference only')+'</div><p class="citation">'+highlighted(r.source,q)+'</p>'+copyBtn(r,true)+'</div>':'')+
 '<dl><dt>National Archives Catalog</dt><dd>'+external(catalog(fr.naid),highlighted('NAID '+fr.naid,q))+'</dd>'+(has?'<dt>Catalog OA/ID '+highlighted(fr.cf,q)+'</dt><dd>'+html(fr.title)+'</dd><dt>Original scan · '+r.range+'</dt><dd>'+(closed?'<span class="original">'+html(fr.file)+'</span>':external(fr.url,'Open original PDF'))+'</dd><dt>Originals supplement</dt><dd>'+(closed?fr.part:'<a href="supplements.html#'+fr.part+'">'+fr.part+'</a>')+'</dd>':'')+
 (r.ref?'<dt>Related catalog record</dt><dd>'+external(catalog(r.ref),highlighted('NAID '+r.ref,q))+'</dd>':'')+'</dl></div>'+
 (has?'<section class="reader"><div class="findbar" id="findbar" hidden><mark id="term"></mark><span role="status" id="hitcount"></span><div class="group" id="matchcontrols">'+control('priorhit','left','Previous match')+control('nexthit','right','Next match')+'</div></div><div class="readerbar" id="readerbar" hidden><div class="group">'+control('prev','left','Previous page')+'<span id="pageNo"></span>'+control('next','right','Next page')+'</div><button class="link" id="last">Provenance</button><div class="group">'+control('smaller','minus','Zoom out')+control('larger','plus','Zoom in')+'</div></div><div id="paper">Opening scan…</div></section>':'')+'</div>'
 if(has){
  const form=document.createElement('form')
  form.className='localfind'
  form.innerHTML='<label for="within">Find in this PDF</label><div><input id="within" type="search" placeholder="Name or phrase"><button type="submit" aria-label="Find in this PDF">'+icon('search')+'</button></div>'
  $('detail').querySelector('.reader').prepend(form)
  $('within').value=keyword()?query.value.trim():''
  form.onsubmit=e=>{
   e.preventDefault()
   const v=$('within').value.trim()
   if(v&&v===query.value.trim()&&hits.length){moveHit(1);return}
   if(v&&explicitDate(normalize(v))){notify('Search for a word or a partial date here.');return}
   if(v&&!window.ocr)notify('Loading search text…')
   location.hash=r.id+(v?'?q='+encodeURIComponent(v):'')
  }
  reader(r)
 }
}
let previousY=0,returnHash='',inDetail=false
function route(){
 const [hash,params]=location.hash.slice(1).split('?'),r=byDate.get(hash)
 const term=new URLSearchParams(params).get('q')||''
 if(r&&term&&query.value.trim()!==term){
  searchBefore??=[year.value,month.value]
  query.value=term;year.value='';month.value='';gaps.checked=r.empty;setKind('');offset=0;render()
 }
 if(r&&term&&!window.ocr&&!failed){ensureText().then(route);return}
 if(r&&!term&&keyword()){query.value='';searchBefore=null;offset=0;render()}
 if(hash==='about'||(hash==='download'&&!closed)){
 const dlg=$(hash+'Dialog');if(!dlg.open)dlg.showModal();return
 }
 returnHash=location.hash
 for(const dlg of document.querySelectorAll('dialog[open]'))dlg.close()
 readerID++;turn++;if(pdf){pdf.destroy();pdf=null}
 if(r&&!inDetail){previousY=window.scrollY;if(!found.includes(r)&&!term){year.value=r.date.slice(0,4);month.value=r.date.slice(5,7);gaps.checked=r.empty;setKind('');query.value='';searchBefore=null;offset=0;render()}}
 $('browse').hidden=!!r;$('detail').hidden=!r
 document.title=r?r.title+' · '+r.kind+' | George H. W. Bush Daily Diary':'George H. W. Bush Daily Diary | Presidential Records'
 if(r){detail(r);window.scrollTo(0,0)}
 else{$('detail').replaceChildren();if(inDetail)window.scrollTo(0,previousY||$('entries').offsetTop)}
 inDetail=!!r
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button,a');if(!b)return
 if(b.hasAttribute('data-copy'))copy(b)
 if(b.hasAttribute('data-save')){
  const r=rows[+b.dataset.save]
  if(offline||r.group==='Backup'){
   event.preventDefault()
   saveFile(r).catch(()=>notify('PDF unavailable. Please try again.'))
  }
 }

 if(b.id==='reset'){scans.checked=false;setKind('');query.value='';year.value='';month.value='';searchBefore=null;offset=0;render()}
 if(b.classList.contains('close'))b.closest('dialog').close()
})
for(const dlg of document.querySelectorAll('dialog')){
 dlg.onclose=()=>{if(['#download','#about'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search+returnHash)}
 dlg.onclick=e=>{if(e.target===dlg&&!(e.clientX>=dlg.getBoundingClientRect().left&&e.clientX<=dlg.getBoundingClientRect().right&&e.clientY>=dlg.getBoundingClientRect().top&&e.clientY<=dlg.getBoundingClientRect().bottom))dlg.close()}
}
async function saveFile(r){
 let bytes
 if(offline){
  await loadLocal('recovery/days/'+r.id+'.js')
  bytes=Uint8Array.from(atob(window.localPDFs[r.id]),c=>c.charCodeAt(0))
 }else bytes=await bytesFor(r)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 link.download=r.filename.split('/').pop()
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
if(offline){
 $('download').setAttribute('aria-label','Open instructions');$('download').href='START-HERE.txt';$('download').lastElementChild.textContent='Instructions'
}
window.addEventListener('hashchange',route)
history.scrollRestoration='manual'
render();route()
