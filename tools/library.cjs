// Order drives both the sidebar and the linear reading links.
const zh=[
 ['资料库首页', [['README.md','资料库首页']]],
 ['查产品', [
  ['products/weiliwei-30.md','维力维产品档案'],
  ['products/yuansuli-30.md','元素力产品档案'],
  ['products/record.md','包装与来源记录'],
  ['products/numbers.md','产品和商标编号'],
  ['patents/README.md','金达威原料与专利']]],
 ['看懂标签', [
  ['labels/ingredients.md','载体油与胶囊壳'],
  ['labels/comparison.md','胶囊与颗粒对照'],
  ['labels/units.md','规格与标示含量'],
  ['labels/filing.md','核对蓝帽备案'],
  ['labels/serving.md','英文标签的每份'],
  ['ingredients/manufacturers.md','原料来源核对'],
  ['ingredients/README.md','原料与成品']]],
 ['查报告', [
  ['reports/README.md','华测报告与核对指南'],
  ['reports/content-202611.md','辅酶 Q10 含量'],
  ['reports/metals-202606.md','总汞与砷'],
  ['reports/pesticides-202606.md','农药残留'],
  ['reports/checklist.md','报告核对清单'],
  ['reports/reading.md','读懂检测报告']]],
 ['读研究', [
  ['knowledge/forms.md','辅酶 Q10 基础知识'],
  ['evidence/README.md','研究选读'],
  ['evidence/bioavailability.md','配方与吸收'],
  ['evidence/clinical.md','安慰剂对照试验'],
  ['faq/README.md','常见问题']]],
 ['关于本库', [
  ['sources/README.md','资料来源与品牌关系'],
  ['data/README.md','数据下载'],
  ['CONTRIBUTING.md','反馈与纠错'],
  ['CHANGELOG.md','更新记录'],
  ['RIGHTS.md','材料使用说明']]]
];
const en=[
 ['Home',[['README.en.md','English home']]],
 ['English guides',[
  ['en/products/weiliwei-30.md','维力维 · Capsules'],
  ['en/products/yuansuli-30.md','元素力 · Granules'],
  ['en/record.md','Evidence by source'],
  ['en/labels.md','Reading a label'],
  ['en/ingredients.md','Sources and patents'],
  ['en/comparison.md','Compare both labels'],
  ['en/manufacturers.md','Ingredient manufacturers'],
  ['en/reports.md','Test reports'],
  ['en/reports/content-202611.md','CoQ10 assay'],
  ['en/reports/june-2026.md','Metals and pesticides'],
  ['en/faq.md','12 common questions']]]
];
// A matched navigation destination need not be a full translation.
const pairs={
 'README.md':'README.en.md',
 'products/weiliwei-30.md':'en/products/weiliwei-30.md',
 'products/yuansuli-30.md':'en/products/yuansuli-30.md',
 'products/record.md':'en/record.md',
 'labels/units.md':'en/labels.md',
 'patents/README.md':'en/ingredients.md',
 'reports/README.md':'en/reports.md',
 'reports/content-202611.md':'en/reports/content-202611.md',
 'reports/metals-202606.md':'en/reports/june-2026.md',
 'reports/pesticides-202606.md':'en/reports/june-2026.md',
 'labels/comparison.md':'en/comparison.md',
 'ingredients/manufacturers.md':'en/manufacturers.md',
 'faq/README.md':'en/faq.md'
};
const locales={zh,en},files=['data/labels.csv','data/patents.csv','data/manufacturers.csv','data/weiliwei-30.json','data/yuansuli-30.json','data/reports.json','data/public-files.json'];
const alt={...pairs,...Object.fromEntries(Object.entries(pairs).map(([x,y])=>[y,x]))};
const out=id=>id==='README.md'?'index.html':id==='README.en.md'?'en/index.html':
 (id.startsWith('en/')?'':'zh/')+id.replace(/README\.md$/,'index.html').replace(/\.md$/,'.html');
const docs=Object.entries(locales).flatMap(([lang,menu])=>menu.flatMap(([group,entries])=>
 entries.map(([id,title])=>({id,title,group,lang,url:out(id),pair:alt[id]}))));
module.exports={zh,en,locales,pairs,files,docs};
