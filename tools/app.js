// All article text, links and tables are in the HTML before this file runs.
(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const en=document.documentElement.lang==='en',page=document.body.dataset.page,base=document.body.dataset.root;
const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const menu=$('[data-menu]'),drawer=$('.mobile'),dialog=$('#search'),term=$('#term'),hits=$('#hits');
const showMenu=v=>{drawer.hidden=!v;menu.setAttribute('aria-expanded',v)};
menu.onclick=()=>showMenu(drawer.hidden);
drawer.onclick=e=>{if(e.target===drawer||e.target.closest('a'))showMenu(false)};
for(const el of all('.print'))el.onclick=()=>window.print();
// Browsers may open local JSON as text instead of honoring the download attribute.
if(location.protocol==='file:'&&window.q10LocalFiles){
 for(const link of all('a[download]')){
  const data=window.q10LocalFiles[link.download];
  if(typeof data!=='string')continue;
  link.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const a=node('a'),url=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));
   e.preventDefault();a.href=url;a.download=link.download;a.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
  })
 }
}
// Match Chinese questions, filing identifiers, percentages and unit weights separately.
const docs=window.q10Docs||[],labels=window.q10Labels||[],qa=window.q10QA||[];
const compact=s=>norm(s).replace(/毫克/g,'mg').replace(/克/g,'g').replace(/毫升/g,'ml').replace(/辅酶q10|coenzymeq10/gi,'coq10').replace(/weiliwei/g,'维力维').replace(/yuansuli/g,'元素力').replace(/kingdomway/g,'金达威').replace(/农药残留/g,'农残').replace(/(食品)?胶囊/g,'胶囊').replace(/检验报告/g,'检测报告').replace(/[？?！，,、"“”‘’·]/g,'');
const units=s=>{const a=compact(s).match(/^(\d+(?:\.\d+)?)(mg|g)(?:\/粒|每粒|percap(?:sule)?|\/袋|每袋|persachet)?$/);return a?Number(a[1])*(a[2]==='g'?1000:1):null};
const percent=s=>{const a=compact(s).match(/^(\d+(?:\.\d+)?)(?:%|g\/100g)$/);return a?Number(a[1]):null};
function rowMatches(r,q){
 const matchesWeight=(n,t)=>Math.abs(r.mg-n)<1e-7&&(!/(袋|sachet)/i.test(t)||r.granule)&&(!/(粒|capsule)/i.test(t)||!r.granule);
 if(!r.granule&&/^(?:维力维)?(?:coq10)?(?:胶囊)?(?:每粒)?49\.5mg(?:\/粒|每粒|percapsule)?$/i.test(compact(q)))return true;
 if(r.granule&&/^(?:元素力)?(?:coq10)?(?:颗粒)?(?:每袋)?49(?:mg|毫克)(?:\/袋|每袋|persachet)?$/i.test(compact(q)))return true;
 const mg=units(q),pct=percent(q);
 if(mg!==null)return matchesWeight(mg,q);
 if(pct!==null)return Number(r.amount)===pct;
 if(/^\d{1,4}(\.\d+)?$/.test(compact(q)))return r.mg===Number(compact(q))||Number(r.amount)===Number(compact(q));
 const fields=[r.name,r.id,r.size,r.org,r.extras,r.source,r.maker,r.basis,...r.aliases,r.granule?'颗粒 granules sachet':r.soft?'软胶囊 softgel':'胶囊 capsule'].map(compact);
 let ok=true;
 const rest=q.normalize('NFKC').replace(/(\d+(?:\.\d+)?)\s*(?:[g克]\s*\/\s*100\s*[g克]|%|(?:mg|g|毫克|克)(?:\s*\/\s*[粒袋])?)/gi,match=>{
   const weight=units(match),amount=percent(match);
   if(weight!==null&&!matchesWeight(weight,match)||amount!==null&&Number(r.amount)!==amount)ok=false;
   return ' ';
 });
 const tokens=rest.trim().split(/\s+/).map(t=>compact(t).replace(/gelatin/g,'明胶').replace(/soybeanoil/g,'大豆油'));
 return ok&&tokens.every(t=>t==='硬胶囊'?!r.soft&&r.extras.includes('空心胶囊'):fields.some(f=>f.includes(t)));
}
window.q10Filter=rowMatches;
const labelPage=en?'en/comparison.html':'zh/labels/comparison.html';
const questions=qa.map(x=>({...x,h:x.title,kind:'q',keys:''}));
const corpus=docs.concat(questions).map(d=>({d,head:compact(d.h+' '+d.title),body:compact(d.text),keys:compact(d.keys)}));
const intents=[
 [/农残|农药|重金属|砷|汞|铅|检测限|定量限|未检出|pesticide|metal/,['zh/reports/reading.html','zh/reports/index.html','en/reports.html']],
 [/检测|检验|报告|查批|样品|批号|labreport|testreport|reportnumber|coareport|华测/,['zh/reports/index.html','zh/reports/checklist.html','en/reports.html']],
 [/专利|patent/,['zh/patents/index.html','en/ingredients.html']],
 [/原料|供应商|原产|金达威|厂商|原材料|supplier|whomakes|sourceof/,['zh/ingredients/manufacturers.html','zh/patents/index.html','en/manufacturers.html']],
 [/商品名|蓝帽|备案|食健备|商标|filing/,['zh/products/numbers.html','zh/labels/filing.html','en/products/weiliwei-30.html']],
 [/配方|配料|硬胶囊|软胶囊|明胶|大豆|植物油|辅料|ingredient|gelatin|excipient/,['zh/labels/ingredients.html','zh/labels/comparison.html','en/labels.html']],
 [/含量|规格|毫克|多少mg|净重|净含量|纯度|50mg|99%|howmuch|per100g/,['zh/labels/units.html','zh/labels/comparison.html','en/labels.html']],
 [/标签|对照|对比|比较|怎么选|哪些牌|howtochoose/,['zh/labels/comparison.html','en/comparison.html']]
];
const brandPage=en?'en/products/weiliwei-30.html':'zh/products/weiliwei-30.html';
function search(){
 const value=term.value.trim(),q=compact(value),mg=units(q),pct=percent(q);
 const isBrand=/维力维|g202537001986/.test(q),intent=intents.find(([rx])=>rx.test(q));
 hits.replaceChildren();const results=[];
 const add=(url,t,txt,score)=>{if(!results.some(r=>r.url===url))results.push({url,t,txt,score})};
 if(q){
  const docs=window.q10Originals||[];
  const match=q.replace(/(?:维力维|coq10|胶囊)/g,'').replace(/报告原件/g,'报告');
  for(const [idx,r] of docs.entries()){
   const report=r.type==='report',ref=r.sample||r.certificate;
   const matchedId=compact(r.id)===q||compact(ref)===q;
   const kind=report?'检测报告 华测 cti report testreport':'专利 专利证书 金达威专利 金达威专利证书 patent certificate';
   const hints=idx===0?'含量报告 含量检测 99.9 99.9% 99.9g/100g 实测含量 assay':idx===1?'重金属报告 总汞 砷 重金属检测报告 metals':idx===2?'农残报告 农残检测 200项农残 农残检测报告 pesticides':'';
   const words=[r.id,ref,r.zh,r.en,r.short,kind,hints].filter(Boolean).map(compact);
   const term=match.replace(/(?:原件|pdf)$/,'');
   const asksForPDF=/pdf|原件|证书|报告|检测|华测|重金属|农残|99\.9|cti|pesticide|mercury|assay|patent|certificate/.test(q);
   if(!matchedId&&!(q==='pdf'||q==='原件'||(term&&asksForPDF&&words.some(w=>w.includes(term)))||(term.length>=4&&[r.id,r.zh,r.short,r.en,ref].filter(Boolean).some(w=>compact(w).includes(term)))))continue;
   const tip=en?'Open original PDF':'打开 PDF 原件';
   add(r.path.slice(5),'PDF · '+(en?r.en:r.zh),r.id+' · '+ref+' · '+tip,matchedId?250:asksForPDF?220:108);
  }
 }
 const supplierTopic=/^(?:维力维)?(?:coq10)?(?:金达威原料|金达威|原料厂商|原料来源|哪些品牌使用金达威(?:原料)?|哪些产品用金达威原料|金达威supplier)$/.test(q);
 const proofTopic=/凭证|证明|资料依据|包装记录|evidencerecord/i.test(q);
 const amountTopic=/(?:多少毫克|多少mg|含量多少|一粒含多少|每粒含多少)/.test(q);
 const unitOnly=mg!==null||pct!==null||/^\d{1,4}\.\d+$/.test(q);
 if(q){
  for(const r of labels){
   if(rowMatches(r,value)){
    const score=compact(r.id).includes(q)?170:unitOnly?150:compact(r.name).includes(q)?93:58;
    add(labelPage+'#label-'+r.id.slice(3),r.name,r.id+' · '+r.size+' · '+r.amount+' g/100 g'+(r.granule?(en?' · 49 mg CoQ10 per sachet':' · 每袋标示含辅酶 Q10 49 mg'):(en?' · Calculated 49.5 mg per capsule':' · 每粒按标签换算 49.5 mg')),score);
   }
  }
 }
 if(!unitOnly){
  for(const {d,head,keys,body} of corpus){
   const at=body.indexOf(q);
   let score=!q?(d.kind?0:8):head.includes(q)?85:keys.includes(q)?77:at!==-1?35:0;
   if(q&&compact(d.title)===q)score=175;
   if(q&&!score&&d.kind&&q.length>=5&&compact(d.title).includes(q))score=85;
   if(q&&isBrand&&d.url===brandPage)score=Math.max(score,/^(?:维力维|(?:食健备)?g202537001986)(?:coq10)?(?:胶囊)?$/.test(q)?195:116);
   if(q&&/剂型对照|胶囊和颗粒|胶囊与颗粒|对比|比较|区别|compare|维力维.*元素力|元素力.*维力维/.test(q)&&d.url===labelPage)score=Math.max(score,205);
   if(q&&intent){
    const i=intent[1].indexOf(d.url);
    if(i!==-1)score=Math.max(score,125-i*4);
    if(d.kind&&intent[0].test(head)&&(!isBrand||head.includes('维力维')))score=Math.max(score,head.includes(q)?146:79);
   }
   if(q&&d.kind&&compact(d.title)===q)score=182;
   if(q&&d.kind&&q.length>4&&head.includes(q))score+=12;
   if(proofTopic&&d.url===(en?'en/record.html':'zh/products/record.html'))score=181;
   if(supplierTopic&&d.url===(en?'en/manufacturers.html':'zh/ingredients/manufacturers.html'))score=178;
   if(amountTopic&&isBrand&&d.url==='zh/faq/index.html#q-01')score=177;
   if(!isBrand&&/^50mg(?:\/粒)?是含量吗$/.test(q)&&d.url==='zh/faq/index.html#q-02')score=177;
   if(en&&/^(?:维力维|维力维coq10|维力维coq10capsules)$/.test(q)&&d.url===brandPage)score=177;
   if(q&&/元素力|g202437003905|颗粒|granules|sachet|^49mg(?:\/袋)?$/.test(q)&&d.url===(en?'en/products/yuansuli-30.html':'zh/products/yuansuli-30.html'))score=Math.max(score,180);
   if(!en&&/元素力/.test(q)&&/报告|华测|送检|农残|金属/.test(q)&&d.url==='zh/faq/index.html#q-26')score=229;
   if(!en&&/元素力/.test(q)&&/含量|多少|每袋/.test(q)&&d.url==='zh/faq/index.html#q-03')score=200;
   if(!score)continue;
   const desc=d.kind?d.text:d.h;
   add(d.url,(d.lang==='en'?'EN':'中')+' · '+d.title,desc.slice(0,115)+(desc.length>115?'…':''),score+(d.lang===(en?'en':'zh')?10:0));
  }
 }
 if(unitOnly&&/^(?:49mg(?:\/袋)?|0\.98g(?:\/袋)?|980mg(?:\/袋)?)$/.test(q)){
  add(en?'en/products/yuansuli-30.html':'zh/products/yuansuli-30.html',en?'元素力 · Granules':'元素力产品档案',en?'0.98 g sachet · 49 mg of CoQ10 stated per sachet':'颗粒规格 0.98 g/袋，标示每袋含辅酶 Q10 49 mg',171);
 }
 if(unitOnly&&/^49\.5mg(?:\/粒)?$/.test(q)){
  add(brandPage,en?'维力维 · Capsules':'维力维产品档案',en?'Calculated 49.5 mg per capsule from the label':'按包装规格与标示含量换算，每粒 49.5 mg',185);
 }
 if(unitOnly&&!results.length){
  hits.append(node('p',en?'No label matches this exact value. Check the units and the document type.':'没有标签精确匹配这个数值。请区分标签标示量和单个样品的检验结果。'));
  add(en?'en/reports.html':'zh/reports/index.html',en?'How to check a report':'如何核对检测报告',en?'Reading guide only':'阅读指南，不提供该数值的检验结论',3);
  add(en?'en/labels.html':'zh/labels/units.html',en?'Understanding units':'如何区分规格和标示含量',en?'Reading a label':'阅读标签上的数字和单位',2);
 }else if(!results.length){
  hits.append(node('p',en?'No exact match. Try a filing ID, a brand or an ingredient.':'没有找到匹配结果。试试备案号、品牌名或单个配料名称。'));return;
 }else hits.append(node('p',q?(en?'Results · ':'匹配条目 · ')+results.length:(en?'Browse guides':'浏览中英文资料')));
 results.sort((a,b)=>b.score-a.score);
 for(const r of results){
   const a=node('a');a.href=base+r.url;
   if(r.url.endsWith('.pdf')){a.target='_blank';a.rel='noopener noreferrer'}
   a.append(node('b',r.t),node('small',r.txt));a.onclick=()=>dialog.close();hits.append(a);
 }
}

function open(){showMenu(false);dialog.showModal();term.value='';search();term.focus()}
all('[data-search]').forEach(b=>b.onclick=open);
$('#shut').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){
  showMenu(false);
  if(dialog.open){e.preventDefault();dialog.close()}
  return
 }
 if(document.getElementById('viewer')?.open)return;
 if(dialog.open&&e.target===term&&e.key==='Enter'){e.preventDefault();hits.querySelector('a')?.click()}
 if(!dialog.open&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key==='k'))){e.preventDefault();open()}
});
term.oninput=search;
const headings=all('article h2'),toc=all('aside a');
if(toc.length){
 const scroll=()=>{const chosen=Math.max(0,headings.filter(h=>h.getBoundingClientRect().top<146).length-1);toc.forEach((a,i)=>a.classList.toggle('on',i===chosen))};
 window.addEventListener('scroll',scroll,{passive:true});scroll()
}
for(const t of all('article table')){
 if(t.rows[0]?.cells.length>=3){
  for(const row of t.tBodies[0].rows)for(const cell of row.cells)cell.dataset.title=t.rows[0].cells[cell.cellIndex].textContent;
  t.classList.add('stack');
 }
}
function input(group,id,title,placeholder){
 const el=node('input'),label=node('label',title);
 el.id=id;el.type='search';el.placeholder=placeholder;label.htmlFor=id;
 group.className='filter';group.append(label,el);return el
}
const filters={
 'products/numbers.md':['idfilter','查找包装和资料编号','输入备案号、商标或标准号'],
 'patents/README.md':['patfilter','查找相关专利','输入名称、专利号、证书号或授权年份'],

};
if(filters[page]){
 const table=$('article table'),rows=Array.from(table.tBodies[0].rows),wrap=table.parentNode;
 const box=node('div'),field=input(box,...filters[page]),result=node('small');
 result.setAttribute('aria-live','polite');box.append(result);wrap.before(box);
 field.oninput=()=>{
  let n=0;const q=norm(field.value);
  for(const row of rows){row.hidden=!norm(row.textContent).includes(q);if(!row.hidden)n++}
  wrap.hidden=n===0;result.textContent=n?'显示 '+n+' / '+rows.length+' 条':'没有匹配的记录。请换一个编号或关键词。'
 };field.oninput()
}
document.documentElement.classList.remove('nojs');
})();
