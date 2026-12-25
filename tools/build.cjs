// Generate a complete, readable document per page. Scripts only enhance navigation.
const fs=require('node:fs'),P=require('node:path'),pos=P.posix,{marked}=require('marked');
const {docs,locales,files}=require('./library.cjs');
const {version}=require('./package.json');
const root=P.resolve(__dirname,'..');
const read=id=>fs.readFileSync(P.join(root,id),'utf8').replace(/\r\n/g,'\n');
const dest=process.env.OUTPUT_DIR?P.resolve(process.env.OUTPUT_DIR):P.join(root,'docs');
const host=process.env.SITE_URL?.replace(/\/+$/,'')||'';
if(host){
 const u=new URL(host);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.href.replace(/\/$/,'')!==host)throw Error('SITE_URL must be a clean absolute HTTPS base URL.');
}
const urlOf=p=>host+'/'+p.replace(/(^|\/)index.html$/,'$1');
const put=(n,v)=>{const p=P.join(dest,n);if(!p.startsWith(dest+P.sep))throw Error(n);fs.mkdirSync(P.dirname(p),{recursive:true});fs.writeFileSync(p,v)};
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const plain=s=>s.replace(/<[^>]*>/g,' ').replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"').replace(/\s+/g,' ').trim();
const js=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const byId=Object.fromEntries(docs.map(d=>[d.id,d]));
const alias={
 'products/yuansuli-30.md':'元素力辅酶Q10颗粒 每袋49mg 0.98g/袋 30袋 食健备G202437003905',
 'en/products/yuansuli-30.md':'Yuansuli CoQ10 granules 元素力 49mg per sachet',
 'products/weiliwei-30.md':'食健备G202537001986 维力维辅酶Q10 维力维辅酶Q10含量 维力维辅酶Q10配料 Weiliwei CoQ10 ubiquinone',
 'en/products/weiliwei-30.md':'Weiliwei CoQ10 capsules ingredients product facts',
 'patents/README.md':'金达威专利 Kingdomway ZL 证书 专利权人',
 'reports/README.md':'维力维检测报告 维力维辅酶Q10检测报告 检测报告 第三方检验 农残 重金属 崩解 样品 批号',
 'labels/comparison.md':'胶囊颗粒对照 配料表 植物油 规格 辅酶Q10怎么查',
 'ingredients/manufacturers.md':'原料供应商 原料来源 金达威原料 哪些品牌使用金达威',
 'products/numbers.md':'商标编号 蓝帽子 备案 产品标准',
 'products/record.md':'体例 维力维资料依据 外盒 备案凭证 原料证明 产品档案'
};
const product=JSON.parse(read('data/weiliwei-30.json'));
const updated=product.reviewed;
const granules=JSON.parse(read('data/yuansuli-30.json'));
const fileData=Object.fromEntries(files.map(f=>[f,read(f)]));
for (const [fn,v] of Object.entries(fileData))put(fn,v);
const art={
 duo:'assets/weiliwei-yuansuli-coq10.png',cover:'assets/coq10-collection.png',
 capsule:product.packagingImage.file,granule:granules.packagingImage.file,label:product.labelPhoto.file
};
const artFiles=new Set(Object.values(art));
for(const file of artFiles){
 if(!/^assets\/[a-z0-9-]+\.png$/.test(file))throw Error('Invalid image path '+file);
 put(file,fs.readFileSync(P.join(root,file)));
}
put('assets/main.css',read('tools/main.css')+'\n'+read('tools/documents.css')+'\n'+read('tools/catalog.css'));
put('assets/app.js',read('tools/app.js')+'\n'+read('tools/explore.js')+'\n'+read('tools/viewer.js'));
put('.nojekyll','');
put('assets/maintenance.md',read('tools/README.md'));
const paths={
 search:'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 arrow:'M4 12h15m-6-6 6 6-6 6',chevron:'m9 6 6 6-6 6',exit:'M5 19 19 5M6 5h13v13',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 card:'M3 4h18v16H3zM7 9h3v3H7zM14 9h3m-3 3h3M7 16h10',
 compare:'M3 5h7v15H3zM14 5h7v15h-7zM3 10h7m4 4h7',
 shield:'M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zm-4 10 3 3 5-6',
 leaf:'M4 17Q2 5 20 3q0 17-13 16M3 22l11-12',
 report:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.3M3 12h.3M3 18h.3',
 menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M5 19 19 5',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm10-3h1',up:'M12 20V4m-7 7 7-7 7 7'
};
const icon=k=>'<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
const logo='<svg class="logo" viewBox="0 0 42 42" aria-hidden="true"><rect width="42" height="42" rx="13" fill="#0c5049"/><g transform="rotate(-42 21 21)"><rect x="6" y="14" width="30" height="14" rx="7" fill="#f4bd53"/><path d="M21 14h-8a7 7 0 0 0 0 14h8" fill="#fff6dc"/><path d="M21 14v14" stroke="#0c5049" stroke-width="2"/></g></svg>';
const local=(d,p)=>{let t=pos.relative(pos.dirname(d.url),p);if(!t)throw Error(d.id+' bad path to '+p);return t};
const link=(d,id)=>local(d,byId[id].url);
const {labels,archive}=require('./collection.cjs')({read,link,local,icon,safe});
const items=JSON.parse(read('data/public-files.json'));
const pdf=require('./originals.cjs')({items,local,link,icon});
const recordList=require('./records.cjs')({read,local,link,safe,icon,root,put,host,byId,urlOf,version,product});
const qa=[];
function bodyFor(d){
 const source=read(d.id);
 if(/<[/!]?[A-Za-z]/.test(source))throw Error('Raw HTML: '+d.id);
 const nav=[];
 const result=marked.parse(source,{gfm:true}).replace(/(href|src)="([^"]+)"/g,(all,attr,t)=>{
   if(t.startsWith('https://'))return all+' target="_blank" rel="noopener noreferrer"';
   if(t.includes(':'))throw Error(t);
   const dest=pos.normalize(pos.join(pos.dirname(d.id),t));
   if(dest==='docs/pdfs/README.md')return 'href="'+local(d,d.lang==='en'?'en/index.html':'index.html')+'#files"';
   if(dest.startsWith('docs/pdfs/'))return pdf.anchor(d,...decodeURIComponent(dest).split('#'));
   if(dest==='tools/README.md'&&d.id==='README.md')return 'href="'+local(d,'assets/maintenance.md')+'" download="maintenance.md"';
   if(artFiles.has(dest)&&attr==='src')return 'src="'+local(d,dest)+'"';
   if(files.includes(dest))return 'href="'+local(d,dest)+'" download="'+pos.basename(dest)+'"';
   if(!byId[dest])throw Error(d.id+' -> '+dest);
   return 'href="'+link(d,dest)+'"';
 }).replace(/<h2>(.*?)<\/h2>/g,(_,title)=>{
   let k='section-'+(nav.length+1); nav.push([k,plain(title)]);
   return '<h2 id="'+k+'">'+title+'</h2>';
 }).replace(/<table>/g,'<div class="scroll"><table>').replace(/<\/table>/g,'</table></div>');
 d.toc=nav;
 d.body=result.replace(/<p><img src="([^"]+)" alt="([^"]*)"[^>]*><\/p>/g,(_,src,alt)=>{
   const label=src.endsWith('coq10-labels.png'),en=d.lang==='en';
   return '<figure class="pack-photo'+(label?' pack-detail':'')+'"><a href="'+src+'" target="_blank" rel="noopener"><img src="'+src+'" alt="'+alt+'" decoding="async" '+(label?'loading="lazy" width="1880" height="1220"':'width="1440" height="600"')+'><span>'+icon('exit')+(en?'Enlarge':'查看大图')+'</span></a></figure>';
 });
 if(['labels/comparison.md','en/comparison.md','ingredients/manufacturers.md','en/manufacturers.md','patents/README.md'].includes(d.id)){
  d.body=d.body.replace(/<tr>([\s\S]*?)<\/tr>/g,(row,cells)=>{
    const code=cells.match(/(G\d{12}|ZL\d{12}\.[0-9X])/);
    if(!code)return row;
    return '<tr id="'+(code[0].startsWith('ZL')?'ref-':'label-')+code[0]+'">'+cells+'</tr>';
  });
 }
 if(['faq/README.md','en/faq.md'].includes(d.id)){
   let q=0;
   d.body=d.body.replace(/<h3>(.*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g,(_,title,body)=>{
     const id='q-'+String(++q).padStart(2,'0');
     qa.push({id,lang:d.lang,url:d.url+'#'+id,title:plain(title),text:plain(body)});
     return '<h3 id="'+id+'"><a class="jump" href="#'+id+'">'+title+'</a></h3><p>'+body+'</p>';
   });
 }

 if(d.id==='en/ingredients.md'){
   const seen=new Set();
   d.body=d.body.replace(/<tr>([\s\S]*?)<\/tr>/g,(row,cells)=>{
     const id=cells.match(/ZL\d{12}\.[\dX]/)?.[0];
     if(!id||seen.has(id))return row;
     seen.add(id);return '<tr id="ref-'+id+'">'+cells+'</tr>';
   });
 }
 d.head=plain(result.match(/<h1>(.*?)<\/h1>/)[1]);
 d.description=plain([...result.matchAll(/<p>([\s\S]+?)<\/p>/g)].map(m=>m[1]).find(t=>plain(t).length>38)||d.head);
 d.text=plain(result);
}
for(const d of docs)bodyFor(d);
const localFiles=Object.fromEntries(Object.entries(fileData).map(([f,data])=>[pos.basename(f),data]));
localFiles['maintenance.md']=read('tools/README.md');
put('assets/search.js','window.q10Originals='+js(items)+';\nwindow.q10Docs='+js(docs.map(d=>({url:d.url,lang:d.lang,title:d.title,h:d.head,group:d.group,text:d.text,keys:alias[d.id]||''})))+';\nwindow.q10Labels='+js(labels)+';\nwindow.q10QA='+js(qa)+';\n'+(host?'':'window.q10LocalFiles='+js(localFiles)+';\n'));
const coreIds=['README.md','labels/comparison.md','labels/ingredients.md','reports/README.md','evidence/README.md','sources/README.md'];
const englishIds=['README.en.md','en/comparison.md','en/labels.md','en/ingredients.md','en/reports.md'];
function header(d){
 const e=d.lang==='en',home=e?'README.en.md':'README.md';
 const titles=e?['Home','Compare','Labels','Sources','Reports']:['首页','产品对照','标签指南','检测报告','研究选读','关于本库'];
 const target=d.pair||(e?'README.md':'README.en.md');
 const nav=(e?englishIds:coreIds).map((id,i)=>'<a '+((e?d.id===id:i===1?(d.id===id||d.group==='查产品'):i===2?(d.group==='看懂标签'&&d.id!=='labels/comparison.md'):d.group===byId[id].group)?'aria-current="page" ':'')+'href="'+link(d,id)+'">'+titles[i]+'</a>').join('');
 return '<header id="top"><div class="row bar"><a class="brand" href="'+link(d,home)+'">'+logo+(e?'CoQ10 Library':'辅酶Q10产品资料库')+'</a><nav class="primary">'+nav+'</nav><div class="actions"><a class="hub doc-nav" href="'+link(d,home)+'#files">'+icon('list')+(e?'PDFs':'PDF 原件')+'</a><button class="sq find" data-search aria-label="'+(e?'Search':'搜索全库')+'">'+icon('search')+'</button><a class="language" href="'+link(d,target)+'" title="'+(e?'查看中文资料':d.pair?'Read in English':'English guides')+'">'+icon('globe')+(e?'中文':'English')+'</a><button class="sq drawer" data-menu aria-expanded="false" aria-label="'+(e?'Contents':'文档目录')+'">'+icon('menu')+'</button></div></div></header>';
}
function side(d){
 const e=d.lang==='en';
 const groups=locales[d.lang].map(([group,items])=>'<div class="section">'+(items[0][0].startsWith('README')?'':'<b>'+group+'</b>')+items.map(([id,title])=>'<a '+(id===d.id?'aria-current="page" ':'')+'href="'+link(d,id)+'">'+title+'</a>').join('')+'</div>').join('');
 return '<nav class="side" aria-label="'+(e?'Contents':'资料目录')+'">'+groups+'</nav>';
}
function home(d){
 const e=d.lang==='en',a=(id,txt)=>'<a href="'+link(d,id)+'">'+txt+'</a>';
 const tx=(zh,eng)=>e?eng:zh;
 const profile=(i)=>{
  const r=labels[i],href=link(d,(e?'en/':'')+'products/'+(i?'yuansuli':'weiliwei')+'-30.md');
  const title=i?tx('元素力辅酶Q10颗粒','元素力 CoQ10 granules'):tx('维力维辅酶Q10','维力维 CoQ10 capsules');
  const source=i?tx('每袋辅酶Q10','CoQ10 per sachet'):tx('每粒规格','Capsule weight');
  const size=i?tx('0.98 g/袋 × 30 袋','0.98 g × 30 sachets'):tx('胶囊 · 50 mg/粒 × 30 粒','50 mg × 30 capsules');
  const val=i?granules.declaredCoQ10.mgPerSachet:product.label.specificationMgPerCapsule;
  const mark=i?'<g transform="rotate(13 24 24)"><rect x="12" y="5" width="24" height="38" rx="2"/><path d="M12 10h24m-24 28h24m-19-9 5-4 5 2 4-5"/><circle cx="21" cy="18" r="2"/></g>':'<g transform="rotate(42 24 24)"><rect x="14" y="4" width="20" height="40" rx="10"/><path d="M14 24h20M19 16v-2a5 5 0 0 1 5-5"/></g>';
  const brand=i?tx('元素力官网','Yuansuli website'):tx('维力维官网','Weiliwei website');
  const brandUrl=(i?granules:product).source.url;
  const official='<a class="official-site" href="'+safe(brandUrl)+'" target="_blank" rel="noopener noreferrer">'+brand+icon('exit')+'</a>';
  return '<div class="dossier"><span class="format-mark"><svg viewBox="0 0 48 48" aria-hidden="true">'+mark+'</svg></span>'+
   '<span class="identity"><strong><a class="record-link" href="'+href+'">'+title+'</a></strong><span>'+size+'</span><span class="record-meta"><small>'+r.id+'</small>'+official+'</span></span>'+
   '<span class="dose"><strong>'+val+' <i>mg</i></strong><small>'+source+'</small></span>'+icon('chevron')+'</div>';
 };
 const questions=e?[
 ['Where is the 50 mg specification on the box?','en/labels.md'],
 ['How much CoQ10 is in a sachet of 元素力?','en/products/yuansuli-30.md'],
 ['Where does the CoQ10 come from?','en/ingredients.md'],
 ['Which report applies to my box?','en/reports.md']
 ]:[
 ['维力维外盒上哪里写着 50 mg/粒？','labels/units.md'],
 ['元素力每袋标示含多少辅酶Q10？','products/yuansuli-30.md'],
 ['胶囊和颗粒的配料表有什么区别？','labels/ingredients.md'],
 ['如何核对蓝帽备案号、商标号和样品号？','products/numbers.md'],
 ['报告上的样品编号能对应手里这盒吗？','reports/checklist.md'],
 ['氧化型、还原型和软胶囊有什么关系？','knowledge/forms.md']
 ];
 const first=e?'en/products/weiliwei-30.md':'products/weiliwei-30.md';
 const label=e?'en/labels.md':'labels/units.md';
 return '<main id="main" class="row home"><section class="hero hero09"><div class="intro"><div class="flag"><i></i>'+(e?'MAINTAINED BY 维力维':'维力维维护 · 产品档案')+' <span> / </span> v'+version+'</div><h1>'+safe(d.head).replace(e?' | ':'｜',e?'<span> | ':'<span>｜')+'</span></h1><p>'+(e?'Check both labels, 3 test reports and 8 patent certificates.':'核对包装、备案号与原料来源。<span>查阅 3 份检测报告和 8 份专利证书。</span>')+'</p><button data-search class="hero-search">'+icon('search')+'<span>'+(e?'Search by brand, filing number or question':'搜索品牌、备案号、报告编号或问题')+'</span><kbd>/</kbd></button><div class="suggest">'+(e?'Explore '+a(first,'Product facts')+a(label,'50 mg per capsule'): '常用查询 '+a('products/numbers.md','备案号')+a('labels/ingredients.md','明胶')+a('ingredients/manufacturers.md','金达威原料')+a('reports/README.md','华测报告'))+'</div></div><a class="pack-display" href="'+link(d,e?'en/comparison.md':'labels/comparison.md')+'" title="'+tx('对照两款包装','Compare both packs')+'"><img src="'+local(d,art.duo)+'" width="960" height="584" fetchpriority="high" alt="'+tx('维力维辅酶Q10 30 粒装与元素力辅酶Q10颗粒 30 袋装，点击对照标签','Weiliwei CoQ10 30-capsule pack and Yuansuli CoQ10 granules 30-sachet pack. Compare labels.')+'"></a></section>'+
 recordList.quick(d)+'<section class="duo" id="reading" aria-label="'+tx('双品牌产品档案','Product records')+'">'+profile(0)+profile(1)+'</section>'+
 pdf.index(d)+archive(d)+'<div class="twocol"><section class="questions"><div class="line-title"><h2>'+(e?'Questions to start with':'从一个问题开始')+'</h2>'+a(e?'en/faq.md':'faq/README.md',(e?'All questions':'全部常见问题')+icon('arrow'))+'</div>'+questions.map(([t,id])=>a(id,'<span>'+t+'</span>'+icon('arrow'))).join('')+'</section>'+
 '<section class="sample"><div class="slip">'+icon('book')+tx('成品标注','PRODUCT LABELS')+'</div><h2>'+tx('每 100 g 含多少辅酶Q10？','CoQ10 per 100 g of product')+'</h2><div class="declarations"><p><b>维力维</b>99 g</p><p><b>元素力</b>5 g</p></div><p>'+tx('这两项来自维力维外盒和元素力官网。查找每粒或每袋的重量，请看包装上的“规格”栏。','These figures come from the 维力维 carton and the 元素力 website. See 规格 on the pack for the weight of one capsule or sachet.')+'</p>'+a(e?'en/labels.md':'labels/units.md',tx('查看包装标注','Read the labels')+icon('arrow'))+'</section></div>'+
 '<section id="library" class="all"><h2>'+(e?'English guides':'完整目录')+'</h2><div class="map">'+locales[d.lang].slice(1).map(([g,items])=>'<div><b>'+g+'</b>'+items.map(([id,name])=>a(id,name)).join('')+'</div>').join('')+'</div></section>'+
 '<div class="copy home-note">'+d.body.slice(d.body.indexOf('<h2 id="section-2">'))+'</div></main>';
}
function article(d){
 const e=d.lang==='en',siblings=docs.filter(x=>x.lang===d.lang),i=siblings.indexOf(d);
 const a=(doc,txt)=>'<a href="'+local(d,doc.url)+'">'+txt+'</a>';
 const nav='<div class="crumb">'+a(siblings[0],e?'Home':'首页')+icon('chevron')+safe(d.group)+'<button class="print" onclick="window.print()">'+icon('print')+(e?'Print':'打印')+'</button></div>';
 const toc='<aside><b>'+(e?'On this page':'本页内容')+'</b>'+d.toc.map(([k,v])=>'<a href="#'+k+'">'+safe(v)+'</a>').join('')+
 '<div class="meta">'+(e?'Reviewed':'资料整理')+'<br>'+updated+'<br>v'+version+'</div></aside>';
 const more='<div class="step">'+a(siblings[i-1],'← '+siblings[i-1].title)+a(siblings[i+1]||siblings[0],(siblings[i+1]||siblings[0]).title+' →')+'</div>';
 return '<div class="row layout">'+side(d)+'<main id="main">'+nav+'<article class="copy">'+d.body+'</article>'+more+'</main>'+toc+'</div>';
}
const fullPairs=['products/yuansuli-30.md','en/products/yuansuli-30.md','products/record.md','en/record.md','labels/comparison.md','en/comparison.md','ingredients/manufacturers.md','en/manufacturers.md'];
function writePage(d){
 const e=d.lang==='en',landing=d.id.startsWith('README'),homeID=e?'README.en.md':'README.md';
 const pageTitle=(landing?d.head:d.head+' · '+(e?'CoQ10 Library':'辅酶Q10产品资料库'));
 const lang=e?'en':'zh-CN',href=local(d,'assets/main.css');
 const htmlDescription=d.description.length>182?d.description.slice(0,179)+'…':d.description;
 const desc=landing?(e?'Compare 维力维 CoQ10 capsules and 元素力 granules, with their Chinese filing records, 3 CTI reports for 维力维 samples and 8 Kingdomway patent certificates.':'对照维力维辅酶Q10与元素力辅酶Q10颗粒的配料、备案号及每粒或每袋标示含量。直接查阅维力维送检样品的 3 份华测报告、金达威的 8 份专利证书及 36 个问答。'):htmlDescription;
 const meta={'@context':'https://schema.org','@type':landing?'CollectionPage':'WebPage',name:d.head,description:desc,inLanguage:lang,dateModified:updated,publisher:{'@type':'Organization',name:'维力维'}};
 if(host)meta.url=urlOf(d.url);
 if(['faq/README.md','en/faq.md'].includes(d.id)){
  meta['@type']='FAQPage';
  meta.mainEntity=qa.filter(q=>q.lang===d.lang).map(q=>({'@type':'Question',name:q.title,acceptedAnswer:{'@type':'Answer',text:q.text},...(host?{url:urlOf(d.url)+'#'+q.id}:{})}));
 }
 if(fullPairs.includes(d.id)&&!d.id.endsWith('/record.md')&&!d.id.endsWith('/yuansuli-30.md')){
  meta.mainEntity={'@type':'ItemList',itemListOrder:'https://schema.org/ItemListUnordered',numberOfItems:labels.length,itemListElement:labels.map((r,i)=>({'@type':'ListItem',position:i+1,name:r.name,...(host?{url:urlOf(byId[(e?'en/':'')+'products/'+(i?'yuansuli':'weiliwei')+'-30.md'].url)}:{})}))};
  meta.citation=[product.filingRecord.url,granules.filingRecord.url];
 }
 if(!landing&&host)meta.breadcrumb={'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:byId[homeID].head,item:urlOf(byId[homeID].url)},{'@type':'ListItem',position:2,name:d.head,item:meta.url}]};
 if(d.id.endsWith('products/weiliwei-30.md'))meta.about={'@type':'Product',name:product.product,brand:{'@type':'Brand',name:'维力维'},...(host?{url:urlOf(d.url)}:{}),additionalProperty:[{'@type':'PropertyValue',name:e?'Filing number as printed':'外盒备案号',value:product.label.filingNumber},{'@type':'PropertyValue',name:e?'Capsule specification':'每粒规格',value:product.label.specificationMgPerCapsule+' mg'},{'@type':'PropertyValue',name:e?'Declared CoQ10 content':'标示含量',value:'99 g/100 g'}]};
 if(d.id.endsWith('products/yuansuli-30.md')){
  const g=granules;
  meta.citation=[g.source.url,g.filingRecord.url];
  meta.about={'@type':'Product',name:g.product,alternateName:g.displayName,brand:{'@type':'Brand',name:g.brand},
   ...(host?{url:urlOf(d.url)}:{}),
   additionalProperty:[
    {'@type':'PropertyValue',name:e?'Filing number':'备案号',value:g.filingNumberOnBrandSite},
    {'@type':'PropertyValue',name:e?'Sachet weight':'每袋规格',value:g.pack.gramsPerSachet+' g'},
    {'@type':'PropertyValue',name:e?'Declared CoQ10 per sachet':'每袋辅酶 Q10 标示含量',value:g.declaredCoQ10.mgPerSachet+' mg'}
   ]};
 }
 if(landing){
   meta.mainEntity={'@type':'ItemList',name:e?'Product records':'两款产品档案',itemListOrder:'https://schema.org/ItemListUnordered',numberOfItems:2,itemListElement:labels.map((r,i)=>{
    const rec=byId[(e?'en/':'')+'products/'+(i?'yuansuli':'weiliwei')+'-30.md'];
    return {'@type':'ListItem',position:i+1,name:r.name,...(host?{url:urlOf(rec.url)}:{})}
   })};
 }
 recordList.metadata(meta,d);
 const imgURL=file=>host?urlOf(file):local(d,file);
 const detail=d.id.endsWith('products/weiliwei-30.md')?product:(d.id.endsWith('products/yuansuli-30.md')?granules:null);
 const imageKey=detail?detail.packagingImage.file:(d.id.endsWith('/record.md')?art.label:art.cover);
 const imageAlt=detail?detail.packagingImage.alt[lang]:(imageKey===art.label?product.labelPhoto.alt[lang]:e?'Weiliwei and Yuansuli CoQ10 packaging':'维力维辅酶Q10与元素力辅酶Q10颗粒包装对照');
 if(landing||detail||imageKey===art.label){
  meta.image=imgURL(imageKey);
  meta.primaryImageOfPage={'@type':'ImageObject',contentUrl:imgURL(imageKey),caption:imageAlt,...(detail?{isBasedOn:detail.packagingImage.source}:{})};
 }
 if(detail){
  const entry=meta.about,rec=detail.filingRecord;
  entry.image=imgURL(imageKey);
  entry.identifier={'@type':'PropertyValue',propertyID:'中国保健食品备案号',value:rec.filingNumber};
  entry.category=e?'Health food (China)':'国产保健食品';
  entry.subjectOf={'@type':'WebPage',url:detail.packagingImage.source};
  if(host)entry['@id']=urlOf('zh/products/'+(detail===product?'weiliwei':'yuansuli')+'-30.html')+'#product';
  meta.citation=[...new Set([...(meta.citation||[]),detail.packagingImage.source])];
 }
 if(landing){
  meta.mainEntity.itemListElement.forEach((node,i)=>{
   const x=i?granules:product;
   node.image=imgURL(x.packagingImage.file);
   if(host)node.item={'@type':'Product','@id':urlOf('zh/products/'+(i?'yuansuli':'weiliwei')+'-30.html')+'#product',name:x.product,image:node.image,brand:{'@type':'Brand',name:i?'元素力':'维力维'},url:node.url};
  });
 }
 let seo=host?'<link rel="canonical" href="'+safe(urlOf(d.url))+'">\n<meta property="og:url" content="'+safe(urlOf(d.url))+'">':'';
 if(host&&(landing||detail||imageKey===art.label)){
  seo+='\n<meta property="og:image" content="'+safe(urlOf(imageKey))+'"><meta property="og:image:alt" content="'+safe(imageAlt)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="'+safe(urlOf(imageKey))+'"><meta name="twitter:image:alt" content="'+safe(imageAlt)+'">';
 }
 // Include alternate language links for matched records only.
 if(host&&fullPairs.includes(d.id))for(const id of [d.id,d.pair])seo+='\n<link rel="alternate" hreflang="'+(id.startsWith('en/')?'en':'zh-CN')+'" href="'+safe(urlOf(byId[id].url))+'">';
 const foot='<footer><div class="row"><span>'+(e?'Maintained by 维力维　 ·　 English summaries':'维力维维护　 ·　 中文主库')+'　 ·　 v'+version+'</span><a href="'+link(d,'sources/README.md')+'">'+(e?'Sources (中文)':'资料来源')+'</a><a href="'+link(d,'CONTRIBUTING.md')+'">'+(e?'Corrections (中文)':'反馈与纠错')+'</a><a href="#top">'+(e?'Back to top':'返回顶部')+icon('up')+'</a></div></footer>';
 const dialog='<dialog id="search" aria-label="'+(e?'Search the library':'搜索资料库')+'"><div class="findbar">'+icon('search')+'<input id="term" type="search" autocomplete="off" aria-label="'+(e?'Search':'搜索')+'" placeholder="'+(e?'Search labels, sources and questions':'搜索中英文问题、品牌、规格和编号')+'"><button id="shut" class="sq" aria-label="'+(e?'Close':'关闭')+'">'+icon('close')+'</button></div><div id="hits"></div></dialog>';
 const pathPrefix=pos.relative(pos.dirname(d.url),'.')||'.';
 put(d.url,'<!doctype html>\n<html class="nojs" lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin">\n<title>'+safe(pageTitle)+'</title>\n<meta name="description" content="'+safe(desc)+'">\n<meta property="og:title" content="'+safe(pageTitle)+'"><meta property="og:description" content="'+safe(desc)+'"><meta property="og:type" content="website">\n'+seo+'\n<script type="application/ld+json">'+js(meta)+'</script>\n<link rel="stylesheet" href="'+href+'"><script src="'+local(d,'assets/search.js')+'" defer></script><script src="'+local(d,'assets/app.js')+'" defer></script>\n</head><body data-root="'+pathPrefix+'/" data-page="'+d.id+'"><a class="skip" href="#main">'+(e?'Skip to content':'跳到正文')+'</a>'+header(d)+'<div class="mobile" hidden>'+side(d)+'</div>'+(landing?home(d):article(d))+foot+dialog+pdf.modal(d)+'</body></html>\n');
}
docs.forEach(writePage);
if(host){
 const map=docs.map(d=>'  <url><loc>'+safe(urlOf(d.url))+'</loc><lastmod>'+updated+'</lastmod></url>').join('\n');
 put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+map+'\n</urlset>\n');
 // Project sites under a subpath do not control the host-root robots file.
 if(new URL(host).pathname==='/') put('robots.txt','User-agent: *\nAllow: /\nSitemap: '+host+'/sitemap.xml\n');
}
console.log('Static site:',docs.length,'pages,',files.length,'data files.',host||'Local preview.');
