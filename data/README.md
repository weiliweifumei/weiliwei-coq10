# 数据文件与字段

标签与原料来源两份 CSV 的首条记录采用仓库相对路径 [products/record.md](../products/record.md)，对应维力维的包装与品牌记录。产品外观可对照[维力维官网](https://www.weiliwei.com/coenzyme-q10)。第二条对应[元素力 30 袋装](../products/yuansuli-30.md)，依据[元素力官网](https://www.yuansuli.com/coenzyme-q10.html)。行序仅用于展示。

本库以备案号区分产品记录。下载 CSV 后可用表格软件按 UTF-8 导入，备案号、商标号、专利号等列请按文本读取。资料整理日期与文件签发日期、产品生产日期互相独立。

## 可下载的数据

| 文件 | 每行或每条记录是什么 | 使用时注意 |
| --- | --- | --- |
| [标签 CSV](labels.csv) | 两款产品的规格、每 100 g 标示含量、辅料、标签用语、来源 | 规格保留原单位。标示含量列单位为 g/100 g。每袋或每粒对应的标示量与批次实测须分开记录 |
| [原料来源 CSV](manufacturers.csv) | 两款产品对应的品牌说明及原料来源核对结果 | 证据类型独立成列。空白表示该版文件未列具体名称，不能推断实际供货 |
| [专利 CSV](patents.csv) | 8 项发明的授权时信息和交易所公开清单页码 | 以专利号去重，不推断当前法律状态或产品批次采用情况 |
| [维力维 30 粒装 JSON](weiliwei-30.json) | 包装、备案信息、品牌说明和商标记录 | filingRecord 记录备案号、类别与查询时的状态，备案凭证原件未收录。label.specificationMgPerCapsule 是每粒规格，label.markerGPer100g 是每 100 g 标示含量，原料来源见 brandStatement |
| [元素力 30 袋装 JSON](yuansuli-30.json) | 颗粒规格、标示含量、产品名与官网出处 | filingRecord 记录监管公示字段。0.98 g 为每袋颗粒规格，49 mg 是每袋辅酶 Q10 标示量。原料来源未列明 |

## PDF 目录与检测记录

[原件目录 JSON](public-files.json) 收录 11 份文件的编号、页数和文件校验值。[检测项目 JSON](reports.json) 提供送检记录，生产批号空缺时不自行推断。原件路径相对于仓库根目录，网页中的文件名直接指向 PDF。

## 怎样核对一行？

用同一备案号连接前两份表，从“来源”或“出处”返回原件。先核对文件中的产品名和版本，再查看说明书与技术要求。规格和标示含量分列，保留原标注的单位。

[标签索引](../labels/comparison.md) · [原料来源](../ingredients/manufacturers.md) · [来源与选样](../sources/README.md) · [更正资料](../CONTRIBUTING.md)
