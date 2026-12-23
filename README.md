# Pelican Bicycle

52 个鹈鹕骑自行车动画版本的本地预览与对比入口。原始 HTML 集中放在 `animations/` 文件夹中，入口 `index.html` 保留在项目根目录。

直接打开 `index.html` 即可使用，不需要安装依赖。也可以在目录中运行：

```sh
python3 -m http.server 18777 --bind 127.0.0.1
```

访问 <http://127.0.0.1:18777>。

“全部动画”页面位于 `pages/gallery.html`，可从顶部导航进入，或访问 <http://127.0.0.1:18777/pages/gallery.html>。它在同一页以响应式网格加载全部 52 个动画，每个作品独立播放，并提供原页和放大查看入口。新作品更新目录后也会自动出现在该页面。

独立“质量排名”页面位于 `pages/ranking.html`，集中展示全部作品的名次、评语、创建日期与用量，支持名称和旧名称搜索；筛选后保留全站名次。点击作品可进入单版预览，“用量依据”可展开来源与估算说明。它与首页、总览页共用同一份排名目录，后续更新同步生效。

“模型演进”页面位于 [pages/evolution.html](pages/evolution.html)。按公司浏览全部作品，也可以只看某个模型系列，例如 [Claude Opus](pages/evolution.html#company=Anthropic&series=ClaudeOpus) 或 [GPT Astra](pages/evolution.html#company=OpenAI&series=GPTAstra)。

## 预览与对比

- 左侧选择目标画面 A / B，然后点击版本进行替换。
- 支持单版预览、双版对比、交换位置、同时重新载入，以及前后切换。
- 搜索支持名称匹配；按 `/` 聚焦搜索，按 `Esc` 清空。
- 首页默认对比质量榜第 1 名与第 2 名，随排名更新。默认组合使用干净地址；自选版本和模式保存在带版本标记的地址片段中，刷新或复制地址可保留选择。早期自动保存的 Fable 5.1 / Opus 5 默认链接会迁移到新默认组合；点击“恢复默认”可随时重置。
- 预览框统一为 1000 × 650 的比例，原页在隔离 iframe 中运行，按框内宽高等比缩放并居中；窄屏下上下排列。默认原页视口为 1000 × 650，GPT Astra 6 使用 1000 × 900，GPT Astra 6.2 使用 1000 × 760，以完整容纳标题、画面及底部控件。首页、总览页和演进页共用 `assets/js/preview.js` 的适配配置。
- 重播代表同时重新载入，不保证不同实现的动画逐帧同步。
- 预览只加载当前可见的 1–2 个作品；单版模式移除第二个预览以减少动画开销。

点击“原页”可在新标签打开未经包装的作品。部分作品存在自己的固定尺寸或外部字体，最终表现以原页为准。

## 模型演进

- 公司与系列直接取自统一文件名的前两段，保留完整版本后缀。默认展示收录作品最多的公司。公司或系列仅有一部作品时，显示单版预览。
- 时间线按动画创建日期从早到晚排列，同日作品按名称自然排序。图中各版本等距排列，日期仅表示作品创建时间。不同系列可以并列展示，评分只描述收录的动画。
- 选择综合分、动作、画面或细节查看走势。宽屏显示折线，窄屏显示条形图。默认对比首尾两部，点选图中版本切换 B，点选 A 则交换两部。两侧名称下拉框可以任选版本。
- 可以同时重播、进入单版预览或在首页放大对比。切换公司、系列、指标或作品后，复制地址可分享当前选择。

## 目录结构

```text
index.html                  预览与对比入口
README.md                   项目说明
animations/                 52 个原始动画
pages/                      全部动画、质量排名与模型演进页面
assets/css/                 页面样式
assets/js/                  页面交互与用量展示脚本
data/                       原始创建日期与汇率快照
data/generated/             页面读取的版本目录和用量数据
data/raw/                   本地 CSV 导出及本机临时文件（不上传）
scripts/                    目录与用量数据生成脚本
```

Git 元数据仍在隐藏的 `.git/` 目录。根目录仅保留 `index.html` 和 `README.md` 两个文件。

## 统一命名

文件名与页面显示名称统一为 `公司名-模型名-版本号.html`，例如 `OpenAI-GPTSolPro-5.6.html`、`Anthropic-ClaudeFable-5.1.html`。页面显示文件名去掉 `.html` 后的名称；原页浏览器标题也使用同一名称。型号中的系列和变体保留在模型名中，Kimi 的版本沿用 K3。

Amazon、Poolside、Mistral 的具体模型和版本，以及 IBM Granite、NVIDIA Nemotron、Google Gemini Helium 的版本未在原始资料中注明，暂用 `Unknown`，不根据当前产品列表推断作品使用的版本。SpaceBunny 的公司和版本同样未注明，使用 `Unknown-SpaceBunny-Unknown.html`。补全后需同步创建日期、用量映射和别名。

`data/animation-aliases.json` 保存旧文件名到新文件名的映射，供旧预览链接和旧名称搜索使用。直接指向原始 HTML 文件的链接需采用新路径。

公司归属参考：[ZhipuAI / Z.ai](https://z.ai/company)、[Huawei OpenPangu](https://www.huawei.com/cn/news/2026/7/openpangu)、[Xiaomi MiMo](https://platform.xiaomimimo.com/docs/en-US/news/v2.5-tts-release)。具体版本以原文件名和已确认的 CSV 对应关系为准。

## 质量排名与更新流程

首页版本库、前后切换、全部动画页和独立排名页统一按 `data/quality-ranking.json` 的质量名次展示。每个作品显示名次与简短评语，排名页同时展示综合分与三项评分，演进页按创建日期排列并保留全站名次；搜索筛选保留全站名次。排名是针对当前作品的主观视觉评审，不代表模型整体能力；费用和 Token 不参与排名。

每次更新发布前复核全榜；新增、修改或删除动画后必须重新横向评审并更新排名。评分口径固定为动作自然度 40%、画面表现 40%、细节完成度 20%，每项 0–10 分、以 0.5 分为档：

- 动作：身体、腿、脚、踏板和车轮是否持续配合；观察屈伸、漂移、错位与循环稳定性。
- 画面：角色辨识、鸟车比例、构图、色彩与场景层次；简洁风格本身不扣分。
- 细节：羽毛、表情、配饰、车体和环境细节是否协调、完成，元素数量本身不等于高分。

0 分表示未呈现该项，1–3 分有严重缺陷，4–6 分可辨但问题明显，7–8 分完成且协调，9–10 分精细且稳定。综合分 = 动作 × 4 + 画面 × 4 + 细节 × 2。按综合分降序；同分依次比较动作、画面、细节，三项仍相同则保留原有相对顺序。评分是人工视觉判断，小分差不表示显著优劣，脚本只检查计算和顺序。

先以 1000 × 650 预览横向比较，再对疑点放大、观察不同运动相位，并核验完整原页。原页需要滚动的内容，不因固定预览高度未展示就判为漏画或结构缺失；正常的整组穿场也不等于部件漂移。纯费用或文档更新如不影响展示质量，可经复核保留顺序。

1. 在浏览器中查看全部作品；对变化作品及相邻名次重点比较，观察多个动画帧，复查脚踏衔接、车轮分离、主体漂移与裁切。不能用模型名、代码量或技术标签替代视觉评审。
2. 更新 `data/quality-ranking.json`：完整列出所有作品，名次从 1 连续且不重复，每条包含 `file`、`rank`、`reason`、当前作品内容的 `sha256`，以及 `scores` 中的 `motion`、`visual`、`detail` 三项分数。启用评分时全榜均须填写，名次必须符合上述计算规则。更新 `reviewedAt`（Europe/Berlin 自然日期）。顺序可以保持，但必须经过复评。哈希仅用于检测修改，不是自动评分。
3. 生成目录，同步更新首页、总览页、排名页和演进页的目录及用量缓存版本；动画数量变化时更新静态计数和 README。新增作品还需维护创建日期、用量及汇率。
4. 运行校验并检查全站排名、默认前两名、搜索、前后切换、公司时间线、版本对比和手机展示。提交后、合并前必须通过 GitHub 的 `Validate animation ranking` 检查，再合并发布并验证线上内容。

质量评审由更新者执行。脚本会拒绝未评审的新作品、内容与评审哈希不符的作品、缺项、重复或不连续名次，以及过期的生成目录；它不会自动判断美术和动作质量，也不能验证评审者是否实际观看。动画编辑约定另见 `animations/AGENTS.md`。

## 添加作品

按上述命名规则将新的 `.html` 作品放到 `animations/` 文件夹，完成上述全榜复评，然后执行：

```sh
python3 scripts/update-catalog.py
python3 scripts/update-catalog.py --check
python3 -m unittest discover -s scripts -p 'test_*.py'
node --test scripts/test_*.mjs
```

刷新入口即可看到新版本。`data/generated/models.js` 是生成的文件，名称直接取自文件名，不代表对模型身份或能力的验证。

## Token 与费用标注

仅提供数量级的 Token 用量保留 `tokensTotal: null`，并以 `tokensApproximation: "million-scale"` 标注；页面显示“千 K 级”（即百万级 Token），不推定确切数量或上下限。Fable 5.2 的费用按用户提供的约 10 USD 标记为估算，使用 2026-11-16 的 ECB 汇率折合约 ¥66.67，保留美元概数和估算说明。

全站用量按各作品的原始创建日期，从本地两份 CSV 匹配该模型当天的 Token 和 Usage。Token 使用 K（1 K = 1,000 tokens），保留最多两位小数。页面同时显示创建日期。CSV 记录是模型当天的用量，可能包含当天其他请求。用户直接提供的本动画用量保存在 `data/usage-overrides.json`，按文件名和创建日期覆盖 CSV 值，页面单独注明来源，重新生成时也会保留。美元金额填写 `totalUsage`，人民币原价填写 `totalUsageRmb`，两者择一。人民币原价直接展示。估算记录设置 `estimated: true` 并在 `note` 中保留估算依据；页面将 Token 和费用标为估算，注明非实际账单。

原始文件创建日期按 Europe/Berlin 时区从 macOS `st_birthtime` 提取并固定在 `data/animation-dates.json`。重新克隆、复制或修改文件不会改变统计日期。导入兼容 `date__day` 和 `date__hour`：小时记录先按 CSV 中的自然日期、模型求和，再与创建日期匹配；不混合新旧导出。源文件未提供时区转换信息，因此沿用源时间戳中的日期。添加作品时需将其原始创建日期补入该文件，不能用克隆日期代替。

已确认 CSV 的 Usage 原始币种是 USD。费用根据 `data/fx-rates.json` 保存的 ECB 汇率换算为人民币：`RMB = USD × (每欧元人民币 / 每欧元美元)`。优先使用创建当天的汇率；当天尚未公布或休市时使用此前最近的汇率，超过七天则要求更新汇率快照。快照保留 2026-09-16 汇率供原有作品使用，现已补入 2026-09-23 当日汇率（1 EUR = 1.1411 USD = 7.6538 CNY），供 9 月 23 日作品使用；9 月 29 日作品使用当日汇率（1 EUR = 1.1355 USD = 7.6117 CNY）。参考来源：https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml 。

```sh
python3 scripts/update-usage.py
```

当前使用两份文件名带 `(1)` 的新版小时 CSV。默认来源固定在 `data/usage-sources.json`，对应文件放入 `data/raw/`；下次替换导出时更新这个配置，也可通过 `--tokens` 和 `--usage` 显式指定文件路径。同一模型同一小时（或同一天）的重复源记录会报错，避免重复计数。

脚本按“创建日期＋CSV 模型名称”精确取值，通过 `MODEL_MAP` 显式对应作品。已确认的别名也计入统计：DeepSeek-DeepSeekFlash-4.1 → DeepSeek V4.1 Flash、ByteDance-SeedTurbo-2.1 → Seed 2.1 Turbo、Tencent-HunyuanPreview-4 → Hy4 preview、OpenAI-GPTSolPro-5.6 → GPT-5.6 Sol Pro、OpenAI-GPTAstra-6 → GPT-6 Astra。Sol Pro 的记录不与普通 Sol 混合。

缺失的 Token 或 Usage 分别保留为空，页面显示“暂无数据”；不使用 `Other` 补足，也不把缺失记录当作 0；明确为零的费用显示“免费（¥0.00）”。汇率和费用以十进制计算；人民币显示为参考折算值，最多四位小数。卡片保留原始美元金额、实际采用的汇率和汇率日期，悬停数字可查看精确值。数据快照 `data/generated/usage-data.js` 包含对应作品的统计、来源、创建日期和换算依据；原始 CSV 保存在 `data/raw/`，继续留在本机并由该目录的 `.gitignore` 排除。新作品、CSV 或汇率快照更新后，请重新运行该脚本。
