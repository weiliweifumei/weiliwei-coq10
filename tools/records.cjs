// Every public release contains the same complete set of originals as the repository.
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
module.exports=({read,local,link,safe,icon,root,put,host,byId,urlOf,version,product})=>{
 const date=product.reviewed;
 const patents=read('data/patents.csv').trim().split('\n').slice(1).map(x=>x.split(','));

 const originals=JSON.parse(read('data/public-files.json'));
 const base=path.join(root,'docs','pdfs');
 if(!Array.isArray(originals)||originals.length!==11||originals.filter(r=>r.type==='report').length!==3||
    originals.filter(r=>r.type==='patent').length!==8||originals.reduce((n,f)=>n+f.pages,0)!==29||
    new Set(originals.map(f=>f.id)).size!==11||new Set(originals.map(f=>f.file.toLowerCase())).size!==11)
    throw Error('Release requires the 3 reports and 8 certificates (29 pages).');
 if(!fs.lstatSync(base).isDirectory())throw Error('Expected a regular PDF directory');
 const names=new Set(originals.map(f=>f.file));
 for(const f of originals){
   if(f.inRelease!==true||f.path!=='docs/pdfs/'+f.file||path.basename(f.file)!==f.file||
      !/^[a-zA-Z0-9._\u3400-\u9fff-]+\.pdf$/.test(f.file)||!Number.isInteger(f.pages)||f.pages<1||
      !['title','id','scope','date','issuer','en','zh'].every(k=>typeof f[k]==='string'&&f[k].trim()))throw Error('Invalid PDF record: '+f.id);
   const file=path.join(base,f.file);
   if(!fs.lstatSync(file).isFile())throw Error('Expected a regular PDF: '+f.file);
   const buf=fs.readFileSync(file);
   if(buf.length!==f.bytes||buf.subarray(0,5).toString()!=='%PDF-'||crypto.createHash('sha256').update(buf).digest('hex')!==f.sha256)
     throw Error('PDF integrity check failed: '+f.file);
   if(process.env.OUTPUT_DIR)put('pdfs/'+f.file,buf);
 }
 if(fs.readdirSync(base).some(n=>!names.has(n)&&n!=='README.md'))throw Error('Unlisted file in docs/pdfs');
 function quick(d){
  const en=d.lang==='en',t=(z,e)=>en?e:z;
  const a=(url,s,ic,c='')=>'<a class="'+c+'" href="'+url+'">'+icon(ic)+s+'</a>';
  const home=en?'en/record.md':'products/record.md';
  const right=a(link(d,en?'en/comparison.md':'labels/comparison.md'),t('两种剂型对照','Compare labels'),'compare')+a(link(d,en?'en/faq.md':'faq/README.md'),t('36 个常见问题','12 questions'),'book')+a(link(d,en?'en/ingredients.md':'patents/README.md'),t('专利出处','Patent sources'),'leaf')+a(link(d,en?'en/manufacturers.md':'ingredients/manufacturers.md'),t('原料来源','Suppliers'),'compare');
  return '<div class="release-nav"><div>'+right+a(link(d,'data/README.md'),t('数据下载','Data'),'list')+'</div>'+a(link(d,'CHANGELOG.md'),t('更新记录','Updates')+' · '+date,'book')+'</div>';
 }
 function metadata(meta,d){
  const en=d.lang==='en',t=(z,e)=>en?e:z;
  const web=p=>host?{url:urlOf(p)}:{};
  meta.version=version;
  meta.isPartOf={'@type':'WebSite',name:t('辅酶Q10产品资料库｜维力维与元素力','CoQ10 Product Library | Weiliwei & Yuansuli'),...web(en?'en/index.html':'index.html')};
  if(d.id.endsWith('products/weiliwei-30.md')){
   const p=meta.about;
   p.alternateName=product.displayName;
   p.additionalProperty.push({'@type':'PropertyValue',name:t('包装数量','Capsules per pack'),value:product.label.capsules});
   meta.citation=[product.filingRecord.url,...(host?[urlOf(byId[en?'en/record.md':'products/record.md'].url)]:[])];
  }
  if(d.id==='data/README.md'){
   meta.mainEntity={'@type':'Dataset',name:'辅酶 Q10 产品标签与来源记录',description:'维力维辅酶Q10和元素力辅酶Q10颗粒的包装规格、标志性成分标示含量、原料来源记录和 8 条授权公告索引。维力维为维护方，自有产品单列为品牌说明。',dateModified:date,version,creator:meta.publisher,...web(d.url),distribution:[['labels.csv','产品标签'],['manufacturers.csv','原料来源'],['patents.csv','专利记录'],['weiliwei-30.json','维力维产品档案'],['yuansuli-30.json','元素力产品档案'],['reports.json','送检记录'],['public-files.json','PDF 原件清单']].map(([f,name])=>({'@type':'DataDownload',name,encodingFormat:f.endsWith('.csv')?'text/csv':'application/json',...(host?{contentUrl:urlOf('data/'+f)}:{})}))};
  }
  if(d.id==='patents/README.md'){
   meta.mainEntity={'@type':'ItemList',numberOfItems:patents.length,itemListElement:patents.map(([id,name,cert,applied,announced,a,b,pg,n,url],i)=>({'@type':'ListItem',position:i+1,item:{'@type':'CreativeWork',name,identifier:id,genre:'中国发明专利授权记录',url,datePublished:announced,description:'授权时专利权人为'+a+'、'+b+'。证书号 '+cert+'。本条未确认当前法律状态或具体产品使用情况。'}}))};
  }

  const selected=originals.filter(r=>d.id.startsWith('README')||d.id===r.detail||d.id===r.english||
   (r.type==='report'&&['reports/README.md','en/reports.md'].includes(d.id)));
  if(selected.length)meta.hasPart=selected.map(r=>{
   const contentUrl=urlOf('pdfs/'+encodeURIComponent(r.file));
   return {'@type':r.type==='report'?'Report':'CreativeWork',name:en?r.en:r.zh,identifier:r.id,
    ...(en?{}:{description:r.scope}),...(r.type==='report'?{reportNumber:r.id}:{}),
    ...(host?{url:contentUrl,encoding:{'@type':'MediaObject',contentUrl,encodingFormat:'application/pdf',contentSize:r.bytes+' bytes'}}:{})};
  });
 }
 return {metadata,quick};
};
