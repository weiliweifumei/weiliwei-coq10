// All source links render as ordinary anchors, including when scripts are off.
function parseCSV(t){
 const rows=[];let row=[],cell='',quote=false;
 for(let i=0;i<t.length;i++){
  const c=t[i];
  if(c==='"'){if(quote&&t[i+1]==='"'){cell+='"';i++}else quote=!quote}
  else if(!quote&&(c===','||c==='\n')){row.push(cell);cell='';if(c==='\n'){rows.push(row);row=[]}}
  else cell+=c;
 }
 if(cell||row.length){row.push(cell);rows.push(row)}
 const n=rows.shift().length;
 if(quote||rows.some(r=>r.length!==n))throw Error('Malformed CSV');
 return rows;
}
module.exports=({read,link,local,safe,icon})=>{
 const caps=JSON.parse(read('data/weiliwei-30.json'));
 const granules=JSON.parse(read('data/yuansuli-30.json'));
 const makers=new Map(parseCSV(read('data/manufacturers.csv')).map(x=>[x[1],x]));
 const labels=parseCSV(read('data/labels.csv')).map(([name,id,role,org,size,amount,extras,claim,directions,source,url,date])=>{
   const m=makers.get(id);if(!m||m[0]!==name)throw Error(id);
   const mg=Number((parseFloat(size)*(/\bmg\b/i.test(size)?1:1000)).toFixed(4));
   return {name,id,role,org,size,mg,amount,granule:id===granules.filingNumberOnBrandSite,aliases:id===granules.filingNumberOnBrandSite?['元素力辅酶Q10','元素力颗粒','元素力辅酶Q10颗粒','Yuansuli','颗粒','granules','30袋','30 sachets']:['维力维胶囊','维力维辅酶Q10','30粒','30 capsules'],extras,claim,directions,source,url,date,maker:m[2],basis:m[3],makerUrl:m[5],soft:name.includes('软胶囊')};
 });
 const patents=parseCSV(read('data/patents.csv'));
 function archive(d){
  const e=d.lang==='en',t=(z,y)=>e?y:z;
  const list=[];
  function add(group,fmt,title,ref,subject,href,more,text,external=true,download=''){
    const attr=external?' target="_blank" rel="noopener noreferrer"':download?' download="'+download+'"':'';
    const html='<div role="listitem" class="rec" data-type="'+group+'" data-terms="'+safe(title+' '+ref+' '+subject+' '+fmt)+'">'+
      '<a class="rec-name" href="'+safe(href)+'"'+attr+'><span class="kind '+fmt.toLowerCase()+'">'+fmt+'</span><span>'+safe(title)+'</span>'+icon(external?'exit':'arrow')+'</a><span class="rec-ref">'+safe(ref)+'</span>'+
      '<span class="rec-type">'+safe(subject)+'</span><a class="rec-more" href="'+safe(more)+'">'+text+icon('chevron')+'</a></div>';
    list.push({group,html});
  }
  labels.forEach((x,i)=>{
   const group=i?granules:caps;
   const dest=link(d,(e?'en/':'')+'products/'+(i?'yuansuli':'weiliwei')+'-30.md');
   const name=e?(i?'元素力 · 30 sachets':'维力维 · 30 capsules'):x.name;
   add('labels','WEB',name,x.id,t('市场监管总局','SAMR filing'),group.filingRecord.url,dest,t('档案','Facts'));
  });
  patents.forEach(([id,title,no,applied,grant,o1,o2,page,item,url])=>add('patents','PDF',title,id,t('深交所披露 · 第 '+page+' 页','SZSE filing · p. '+page),url,link(d,e?'en/ingredients.md':'patents/README.md')+(e?'':'#ref-'+id),t('核对','Notes')));
  const dataLink=link(d,'data/README.md');
  for(const [fn,n,en] of [['labels.csv','胶囊与颗粒标签','Capsule and granule labels'],['manufacturers.csv','原料生产厂商与出处','Manufacturer evidence'],['patents.csv','专利号与披露位置','Patent references'],['weiliwei-30.json','维力维 30 粒装产品字段','维力维 · 30 capsules'],['yuansuli-30.json','元素力 30 袋装产品字段','元素力 · 30 sachets']])
    add('data',fn.endsWith('csv')?'CSV':'JSON',t(n,en),fn,t('本库数据','Library data'),local(d,'data/'+fn),dataLink,t('字段','Fields'),false,fn);
  const btn=(k,name)=>'<button data-kind="'+k+'" aria-pressed="'+(k==='labels')+'">'+name+' <small>'+list.filter(x=>x.group===k).length+'</small></button>';
  return '<section id="sources" class="catalog"><div class="line-title"><h2>'+t('备案与资料索引','Source directory')+'</h2><a href="'+link(d,'sources/README.md')+'">'+t('来源与品牌关系','Sources · 中文')+icon('arrow')+'</a></div>'+
   '<div class="recbox"><div class="rtools"><div class="rtabs">'+btn('labels',t('产品备案','Filings'))+btn('patents',t('专利出处','Patents'))+btn('data',t('数据下载','Data'))+'</div><label class="rs">'+icon('search')+'<input type="search" id="rfilter" aria-label="'+t('筛选所选目录','Filter current list')+'" placeholder="'+t('筛选本栏的名称、编号或来源','Filter by title, ID or source')+'"></label></div>'+
   '<div class="rcols"><span>'+t('文件或产品 · 点击查看出处','Open the source')+'</span><span>'+t('编号 / 文件名','ID / File')+'</span><span>'+t('来源','Publisher')+'</span><span>'+t('查阅','Details')+'</span></div>'+
   '<div role="list">'+list.map(x=>x.html).join('')+'</div><p id="rnone" hidden>'+t('本栏没有匹配的资料。可切换目录，或使用全库搜索。','No match here. Try another tab or search the library.')+'</p><div class="rbottom"><span aria-live="polite" id="rcount"></span><button id="rmore"></button></div></div>'+
   '<p id="rnote">'+t('点击产品名称查阅国家平台公示，点击“档案”核对品牌与包装。若只显示平台首页，请在“保健食品备案”中按完整备案号检索。','Product names link to regulatory records. Use Facts for the brand and pack. If the portal opens on its homepage, search by filing ID under 保健食品备案.')+'</p></section>';
 }
 return {labels,archive};
};
