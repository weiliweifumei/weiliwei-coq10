(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const en=document.documentElement.lang==='en',tx=(z,e)=>en?e:z;
const tag=(n,t,cl)=>{const a=document.createElement(n);if(t!==undefined)a.textContent=t;if(cl)a.className=cl;return a};
const data=window.q10Labels;
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/®/g,'').replace(/毫克/g,'mg').replace(/克/g,'g').replace(/coq10/g,'辅酶q10');
const tabs=all('.rtabs button');
if(tabs.length){
 const field=$('#rfilter'),rows=all('.rec'),more=$('#rmore'),notes=$('#rnote');
 const rowData=new Map(rows.filter(r=>r.dataset.type==='labels').map((r,i)=>[r,data[i]]));
 let group='labels',expanded=false;
 const initial=notes.textContent;
 function render(){
  tabs.forEach(t=>t.setAttribute('aria-pressed',t.dataset.kind===group));
  const q=clean(field.value);
  const matched=rows.filter(r=>r.dataset.type===group&&(group==='labels'
    ?window.q10Filter(rowData.get(r),field.value)||(clean(r.dataset.terms).includes(q)&&!/\d\s*(mg|g|%)/.test(q))
    :clean(r.dataset.terms).includes(q)));
  const show=expanded||q?matched:matched.slice(0,6);
  rows.forEach(r=>r.hidden=!show.includes(r));
  $('#rnone').hidden=!!matched.length;
  $('#rcount').textContent=tx('已显示 ','Showing ')+show.length+' / '+matched.length;
  more.hidden=matched.length<=6||!!q;more.textContent=expanded?tx('收起','Show fewer'):tx('展开全部','Show all')+' '+matched.length+' ↓';
  notes.textContent=group==='labels'?initial:group==='data'?tx('两款产品的标签与原料来源可用备案号关联。下载的文件与页面来自同一版资料。','The filing ID links the two tables. See the data notes for field definitions.'):tx('这 8 条均定位到同一份深交所披露文件中的专利清单。若阅读器未自动定位，请查所标页码。','All eight entries link to the same public filing. Go to the indicated page if your viewer ignores the page number.');
 }
 tabs.forEach(t=>t.onclick=()=>{group=t.dataset.kind;field.value='';expanded=false;render()});
 more.onclick=()=>{expanded=!expanded;render();if(!expanded)$('#sources').scrollIntoView()};
 field.oninput=()=>{expanded=false;render()};render();
 const lang=$('.language');lang.onclick=()=>{if(location.hash==='#sources')lang.hash='sources'};
}
const page=document.body.dataset.page;
if(location.hash.startsWith('#label-')){
 const row=document.getElementById(location.hash.slice(1));
 if(row)requestAnimationFrame(()=>row.scrollIntoView({block:'center'}));
}
if(page==='faq/README.md'||page==='en/faq.md'){
 const allq=all('article h3'),container=tag('div',undefined,'filter qfilter'),f=tag('input'),result=tag('small');
 f.type='search';f.id='faqfilter';f.setAttribute('aria-label',tx('筛选问题','Filter questions'));f.placeholder=tx('在问题和答案中搜索，例如 原料、农残','Search questions and answers');
 result.setAttribute('aria-live','polite');container.append(f,result);$('article h1').after(container);
 const filterFAQ=()=>{
  const q=clean(f.value).replace(/农药残留/g,'农残');let n=0;
  for(const h of allq){
   const p=h.nextElementSibling;
   const on=clean(h.textContent+p.textContent).replace(/农药残留/g,'农残').includes(q);
   h.hidden=p.hidden=!on;if(on)n++;
  }
  for(const h2 of all('article h2')){
   let next=h2.nextElementSibling,show=false;
   while(next&&next.tagName!=='H2'){if(next.tagName==='H3'&&!next.hidden){show=true;break}next=next.nextElementSibling}
   h2.hidden=!show;
  }
  result.textContent=n?tx('显示 ','Showing ')+n+' / '+allq.length:tx('未找到对应问答，试试全库搜索。','No matches. Try searching the library.');
 };
 f.oninput=filterFAQ;filterFAQ();
 function locate(){
  if(!location.hash)return;
  const h=document.getElementById(location.hash.slice(1));if(!h)return;
  if(h.hidden){f.value='';filterFAQ()}
  requestAnimationFrame(()=>h.scrollIntoView({block:'start'}))
 }
 window.addEventListener('hashchange',locate);locate();
}
})();
