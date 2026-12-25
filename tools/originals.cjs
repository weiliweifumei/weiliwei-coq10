// The index and its links are static. In-page preview and filtering are optional.
const pos=require('node:path').posix;
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const clean=s=>s.normalize('NFKC').replace(/[^a-z0-9\u3400-\u9fff]/gi,'').toLowerCase();
module.exports=({items,local,link,icon})=>{
  const byPath=new Map(items.map(x=>[x.path,x]));
  function anchor(d,p,fragment){
    const rec=byPath.get(p);
    if(!rec || (fragment&&!/^page=\d+$/.test(fragment)))throw Error('Unknown PDF '+p);
    const page=fragment?Number(fragment.slice(5)):1;
    if(page<1||page>rec.pages)throw Error('Page out of bounds '+p);
    return 'class="primary-pdf" data-original="'+rec.id+'" href="'+local(d,p.slice(5))+(fragment?'#'+fragment:'')+'" target="_blank" rel="noopener noreferrer"';
  }
  const eye='<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M2 12q10-16 20 0-10 16-20 0z"/><circle cx="12" cy="12" r="3.5"/></svg>';
  function index(d){
    const e=d.lang==='en',tx=(z,y)=>e?y:z;
    const rows=items.map((r,i)=>{
      const report=r.type==='report',nr=r.id,file=pos.basename(r.path);
      const display=e?r.en+'.pdf':report?r.zh+'.pdf':'金达威 · '+r.short+' 专利证书.pdf';
      const caption=report?r.sample:tx('证书号 ','Cert. ')+r.certificate;
      const title=escape(r.zh+' · '+nr+' · '+caption);
      const search=clean([r.id,r.sample,r.certificate,file,r.zh,r.en,r.date,i===0?"99.9 含量报告":"",r.short,report?'华测 CTI 检测报告 '+(i===1?'总汞 砷':'')+(i===2?'农残 200 200项农残':''):'金达威 Kingdomway 专利 证书'].join(' '));
      const detail=link(d,e?r.english:r.detail)+(report?'':'#ref-'+nr);
      const status=report?'<span class="caution">'+[tx('样品实测','Sample'),tx('规格待核','Check size'),tx('用途受限','Restricted')][i]+'</span>':'';
      const date=report?tx('批准日期','Report approved'):tx('授权公告日','Grant date');
      return '<div role="listitem" class="original" id="file-'+nr+'" data-kind="'+r.type+'" data-words="'+escape(search)+'">'+
      '<div class="fname"><span class="docmark" aria-hidden="true">PDF</span><div><a '+anchor(d,r.path)+' title="'+title+'" aria-label="'+title+' PDF">'+escape(display)+'</a>'+status+'</div></div>'+
      '<div class="ids"><span>'+nr+'</span><small>'+caption+'</small></div>'+
      '<time title="'+date+'">'+r.date+'</time><span class="npg">'+r.pages+tx(' 页',r.pages===1?' page':' pages')+'</span>'+
      '<div class="fops"><button class="view" data-view="'+nr+'" aria-label="'+tx('预览 ','Preview ')+title+'">'+eye+tx('预览','Preview')+'</button><a href="'+detail+'" aria-label="'+tx('解读 ','Notes for ')+title+'">'+tx('解读','Notes')+icon('chevron')+'</a></div></div>';
    }).join('\n');
    const tab=(value,title,num)=>'<button type="button" aria-pressed="'+(value==='all')+'" data-tab="'+value+'">'+title+'<span>'+num+'</span></button>';
    return '<section class="archive" id="files" aria-labelledby="fileTitle"><div class="file-head"><h2 id="fileTitle">'+tx('PDF 原件目录','Original PDFs')+'</h2><a class="go-read" href="#sources">'+icon('book')+tx('备案与资料索引','Filings and sources')+icon('arrow')+'</a></div>'+
    '<div class="fbox"><div class="fbar"><div class="file-tabs" role="group" aria-label="'+tx('文件类别','Document type')+'">'+tab('all',tx('全部','All'),items.length)+tab('report',tx('检测报告','Reports'),3)+tab('patent',tx('专利证书','Patents'),8)+'</div>'+
    '<label class="file-query">'+icon('search')+'<input autocomplete="off" id="fileq" type="search" placeholder="'+tx('输入文件名、样品号或证书号','Filter by name, sample or ID')+'" aria-label="'+tx('筛选文件','Filter files')+'"></label></div>'+
    '<div class="flegend"><span>'+tx('文件名 · 点击打开 PDF','File · Open original PDF')+'</span><span>'+tx('报告编号 / 专利号','Report / patent ID')+'</span><span>'+tx('批准 / 授权日期','Approval / grant')+'</span><span>'+tx('页数','Length')+'</span><span>'+tx('查看方式','Explore')+'</span></div>'+
    '<div class="originals" role="list">'+rows+'</div><p class="no-match" hidden>'+tx('未找到匹配文件。请检查编号，或切换到全部。','No matching file. Check the ID or switch to All.')+'</p>'+
    '<div class="fend"><span id="filecount" aria-live="polite">'+tx('11 份文件 · 29 页','11 files · 29 pages')+'</span><span>'+tx('点击文件名打开完整 PDF，使用范围见原件声明','Open the full PDF by name. See each document for use restrictions.')+'</span></div></div>'+
    '<p class="limitations">'+tx('三份华测报告仅对应维力维辅酶Q10的两个送检样品。两份 6 月报告的规格待核对，农残报告 PDF 第 12 页（报告内页第 11 页）另有限定用途。专利证书记录授权时的权属，不能确认某批原料采用的具体技术。','All three reports concern two samples of 维力维 capsules only. Check the pack size in the June reports and the restrictions on PDF page 12 of the pesticide record. Patent certificates show ownership at grant. They cannot identify the process used for a particular lot.')+'</p></section>';
  }
  function modal(d){
   const tx=(z,y)=>d.lang==='en'?y:z;
   const btn=(id,label,content)=>'<button id="'+id+'" aria-label="'+label+'" title="'+label+'">'+content+'</button>';
   return '<dialog id="viewer" aria-labelledby="docTitle"><div class="sheetbar"><div><b id="docTitle"></b><small id="docRef"></small></div><a class="doc-open" id="originalFile" target="_blank" rel="noopener noreferrer">'+tx('打开 PDF','Open PDF')+icon('exit')+'</a>'+btn('closeViewer',tx('关闭预览','Close preview'),icon('close'))+'</div>'+
    '<iframe id="pdfFrame" title="'+tx('完整 PDF','PDF reader')+'"></iframe><div class="pdfhelp">'+tx('如果浏览器无法预览，请点右上角的“打开 PDF”。','If the preview is blank, use Open PDF above.')+'</div></dialog>';
  }
  return {index,modal,anchor};
};
