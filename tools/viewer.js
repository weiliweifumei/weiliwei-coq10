(()=>{
'use strict';
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const en=document.documentElement.lang==='en',tx=(zh,eng)=>en?eng:zh;
const base=document.body.dataset.root,docs=window.q10Originals||[],records=new Map(docs.map(r=>[r.id,r]));
const filter=$('fileq'),items=all('.original'),tabs=all('[data-tab]');
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
if(filter){
 let kind='all';
 function filterItems(){
   const tokens=filter.value.trim().split(/\s+/).map(norm);
   let count=0,pages=0;
   for(const item of items){
    const match=(kind==='all'||item.dataset.kind===kind)&&tokens.every(t=>item.dataset.words.includes(t));
    item.hidden=!match;
    if(match){count++;pages+=records.get(item.id.slice(5)).pages}
   }
   document.querySelector('.no-match').hidden=count!==0;
   $('filecount').textContent=en?count+(count===1?' file · ':' files · ')+pages+(pages===1?' page':' pages'):count+' 份文件 · '+pages+' 页';
   for(const b of tabs)b.setAttribute('aria-pressed',b.dataset.tab===kind);
 }
 for(const b of tabs)b.addEventListener('click',()=>{kind=b.dataset.tab;if(kind==='all')filter.value='';filterItems()});
 filter.oninput=filterItems;
 filter.onkeydown=e=>{if(e.key==='Escape'){filter.value='';filterItems()}};
 const home=document.querySelector('.doc-nav');if(home)home.addEventListener('click',()=>{kind='all';filter.value='';filterItems()});
 filterItems();
}
const viewer=$('viewer'),frame=$('pdfFrame');
function openFile(id,n=1){
 const rec=records.get(id);if(!rec)return;
 $('docTitle').textContent=en?rec.en:rec.zh;
 $('docRef').textContent=rec.id+' · '+rec.pages+tx(' 页',' pages');
 const src=base+rec.path.slice(5)+(n>1?'#page='+n:'');
 $('originalFile').href=src;
 const hint=viewer.querySelector('.pdfhelp');
 hint.textContent=(id==='A2261001188101001C'?tx('标题栏编号与正文有差异，三页均印有 A2261001188101001C。','The PDF title differs from the number printed on all three pages, A2261001188101001C. '):'')+tx('无法预览时请点“打开 PDF”。','If the preview is blank, use Open PDF.');
 frame.src=src;
 viewer.showModal();
}
for(const link of all('article p a.primary-pdf, article td a.primary-pdf')){
 const btn=document.createElement('button');btn.className='quick';btn.type='button';
 btn.textContent=tx('页内预览','Preview');btn.dataset.view=link.dataset.original;
 btn.setAttribute('aria-label',btn.textContent+' '+link.dataset.original);
 if(link.hash)btn.dataset.page=link.hash.split('=')[1];
 link.after(btn);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-view]');if(b)openFile(b.dataset.view,Number(b.dataset.page||1));
});
$('closeViewer').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onclose=()=>{frame.removeAttribute('src');if(location.hash.startsWith('#preview-'))history.replaceState(null,'','#files')};
const original=document.querySelector('a.language');
if(filter&&original)original.onclick=()=>{original.hash=['#files','#reading','#sources'].includes(location.hash)?location.hash:''};
function showEntry(){
 if(filter&&location.hash.startsWith('#file-')){
  const row=$(location.hash.slice(1));if(!row)return;
  if(row.hidden){filter.value='';tabs[0].click()}
  requestAnimationFrame(()=>row.scrollIntoView({block:'center'}));
 }
 if(filter&&location.hash.startsWith('#preview-')){
  const id=decodeURIComponent(location.hash.slice(9));
  if(records.has(id)&&!viewer.open)openFile(id);
 }

 if(location.hash.startsWith('#ref-')){
  const target=$(location.hash.slice(1));if(!target)return;
  const field=$('patfilter');
  if(target.hidden&&field){field.value='';field.dispatchEvent(new Event('input'))}
  requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
 }
}
window.addEventListener('hashchange',showEntry);showEntry();
})();
