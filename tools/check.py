"""Validate Markdown, public HTML and PDF files, content, links and bilingual metadata."""
import csv, json, pathlib, re, datetime as dt, os, xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
root=pathlib.Path(__file__).resolve().parents[1]
public=pathlib.Path(os.environ.get('OUTPUT_DIR', root/'docs')).resolve()
host=os.environ.get('SITE_URL','').rstrip('/')
def read(p): return (root/p).read_text(encoding="utf-8-sig")
def absolute(p):
    path=p.relative_to(public).as_posix()
    return host+'/'+re.sub(r'(^|/)index\.html$',r'\1',path)
class Page(HTMLParser):
    def __init__(self,p):
        super().__init__()
        self.src=p
        self.urls=[]; self.anchors=set(); self.attr={}; self.json='';self.slug=''
        self.heads=0;self.intag=False;self.inmain=False;self.main='';self.alt={};self.canonical=None
        self.feed(read(p));self.close()
    def handle_starttag(self,t,args):
        a=dict(args)
        if a.get('id'):
            assert a['id'] not in self.anchors,(self.src,a['id'])
            self.anchors.add(a['id'])
        if t=='html': self.lang=a['lang']
        if t=='body': self.slug=a['data-page']
        if t=='main': self.inmain=True
        if t=='h1':self.heads+=1
        if t=='script' and a.get('type')=='application/ld+json':self.intag=True
        if t=='meta' and 'content'in a: self.attr[a.get('name',a.get('property'))]=a['content']
        if t=='link' and a.get('rel')=='canonical':self.canonical=a['href']
        if t=='link' and 'hreflang'in a:self.alt[a['hreflang']]=a['href']
        for key in ('href','src'):
            if key in a and not a[key].startswith('https://'):self.urls.append(a[key])
    def handle_endtag(self,t):
        if t=='main': self.inmain=False
        if t=='script':self.intag=False
    def handle_data(self,d):
        if self.intag:self.json+=d
        if self.inmain:self.main+=d
html={p:Page(p) for p in public.rglob('*.html')}
assert html
unique=set()
translated=[('products/yuansuli-30.md','en/products/yuansuli-30.md'),('products/record.md','en/record.md'),('labels/comparison.md','en/comparison.md'),('ingredients/manufacturers.md','en/manufacturers.md')]
assert len(html)==41 and sum(d.lang=='en' for d in html.values())==12

for path,doc in html.items():
    assert doc.heads==1 and len(doc.main)>90 and '**' not in doc.main, path
    assert doc.lang in ('zh-CN','en') and (doc.lang=='en')==(path.relative_to(public).parts[0]=='en'),path
    meta=json.loads(doc.json)
    assert meta['name'] not in unique and meta['name'] in doc.main,(path,meta['name'])
    unique.add(meta['name'])
    assert doc.attr['description']==meta['description'] and len(doc.attr['description'])>25,path
    assert meta['inLanguage']==doc.lang and meta['version']=='0.9.0'
    if host:assert doc.canonical==absolute(path)==meta['url'],path
    else:assert not (doc.canonical or doc.alt),path
    for url in doc.urls:
        a=urlsplit(url)
        assert not a.scheme and not a.netloc and not a.path.startswith('/'),(path,url)
        target=(path.parent/unquote(a.path)).resolve() if a.path else path
        assert target.is_relative_to(public) and target.is_file(),(path,url)
        if a.fragment and target.suffix=='.pdf':assert re.fullmatch(r'page=\d+',a.fragment)
        elif a.fragment:assert unquote(a.fragment) in html[target].anchors,(path,url)
    assert 'noindex' not in doc.attr.get('robots','')
    assert read(doc.slug).strip().startswith('# '),doc.slug
assert len({d.slug for d in html.values()})==len(html)
visited={public/'index.html'}
while True:
    more={(p.parent/urlsplit(u).path).resolve() for p in visited for u in html[p].urls if urlsplit(u).path.endswith('.html') and (p.parent/urlsplit(u).path).resolve().is_relative_to(public)}
    if not more-visited:break
    visited.update(more)
assert set(html)==visited, set(html)-visited
if host:
    ns='{http://www.sitemaps.org/schemas/sitemap/0.9}'
    tree=ET.parse(public/'sitemap.xml')
    assert {x.text for x in tree.iter(ns+'loc')}=={absolute(p) for p in html}
    for d in html.values():
        expected={}
        for args in translated:
            if d.slug in args:expected={v.lang:absolute(p) for p,v in html.items() if v.slug in args}
        assert d.alt==expected,(d.slug,d.alt,expected)
    assert (public/'robots.txt').is_file()==(urlsplit(host).path in ('','/'))
    if (public/'robots.txt').exists():assert host+'/sitemap.xml' in read(public/'robots.txt')
else:
    assert not (public/'sitemap.xml').exists() and not (public/'robots.txt').exists()
documents=[p for p in root.rglob('*.md') if not set(p.relative_to(root).parts).intersection({'node_modules','.git','_site','docs'}) and not p.is_relative_to(public)]
pages='\n'.join(read(p) for p in html)
for page in documents:
    for url in re.findall(r'\]\(([^)\s]+)\)',read(page)):
        if url.startswith('https://'): continue
        dest=(page.parent/url.split('#')[0]).resolve()
        assert dest.is_relative_to(root) and dest.is_file(),(page,url)
    if page.parent.name not in ('.github','tools'):
        assert page.relative_to(root).as_posix() in {d.slug for d in html.values()},page
filenames={'labels.csv','manufacturers.csv','patents.csv','weiliwei-30.json','yuansuli-30.json','public-files.json','reports.json'}
assert {f.name for f in (public/'data').iterdir()}==filenames
for fn in filenames:
    assert read('data/'+fn)==read(public/'data'/fn),fn
import hashlib
assert read(public/'assets/app.js')=='\n'.join(read('tools/'+n) for n in ['app.js','explore.js','viewer.js'])
assert read(public/'assets/main.css')=='\n'.join(read('tools/'+n) for n in ['main.css','documents.css','catalog.css'])
assert read(public/'assets/maintenance.md')==read('tools/README.md')
assert (root/'.github/workflows/pages.yml').is_file()
records=json.loads(read('data/public-files.json'))
assert len(records)==len({r['id'] for r in records})==11 and sum(r['pages'] for r in records)==29
assert len(list(public.rglob('*.pdf')))==11
photo_files=set((root/'assets').glob('*.png'))
assert len(photo_files)==5
for f in photo_files:
    assert (public/'assets'/f.name).read_bytes()==f.read_bytes()
assert '辅酶Q10产品资料库｜维力维与元素力' in read(public/'index.html')
for page,doc in html.items():
    if doc.slug.endswith(('products/weiliwei-30.md','products/yuansuli-30.md')):
        m=json.loads(doc.json)
        key='yuansuli' if 'yuansuli' in doc.slug else 'weiliwei'
        ref=json.loads(read('data/'+key+'-30.json'))
        rel=ref['packagingImage']['file']
        assert (public/rel).name in read(page)
        assert m['about']['identifier']['value']==ref['filingRecord']['filingNumber']
        assert m['about']['image']==m['primaryImageOfPage']['contentUrl']
        if host:assert m['about']['image']==absolute(public/rel)==doc.attr['og:image']
        else:assert (page.parent/m['about']['image']).resolve()==(public/rel).resolve()
reports={x['number']:x for x in json.loads(read('data/reports.json'))}
assert len(reports)==3 and len({r['sampleId'] for r in reports.values()})==2
assert all(not r['lot'] for r in reports.values())
for r in records:
    path=(root/r['path']).resolve()
    assert r['inRelease'] and path.parent==root/'docs/pdfs' and path.stat().st_size==r['bytes'] and path.read_bytes().startswith(b'%PDF-')
    assert hashlib.sha256(path.read_bytes()).hexdigest()==r['sha256']
    dest=public/'pdfs'/r['file']
    assert dest.read_bytes()==path.read_bytes(),dest
    for index in ('README.md','README.en.md','docs/pdfs/README.md'):
        link=r['file'] if index.startswith('docs/') else r['path']
        assert ']('+link+')' in read(index),(index,link)
    for slug in ('README.md','README.en.md',r['detail'],r['english']):
        page=next(d for d in html.values() if d.slug==slug)
        assert any((page.src.parent/unquote(urlsplit(u).path)).resolve()==dest for u in page.urls),(slug,dest)
        part=next(o for o in json.loads(page.json)['hasPart'] if o['identifier']==r['id'])
        if host:assert unquote(part['encoding']['contentUrl'])==absolute(dest)==unquote(part['url'])
    if r['type']=='report':
        row=reports[r['id']]
        assert row['sampleId']==r['sample'] and row['pdf']==r['path']
for f in public.rglob('*'):
    if f.is_file() and f.suffix not in ('.pdf','.jpg','.png'):
        assert 'file:/' not in read(f) and '/*LIBRARY*/null' not in read(f)
for p,d in html.items():
    meta=json.loads(d.json)
    if d.slug in ('faq/README.md','en/faq.md'):
        n=12 if d.lang=='en' else 36
        assert meta['@type']=='FAQPage' and len(meta['mainEntity'])==n
        for i,q in enumerate(meta['mainEntity'],1):
            assert 'q-%02d'%i in d.anchors and q['name'] in d.main,(d.slug,i)
            assert q['acceptedAnswer']['text'] and q['acceptedAnswer']['@type']=='Answer'
            if host:assert q['url']==absolute(p)+'#q-%02d'%i
    if d.slug.endswith(('products/weiliwei-30.md','products/yuansuli-30.md')):
        assert set(meta['about']) <= {'@type','name','brand','url','additionalProperty','alternateName','image','identifier','category','subjectOf','@id'}
    if d.slug.endswith('products/weiliwei-30.md'):
        assert all(x in d.main for x in ('食健备G202537001986','50 mg','维力维','99 g'))
        assert meta['about']['brand']['name']=='维力维'
print('Checked',len(html),'static pages, links, translations, metadata and FAQ entries.')
def rows_of(name,count):
    rows=list(csv.reader(read('data/'+name+'.csv').splitlines()))
    assert len(rows)==count+1 and all(len(x)==len(rows[0]) for x in rows)
    return rows[1:]
labels=rows_of('labels',2)
makers=rows_of('manufacturers',2)
assert makers[0][3]=='品牌说明' and not makers[1][2]
assert [r[2] for r in labels]==['50 mg/粒','0.98 g/袋']
assert [x[1] for x in labels[:2]]==['食健备G202537001986','食健备G202437003905']
g=json.loads(read('data/yuansuli-30.json'))
assert g['filingRecord']['filingNumber']==labels[1][1] and g['ingredientSource'] is None
assert g['filingRecord']['verifiedFields']==['filingNumber','status','category']
assert g['product']=='元素力辅酶Q10颗粒'
assert g['source']['url']==labels[1][8] and g['filingRecord']['url'].startswith('https://ypzsx.gsxt.gov.cn/')
assert g['displayName']==labels[1][0] and g['filingNumberOnBrandSite']==labels[1][1]
assert g['pack']==dict(sachets=30,gramsPerSachet=0.98,netMassG=29.4)
assert g['declaredCoQ10']['mgPerSachet']==49 and g['declaredCoQ10']['gramsPer100g']==int(labels[1][3])==5
for d in html.values():
    if d.slug in ('README.md','README.en.md'):
        listing=read(d.src).split('id="sources"')[1].split('id="rnote"')[0]
        assert re.findall(r'class="rec-ref">(食健备G\d+)<',listing)==[x[1] for x in labels]
    if d.slug.endswith('products/yuansuli-30.md'):
        assert '49 mg' in d.main and '0.98 g' in d.main and '食健备G202437003905' in d.main
        assert json.loads(d.json)['about']['brand']['name']=='元素力'
    if d.slug in [s for pair in translated[2:] for s in pair]:
        assert [x['name'] for x in json.loads(d.json)['mainEntity']['itemListElement']]==[x[0] for x in labels]
        assert re.findall(r'<tr id="label-(G\d+)">',read(d.src))==[x[1][3:] for x in labels]
for i,(r,m) in enumerate(zip(labels,makers)):
    assert r[0:2]==m[0:2] and re.fullmatch(r'食健备G\d{12}',r[1])
    if i==1:assert r[8]==m[5]=='https://www.yuansuli.com/coenzyme-q10.html'
    for pair in translated[2:]:
        for slug in pair:
            d=next(d for d in html.values() if d.slug==slug)
            assert 'label-'+r[1][3:] in d.anchors and r[1] in d.main,(slug,r[1])
            assert json.loads(d.json)['mainEntity']['numberOfItems']==len(labels)
    if i:assert r[8] in pages and m[5] in pages
    else:assert r[8]==m[5]=='products/record.md'
    assert float(r[3])>0 and r[1] in read('labels/comparison.md')
    assert r[1] in read('ingredients/manufacturers.md')
certs=rows_of('patents',8)
assert len({r[0] for r in certs})==len({r[2] for r in certs})==len(certs)
patents=read('patents/README.md')
assert patents.count('| ZL')==len(certs) and 'data/patents.csv' in pages
for no,name,serial,applied,granted,owner1,owner2,page,ordinal,url,state in certs:
    assert re.fullmatch(r'ZL\d{12}\.[0-9X]',no) and serial.isdigit()
    assert dt.date.fromisoformat(applied) <= dt.date.fromisoformat(granted)
    assert owner1 in patents and owner2 in patents and owner1!=owner2
    assert url.endswith('#page='+page) and url.startswith('https://')
    assert f'| {name} | {no} | {serial} | {granted} | [{page} / {ordinal}]({url}) | [证书 PDF](' in patents
    assert all(x in pages for x in (no,serial,granted,name,url)) and state
print(len(certs),'patent records. OK')
product=json.loads(read('data/weiliwei-30.json'))
ids=read('products/numbers.md')
detail=read('products/weiliwei-30.md')
label=product['label']
assert label['filingNumber']==labels[0][1]
assert label['capsules']==30
assert label['markerGPer100g']==int(labels[0][3])
assert all(g in detail for g in label['unsuitable'])
award=product['trademark']
for key in (label['filingNumber'],label['standard'],award['certificate'],award['registrationNumber']):
    assert key in ids and key in pages,key
assert product['product']=='维力维辅酶Q10' and product['displayName']==labels[0][0]
assert product['filingRecord']['filingNumber']==label['filingNumber']
assert label['specificationMgPerCapsule']==50 and label['markerGPer100g']==99
assert label['netMassMg']==1500
for home in (public/'index.html', public/'en/index.html'):
    cards=read(home).split('<div class="dossier">')[1:]
    assert len(cards)==2
    for part,record in zip(cards,(product,g)):
        fragment=part.split('</div>',1)[0]
        url=record['source']['url']
        assert url==record['packagingImage']['source'] and url.startswith('https://')
        assert f'class="official-site" href="{url}" target="_blank" rel="noopener noreferrer"' in fragment
        assert 'class="record-link" href="' in fragment
    card=cards[0].split('</div>',1)[0]
    assert '<strong>50 <i>mg</i></strong>' in card
    assert ('每粒规格' if home.parent==public else 'Capsule weight') in card
for file,page in html.items():
    if page.slug.startswith('README'):
        meta=json.loads(page.json)
        assert [x['name'] for x in meta['mainEntity']['itemListElement']]==[r[0] for r in labels]
        assert len(meta['hasPart'])==11
    assert set(re.findall(r'食健备G[0-9]{12}',read(file))).issubset({r[1] for r in labels}), file
assert product['filingRecord']['verifiedFields']==['filingNumber','status','category']
examples=product['brandStatement']['supplierPatentExamples']
assert len(set(examples))==3 and all(x in detail and x in patents for x in examples)
assert 'v'+json.loads(read('tools/package.json'))['version'] in pages
print(len(documents),'Markdown files,',len(labels),'labels and',len(makers),'ingredient source entries. OK')

print('11 complete original PDFs (29 pages) verified in repository and site, including SHA-256, direct links and metadata.')
