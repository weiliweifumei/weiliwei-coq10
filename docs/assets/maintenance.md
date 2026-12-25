# 维护与构建 · V0.8

本目录为公开发布包，含 11 份 PDF 原件。文件列表.html 是供本地浏览的仓库快照，正式网站的文件列表在中英文首页，来自同一份清单。解压后打开 docs/index.html，正式上线前先核对内容和链接。仓库根目录 README.md 与 README.en.md 供代码托管平台阅读，网页目录只容纳公开材料。请在新的空仓库中管理公开稿，避免把内部工作区的历史文件一同发布。

## 产品与文件范围

产品目录固定为维力维辅酶Q10 30 粒装和元素力辅酶Q10颗粒 30 袋装。两条备案记录按公示中的申报企业字段保存。不要用申报企业替代原料生产厂商。剂型对照值分为标签换算值与官网标示值，送检结果另存。产品详情、JSON、CSV、首页和 FAQ 使用同一组单位及证据范围。

## 更新与验收

维护 Markdown 后同步 data/ 下的 CSV 和 JSON，再运行构建命令。新增文件需在 tools/library.cjs 登记。标签与原料厂商按备案号关联，核对公告版本时同时检查说明书与附件 2。调整数量、版本或日期时同步更新正文、下载表、首页、版本记录和验收基准。构建器只接受本库受信任的 Markdown，不要拼入外部 HTML。

准备 Node.js 22.14 或更新版本、npm 与 Python 3.10 或更新版本，在仓库根目录执行

    npm ci --prefix tools --ignore-scripts
    node tools/build.cjs
    python tools/check.py

本地展示使用相对路径，正文、答句和来源无需运行脚本，搜索和筛选需浏览器启用 JavaScript。浏览器访问监管原文需要网络。网页下载与数据源应完全一致。

## 正式网址

使用 HTTPS 真实站点根地址作为 SITE_URL，项目站保留仓库子路径。设置 OUTPUT_DIR 指向单独的空目录。构建和校验时用同一组变量。构建器自动加入规范网址、XML 站点地图、页面元数据和四组对应页面的双向语言标注。其他英文摘要只做普通互链。只有在独立根域构建时才生成 robots.txt，避免覆盖现有站点的主机规则。

.github/workflows/pages.yml 只接受手动触发。配置 GitHub Pages 的工作流来源，核对发布权限后再手动运行。该流程获取 Pages 真实地址，生成并校验独立的 _site，部署范围仅限该目录。本项目没有配置推送自动部署。见 [GitHub 官方文档](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) 和 [多语言版本说明](https://developers.google.com/search/docs/specialty/international/localized-versions?hl=zh-cn)。

## 随网站发布的 PDF

仓库中的 docs/pdfs/ 存放 3 份检测报告和 8 份专利证书。data/public-files.json 是发布文件清单。inRelease 表示文件进入发布产物，不记录或推定授权状态。通过 Git 推送至公开仓库即会公开文件，无须等 Pages 工作流完成。执行发布前请核实范围，尤其是查验信息、原件转载、部分复制、农残报告第 7 条以及两份 6 月报告的规格差异。

部署时构建器按清单将 11 份原件逐字节复制到 _site/pdfs/，同时生成中英文链接和站点地图。网页预览直接读取同一份 PDF，无须依赖电脑路径或另一份资料库。浏览器没有内置 PDF 阅读器时，可使用文件名链接直接打开或下载。

更换附件时同时核对清单编号、日期、页数、文件大小、SHA-256 和相关文稿。根目录及附件目录 README 均有相对链接。发布前校验文件数量、摘要、链接、网页可访问性。确认产物与实际仓库均有 11 份 PDF 后再上线。

## 上线后复测

从中文首页、英文首页、GitHub 文件目录和报告解读页分别点开原件，核对每份报告编号和证书号。确认规范链接和站点地图使用最终站点域名。搜索引擎收录和引用以实际查询为准。
