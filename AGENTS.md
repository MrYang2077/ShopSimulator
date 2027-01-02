# 开店模拟器 · 项目指南与变更记录

**工作目录**　`D:\ShopSimulator`。正式开发只改 [本仓库](./)，正式需求只维护 [docs/requirements.xlsx](docs/requirements.xlsx)。C 盘恢复版、F 盘旧工程、历史归档内的工程及表格仅供追溯。若工具默认指向 F 盘，请用下文的本地命令。

**每次变更都要留痕**　修改游戏、文案、美术、平衡、需求表、测试、工具或文档后，在本文件末尾追加一条记录，一次独立任务一条。写明改动原因、玩家可见效果、文件或需求编号、存档影响、实际验证及未完成事项。只读查询和试玩不用登记。旧记录保留，纠错另加一条。如果本文件的项目概况发生变化，同步修订对应段落。

**每次完成修改都要推送 GitHub**　用户已授权。每次完成代码、文档、需求表或其他项目修改后，按下文验证并登记，提交本次改动，推送至 `origin/main`（`git@github.com:MrYang2077/ShopSimulator.git`），核对远端提交后再交付。无需每次重新询问。用户另有指示时按当次要求执行。

**给下一个 AI**　只要求接手时，读到第一条分隔线即可，一句话确认，不扫描工程、不跑测试、不改文件。有具体任务时先看末尾最近的记录，再按需要读 [简短交接](docs/handoff.md) 的模块索引。不要整读地图数据、生成的 HTML、Play.ts 或旧聊天。先用 `node scripts/project.cjs 检查` 查看上次记录后的变化，保护用户和其他人的未完成修改。只为本次任务的变动负责。

**游戏现状**　V0.16 本机恢复工程，第一期从选址到签约，第二期到确认剪彩并保存开业记录，第三期（上）已实现单店正式营业闭环（3D 实时轻挂机迎客、真实口碑复购与具体差评、外卖平台抽佣/满减/推广、达人探店与假流量、合同周期交租/月薪/日耗水电账期、日结手账、自动补货、经营突发事件、市场竞品动态、营业中挂牌转让与回本里程碑）。新玩家首局限定津口老街，按 12 步首店课堂引导至开门营业。首店成功开门或已有有效旧档后，新局可选 6 张地图，另保留 2 张旧地图读档。54 个品类、384 款餐品。星港会展城有四层星港汇商场，建筑占全图约 17.69%，室内外共用同一套铺面和中庭图形，共 384 铺（96 个餐饮铺位、288 个固定商业铺），点街区商场地块进入可缩放的室内楼层地图，放大街区可点标注的首层铺位。双层铺左侧 1F/2F 切换，120㎡ 起可选按位多轮取餐的烤肉、火锅或综合自助，或选按桌分批上菜的酒席。装修有独立房间分类，堂食店支持门口候位、按桌型叫号与餐后收桌。员工按班次进出店，同桌顾客分别走位，桌面随订单与上菜进度变化。58 统一套餐参考价、首日需求预测、租约续签与经营风险处理。玩家快进复用实时营业，突发事件暂停处理。第三期（下）分店扩张与多店巡店尚未开发。以用户新指令为准。

---

## 在哪里玩

先在仓库根目录执行 `node scripts/build.cjs` 和 `node scripts/demos.cjs`。本地生成以下页面，Git 仓库不跟踪生成文件。

| 想做什么 | 打开这里 | 进度 |
| --- | --- | --- |
| 正式新开局或续玩 | [dist/index.html](dist/index.html) | 保存在当前浏览器 |
| 直接看顾客进店、制作送餐及外带取餐 | [dist/service.html](dist/service.html) | 演示，刷新还原 |
| 直接看已装修店铺 | [dist/shop.html](dist/shop.html) | 演示，刷新还原 |
| 自由摆放家具 | [dist/room.html](dist/room.html) | 演示，刷新还原 |
| 查看转让铺、招人和费用 | [dist/demo.html](dist/demo.html) | 演示，刷新还原 |
| 规则和实机图 | [使用说明](docs/guide.md) · [实机图与图解](docs/screenshots/) | 旧截图只供对照 |

**旧存档请先看这里**　浏览器存档键前缀为 `street-v10-`。本地 HTML 换盘、换路径或换浏览器后，旧进度可能不会一起显示。使用原浏览器配置和原路径的文件继续旧进度。不要清空浏览器数据或用自动化测试覆盖玩家存档。源码 ZIP 不包含浏览器进度。原 D 盘中文目录保留旧试玩文件供续玩。新正式版固定使用 dist/index.html。

## 玩法与实现约定

- **选址和签约**　地图阶段不提供选品。邻铺议价只引用玩家查过且在 100 米内的铺面，已谈妥的按房东同意价。保留蹲点方向、时段、节假日和赶集日差异。签约后进入店内，回街区优先定位自己的铺子。
- **店内与装修**　温馨漫画风，底部保留选品、菜单、装修、招聘、开业。轻提示和局部弹窗优先。按真实轮廓、门位和面积摆放，网格半米，凹口不立高墙。草图与竣工布局分开保存。非法位置允许预览和旋转，禁止落地。改家具要核对四向外观、缩略图、俯视图、碰撞、吸附、施工费、通行和座位。空吧台不提供制作工位，无出餐台时可作为取餐点。立体装修标明员工与顾客站位，包厢任一入口通向前厅即开放六座。自动装修按真实铺形试排四种格局，以员工与顾客实际可走路线筛选。风格页可单换配色或重排整店，自动草图支持查看动线。已完工物件移位免费，净拆除自购物件在确认时按 45% 回收。保留旧档清理洗手间的兼容逻辑。
- **菜单和技术费**　不设学技术页面。开业技术费按已上架品类去重，剪彩时一次结算。已有技术和有效加盟主营免收。每个品类原有菜单槽位 0–2 固定，新菜往后追加。核对用料、渠道、套餐、保质期、库存、到货和成本。其他开业硬性条件满足后才提示备料，手动采购始终可用。
- **营业画面**　37 与 45 共用等距正交投影，人物、家具按纵深绘制。顾客和员工使用 18 的前厅、员工通行网格。人物与排队仅表现营业事件，动画暂停、跳过、读档、换班不能再记一次收入或扣一次食材。顾客排队按单保存耐心，日结的见长队离开和中途弃排已包含在 queueLost。剪彩后团队保留招聘、排班和证照，跨范围上新需增补许可。开业活动不再新增，保留已生效优惠与预售。自然打烊由末班人员完成收尾，未成交不计收入，提前快进成交单独标记。营业时达人核查随正常时钟推进。自动补货按目标扣除库存、在途和预付份数，分温区按整包缩量，日结现金含补货实付。库存、配方、采购仍按份，18 的 shopMl 按原料折算每份占用，ee、u3、R4 的容量、已用和到货后占用都用升。勿把占用体积写回存档数量。
- **人员和时间**　店长在店与实际上班分开判断。员工按到岗、离职和小时排班显示。检查跨午夜、周日到周一、员工休息日和旧排班兼容。茶饮类店铺可兼岗，混合热食品类仍需对应设备。办证和施工可以并行，时间表从实际进度计算。
- **需求表**　仅在docs/requirements.xlsx维护“一期 选址与签约”和“二期 选品与开业筹备”。按表开发时先核对条目，完成并验证后标记原行，日志写明工作表和编号。保留现有格式和公式，不把计划或部分完成写成已完成。历史表仅在本机旧版备份内。
- **声音**　原声音轨放在 `cocos/assets/resources/audio`，保留同名 .meta。共享混音与设置见 53-ShopAudio，浏览器经 build 内嵌，小游戏经 Qinghe 加载。音量偏好使用独立键 `street-v10-audio-v1`，不要把播放状态写进经营存档。
- **兼容性**　主工程是本机恢复版，编号 JS 共用作用域。改 `src` 源码或模板，构建会覆盖 `dist/*.html` 中的试玩文件和 `cocos/assets/scripts/Play.ts`。测试以演示或隔离浏览器进行。网页验证、Cocos 构建、抖音真机结果分开说明。

## 快速定位

| 工作 | 文件 |
| --- | --- |
| 地图与市场、一期交互 | src/01–14、24–31、47-Venues、49-MallArt、50-MallMap（商场地图、楼层与大店模式）、59-Starport（会展城路网与地块） |
| 选品、加盟、菜单、经营条件与技术费 | 15–18、22、23、34、41 |
| 房间、交接、家具、街景与店内交互 | 18–20、32、35–38、42、52-AutoFit |
| 正式营业、突发事件、顾客与骑手路线、日结和转让 | 43–46、54-Buffet、55-FrontQueue、56-FloorService、57-TableFood，前厅网格见 18，班表见 37、39 |
| 招聘、兼岗、排班与筹备时间 | 08、21、33、39、40 |
| 首店课堂与解锁 | 10、20、21、24、31、38、43、51-FirstShop，回归见 tests/shop-update.cjs |
| 网页入口、存档与演示 | 31、90、web/template.html、scripts/build.cjs、scripts/demos.cjs |

## 如何发布与记录

在 PowerShell 中进入项目根目录，使用 Node.js 20。参数中的尖括号是待替换内容。

```powershell
Set-Location -LiteralPath 'D:\ShopSimulator'
node scripts/project.cjs 检查
```

完成游戏修改时，以下命令会构建主工程、生成演示、运行五组回归、核对 dist 下的五个试玩文件，然后在本文件末尾追加时间、说明、验证结果和变化文件。

```powershell
node scripts/project.cjs 发布 "<改动和原因>" "<涉及需求、存档影响、实际试玩、未验证项>"
```

仅改表格或资料、未发布的阶段性修改、失败和回滚，用下列命令登记。记录未发布代码时明确写出尚未同步的内容。

```powershell
node scripts/project.cjs 记录 "<改动和原因>" "<验证结果、存档影响、遗留问题>"
```

- 发布失败时先看首个错误。未修复也要如实记录。环境没有 Node.js 时直接按下方格式追加，注明基线未刷新。
- 检查脚本比较上一次登记时的文件内容。登记前核对列表，不把他人的修改算作本次成果。它不在后台监控编辑，不自动填写需求表，也不会替你检查实际画面。日志自身、历史归档、工具基线和构建缓存不纳入差异列表。
- 手写记录建议用“日期 · 主题”作三级标题，下面写明变更原因和结果、受影响路径、表格行号、存档兼容、验证结果和下一步。登记后再运行检查，确认没有遗漏。
- 手动排查时进入仓库根目录，依次运行 `node scripts/build.cjs`、`node scripts/demos.cjs`，再按需运行 `node tests/shop-scene.cjs`、`node tests/shop-update.cjs`、`node tests/shop-catalog.cjs`、`node tests/shop-fixes.cjs`、`node tests/shop-ops.cjs`。这些命令单独运行不会追加日志。
- 旧中文工程与历史归档仅用于本机备份。历史记录中的旧路径按登记时保留。更新时请提交源码、文档、测试和 scripts/manifest.json，排除生成物。

## GitHub 交付检查

1. 游戏修改完成后运行上面的发布命令。仅改文档或表格时按实际情况验证并登记。执行 `node scripts/project.cjs check` 和 `git status -sb`，核对本次文件。
2. 按路径暂存本次修改，包含变更记录及更新的 `scripts/manifest.json`。检查 `git diff --cached --check` 和暂存内容，排除无关改动、密钥、存档与生成物，创建清晰的 Git 提交。
3. 确认工作分支和远端地址，执行 `git push origin main`。用 `git ls-remote origin refs/heads/main` 核对远端哈希与 `git rev-parse HEAD` 一致，交付时附提交链接。
4. 遇到冲突或认证失败，保留本地提交，勿强推或覆盖他人工作。若无法安全解决，明确说明阻塞原因与尚未同步的内容。只读检查或试玩无需创建空提交。

## 变更记录

### 迁移前 · 已有功能回顾

下列为迁移时按现有工程和交接说明整理的摘要，早期逐次开发日期未核实。

- 一期完成地图选址、客流观察、调查、谈价、签约和转让铺预览。二期加入自营与加盟、实际铺面布局、采购招聘与开业记录。
- 后续改为签约后进入立体店铺，加入真实街景要素、小时排班与筹备时间表。技术学习改为开业收费，增加长短空吧台，取消洗手间。
- 最近一次玩法迭代新增 222 款餐品、12 种桌椅和 9 种装饰，调整备料提醒顺序。对应快照在 [菜单与家具扩充版](历史归档/版本包/开店模拟器-二期开发版-菜单与家具扩充.zip)。

### 2026-12-29 02:54:08（北京时间） · 将开店模拟器集中到 D 盘，统一交接和改动登记

- 迁入并核对 218 个文件。主工程、正式需求表及四个试玩入口已就位，旧表与历史版本已归档。更新路径、图解链接、AGENTS.md 和项目记录脚本。隔离环境下已用 Edge 离线打开四个试玩入口。未改游戏规则或表格内容。浏览器存档未迁移，保留 C 盘原路径及项目定位说明。Cocos 与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，三组 Node 回归通过，四个试玩文件已同步并校验。
- 建立迁入基线，共 92 个文件。原文件校验值见历史归档。

### 2026-12-29 03:53:50（北京时间） · 优化一二期UI信息架构并全面修复审查发现的玩法、视觉与工程问题

- 优化一期「街区情报」四标签中心、铺面卡片与底部上下文引导，优化二期3D店景精简顶栏、底栏5格状态角标与「门店总览」四标签中心，保留全部真实性功能；修复装修第4风格越界、施工封闭双变换、排班/人手裁切、3D设备撞脸、转让铺无限砍价/双重砍价、寒暑假静默跳48天、退租崩溃与残留、加盟退出设备重复扣款、仓储溢出死锁与金枪鱼/冷柜温区、384款餐品成本定价、吧台高脚凳/切墙0长残段、跨夜排班与周中入职加班误算、开业检查错跳、跨年节假日、Cocos/抖音适配及旧档迁移等全部20项问题。兼容旧street-v10-存档。已通过Node三组既有回归+新增shop-fixes.cjs(10组用例)及本地浏览器实机核验（0报错）；Cocos Creator与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，三组 Node 回归通过，四个试玩文件已同步并校验。
- 与上次记录相比有 43 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Game/assets/scripts/Qinghe.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/01-Roads.js
  - 更新 主工程/Source/03-MapSetup.js
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/09-Paper.js
  - 更新 主工程/Source/11-Drawer.js
  - 更新 主工程/Source/12-Lease.js
  - 更新 主工程/Source/13-DueDiligence.js
  - 更新 主工程/Source/14-Guide.js
  - 更新 主工程/Source/15-FoodAndBrands.js
  - 更新 主工程/Source/17-Franchise.js
  - 更新 主工程/Source/18-KitchenAndRoom.js
  - 更新 主工程/Source/20-FitEditor.js
  - 更新 主工程/Source/21-Team.js
  - 更新 主工程/Source/22-Pantry.js
  - 更新 主工程/Source/23-Workshop.js
  - 更新 主工程/Source/24-Storefront.js
  - 更新 主工程/Source/25-Calculator.js
  - 更新 主工程/Source/26-FlowChart.js
  - 更新 主工程/Source/27-Notebook.js
  - 更新 主工程/Source/28-Inquiry.js
  - 更新 主工程/Source/29-Walking.js
  - 更新 主工程/Source/30-FieldworkAtlas.js
  - 更新 主工程/Source/31-Play.js
  - 更新 主工程/Source/33-CounterService.js
  - 更新 主工程/Source/35-ShopGeometry.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/39-Hourly.js
  - 更新 主工程/Source/40-Preparation.js
  - 更新 主工程/Source/41-MenuRecipes.js
  - 更新 主工程/Source/90-Browser.js
  - 新增 主工程/Tests/shop-fixes.cjs
  - 更新 主工程/demos.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 04:07:48（北京时间） · 修复分时客流弹窗无法关闭与装修3D缓存下半截裁切问题

- 修复26-FlowChart.js点击分时柱弹出的详情浮层未触发重绘导致无法关闭及点击穿透问题，新增×关闭与点击浮层/同柱/外部即收起；修复37-ShopScene.js离屏缓存未按视口rect偏移与实际高度缩放导致FitEditor装修3D画面下半截被截断的问题。不影响既有street-v10-存档。已通过Node四组回归及本地浏览器实机核验（0报错）；Cocos Creator与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，三组 Node 回归通过，四个试玩文件已同步并校验。
- 与上次记录相比有 11 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/26-FlowChart.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 04:49:14（北京时间） · 实现第三阶段（上）：单店实时轻挂机营业、真实口碑/外卖/达人、高真实账期与挂牌转让

- 按确认方案新增43-OpsModel.js、44-OpsEvents.js、45-OpsLive.js、46-OpsPages.js及shop-ops.cjs回归测试，并挂载至31/37/38/23/22/40/08：支持新剪彩与旧已剪彩存档无缝进入正式营业；实现3D实时轻挂机（1x/2x/暂停/跳过打烊、路人/顾客/外卖骑手与飘字气泡）、三渠道需求产能与FIFO扣库、真实评分与诊断差评/熟客复购、外卖20%抽佣/满减/点金推广、达人探店与20分钟查真伪、合同周期交租与提前7天预警/30天月薪/日耗水电/日结手账、可选打烊自动补货、设备故障/请假/卫生抽查/客诉/涨价/竞品价格战突发事件、营业中挂牌转让店铺与买家砍价、回本里程碑及极简5格营业底栏（营运/菜单/装修/团队/门店）。兼容旧street-v10-存档。已通过Node五组回归测试及本地浏览器实机核验（0报错）；三期下分店扩张待后续开发，Cocos Creator与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，三组 Node 回归通过，四个试玩文件已同步并校验。
- 与上次记录相比有 21 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/22-Pantry.js
  - 更新 主工程/Source/23-Workshop.js
  - 更新 主工程/Source/31-Play.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/40-Preparation.js
  - 新增 主工程/Source/43-OpsModel.js
  - 新增 主工程/Source/44-OpsEvents.js
  - 新增 主工程/Source/45-OpsLive.js
  - 新增 主工程/Source/46-OpsPages.js
  - 新增 主工程/Tests/shop-ops.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 15:42:16（北京时间） · 修复单店营业的出单、水电、赊账和进店路线，同步第三期交接

- 店长常驻与当班分开，快进跨时段重查排班、请假、技能和餐品供应。水电沿用合同单价，旧档按原报价还原。未还赊账提前两天提醒，逾期按日计费并防重。顾客与骑手沿装修前厅网格绕行，路线缓存不入档。同步使用说明和交接，发布新增筹备与营业两组回归。未改存档键、历史账单及需求表。Edge 隔离样例实测实时营业与打烊，青禾路 136 号 30 单水电 57 元。未构建 Cocos Creator 和抖音真机版。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，四个试玩文件已同步并校验。
- 与上次记录相比有 20 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/18-KitchenAndRoom.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/40-Preparation.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 工具/项目记录.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 16:17:07（北京时间） · 优化吧台拼接、立体人物与营业动线，精简菜单、排班和采购，增加独立营业体验

- 修复不同长度吧台的吸附与旧草图细缝，缩小人物和桌椅。以店铺正交投影绘制可转身的角色，分层遮挡、错峰进门、当班收银制作送餐、堂食入座及外带取餐，暂停同步冻结。高峰动画限流，不影响订单。新增店长主力和休息排班，改进茶饮堂食分配与单人产能。菜单改为紧凑行，缺料提示直达采购，改数量同步自动补货，供应商和批次展示到货、包规、保质期和总价，品质按用量影响口碑。旧档按批次标签回读，存档键不变，未改需求表。增加独立演示、测试和说明。Edge 样例验证四向视角、暂停恢复、缺料跳转、10 份改 50 份与报价，模拟 560 帧完成 16 位离店动作且未检测到顾客脚点进入家具。狭小通道仍可能有角色间短暂遮挡。未构建 Cocos Creator 或抖音真机版。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 25 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 新增 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/18-KitchenAndRoom.js
  - 更新 主工程/Source/20-FitEditor.js
  - 更新 主工程/Source/22-Pantry.js
  - 更新 主工程/Source/35-ShopGeometry.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/39-Hourly.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 主工程/demos.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 工具/项目记录.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 新增 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 18:09:06（北京时间） · 精修人物和出店路线，按实际体积计算仓储

- 重绘可转身人物、细分发型制服和动作；顾客沿人行道进出并错峰避让，平滑步态与转身。库存按升计算、采购仍按份，基础常温120升，货架额外360升，冷藏冷冻柜360升冷藏160升冷冻；报价、入库、库存和自动补货统一按原料体积。保留旧存档数量、存档键及需求表。完成全量构建、五组回归、演示同步和记录。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 23 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/18-KitchenAndRoom.js
  - 更新 主工程/Source/22-Pantry.js
  - 更新 主工程/Source/36-ShopStreet.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Tests/shop-fixes.cjs
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 主工程/Tests/shop-scene.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 新增 实机图与图解/单店营业-人物造型.png
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 18:49:29（北京时间） · 全面修复单店营业结算、跨夜排班、装修改造与3D人物动线等12项审查问题

- 修复供应商赊账还款字段错误（新增opsRepayCredit走debt与q1账本）、扣库保留预付sealed批次与u3/库存过滤、暂停切档/改布局后OpsLive残留崩溃、营业中装修改造软锁（营业期禁开工且整备期支持施工快进）、跨夜排班格映射与复制到全周丢跨夜位、零点打烊/24小时跳天与租约宵禁绕过、自动补货偏移/连续算薪lastPayrollAt/防y2生活费利息双扣lastLivingDay与营业中快进拦截、背对镜头餐盘与外带袋穿背及高脚凳/桌面餐盘/人行道-0.24高程与角色立绘细节、堂食后厨隔离防卡死与侧门走前街人行道、必选突发事件弹窗锁定与次日维修防重扣、以及菜单溢出角标/请假显示/气泡尖角色/达人20分钟查真伪/小数余料容量/金枪鱼温区旧档迁移/装修放下按钮加宽与演示排班全天覆盖。兼容既有street-v10-存档，不改存档键与需求表。已通过全部5组Node回归（含新增12项对应断言）及本地浏览器实机核验（Service.html与Room.html，0报错）；Cocos Creator构建与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 31 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/11-Drawer.js
  - 更新 主工程/Source/18-KitchenAndRoom.js
  - 更新 主工程/Source/20-FitEditor.js
  - 更新 主工程/Source/22-Pantry.js
  - 更新 主工程/Source/23-Workshop.js
  - 更新 主工程/Source/31-Play.js
  - 更新 主工程/Source/32-Handover.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/39-Hourly.js
  - 更新 主工程/Source/40-Preparation.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/44-OpsEvents.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Source/46-OpsPages.js
  - 更新 主工程/Source/90-Browser.js
  - 更新 主工程/Tests/shop-fixes.cjs
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 主工程/demos.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 19:12:29（北京时间） · 优化菜单补货与员工排班为省心托管模式，平时无需手动微调

- 第三阶段默认开启智能托管补货（43-OpsModel.js新增opsDishForecast/opsSmartNeeds按近3天实际销量与原料保质期自动测算：易坏备1天、短保1.5天、干货2天，仓满自动按比例缩量而非整单失败，旧档一次性迁入托管且尊重后续手动开关）；重构22-Pantry.js采购页为省心托管概览视图（三期默认展示托管状态、按销量智能补/固定份数切换与仓容摘要，二期提供10/15/25份一键开业备料，原料明细默认折叠可按需展开）；39-Hourly.js与21-Team.js/33-CounterService.js新增ensureAutoPlan托管排班（招人、解聘、调岗、培训、兼岗变更与每日开门自动重排全周，排班页默认折叠24小时格改用每人1张紧凑班次卡片并新增早午/常规/午晚/夜宵4个一键时段预设与店长模式切换，手动点小时格自动转手动且可一键恢复托管）；40-Preparation.js门店总览同步展示补货托管与排班托管状态。兼容既有street-v10-存档，不改存档键与需求表。已通过全部5组Node回归（含新增智能托管补货、仓满缩量与自动重排断言）及本地浏览器实机核验（Service.html与Shop.html，0报错）；Cocos Creator构建与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 18 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/21-Team.js
  - 更新 主工程/Source/22-Pantry.js
  - 更新 主工程/Source/33-CounterService.js
  - 更新 主工程/Source/39-Hourly.js
  - 更新 主工程/Source/40-Preparation.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 19:49:23（北京时间） · 放缓营业时间至动物园之星/过山车之星节奏并实现顾客进店逐单实时结算

- 参考动物园之星/过山车之星三档时间节奏调整45-OpsLive.js与38-ShopHome.js：1×放缓至0.8游戏分/秒（1小时≈75秒、逐分钟平缓走表），2×为2.5分/秒，新增3×为8分/秒，并记忆暂停前倍速与放缓人物自然步速；在43-OpsModel.js拆分opsSettleTicket/opsSettlePendingTicket/opsFlushPendingTickets待结单机制并新增产能池capPool防止1分钟步长误判排队流失，实现堂食在收银结账瞬间、外带与外卖在出餐交接瞬间逐单扣料、计入单量、实时上涨右上角现金并升起清晰可见的+¥XX/🛵+¥XX飘字，打烊opsCloseDay自动结清残留待结单并按cashSettled差额平账确保跳过、读档、暂停与换班绝不重复记账或漏单；同步放宽同屏顾客上限至14人消除无声溢出单并拉长飘字停留至约2.2秒。兼容既有street-v10-存档（含盘中旧档cashSettled兜底），不改存档键与需求表。已通过全部5组Node回归（含新增逐单延迟结算、防重结与1分钟步长产能池断言）及本地浏览器实机核验（Service.html实测1×5.14秒走4分、前3单均同步弹+¥13飘字与现金单量实时上涨、1×/2×/3×切换暂停记忆及跳过打烊日结手账，0报错）；Cocos Creator构建与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 15 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 20:06:30（北京时间） · 优化口碑评价中心并实现外卖骑手一趟取多单、取走后再结钱

- 口碑系统升级（43-OpsModel.js、46-OpsPages.js）：新增四维长期评分ops.dims（出餐速度/性价比/食材鲜度/门店环境）与opsReputationDiagnosis弱项诊断直达、丰富多渠道真实街坊评价文案与昵称/熟客标识、新增opsReplyReview差评回复安抚（免费致歉+0.02★或赠¥15券+0.05★，每条限一次），并在口碑页展示口碑等级、好评率、四维色块、全部/好评/差评/待回四项筛选；外卖拼单与取走结账（45-OpsLive.js）：外卖单优先合并至尚未离店的同店骑手（单趟最多取3单，待取期间头顶显示橙色“取 X 单”标记），溢出外卖单进入deliveryQueue排队等骑手进店取走而不再无声提前结账，仅在骑手实际取走餐包瞬间统一扣料入账并弹出“🛵 取X单 +¥XX”飘字，打烊或跳日仍按pendingTickets干净平账。兼容既有street-v10-存档，不改存档键与需求表。已通过全部5组Node回归（含新增3单拼单取走后结账与差评回复断言）及本地浏览器实机核验（Service.html实测骑手头顶“取 3 单”→取走瞬间弹“🛵 取3单 +¥36”并同步入账、口碑四维卡片/诊断直达/筛选与评价列表，0报错）；Cocos Creator构建与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 15 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Source/46-OpsPages.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 20:19:43（北京时间） · 彻底修复实时营业中顾客未进店就收钱的无声溢出结算问题

- 移除45-OpsLive.js实时tick中满座/满员溢出与读档残留直接调用opsSettlePendingTicket的无声结算逻辑，改为全部进入门外候位队列visitQueue或骑手待取队列deliveryQueue，严格保证实时画面中每一笔堂食/外带/外卖收款只能由真实3D顾客或骑手走到收银台/出餐台完成结账或取餐后触发（候位超限则真实撤单记流失绝不收钱）；同步优化离席即释放座位、换班清理无对应手艺的候位队列，并区分店员正忙排队与不可达卡死以防排队顾客提前跳步结账。在Tests/shop-ops.cjs新增3×高峰严格“零幽灵收款”不变量断言。兼容既有street-v10-存档，不改存档键与需求表。已通过全部5组Node回归及本地浏览器3×满座外卖高峰实机核验（Service.html全程0报错，确认每次现金与单量上涨均对应收银台/出餐台真实顾客或骑手交易与飘字，候餐与排队流失均不提前入账）；Cocos Creator构建与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 13 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 20:46:27（北京时间） · 优化顾客分散入座、吧台按实际出单摆餐、顶部日期改几月几号星期几并消除虚假排队满座流失

- 1) 45-OpsLive.js按餐桌占用数tableLoad优先挑选完全空着的餐桌并轮换座次，解决堂食顾客全部挤到同一张桌的问题；2) 35-ShopGeometry.js与37-ShopScene.js移除出餐台pass静态默认3杯假餐品（平时仅留托盘垫与呼餐铃），在营业中按实际制作/待取订单动态在pass/吧台/收银台摆放餐盘、外带袋或红封条外卖袋并在取走后清空；3) 08-CityMarket.js新增y1Full格式（X月X日 星期X），同步替换38-ShopHome.js顶部、40-Preparation.js总览与46-OpsPages.js营运中心的“第X天”文案；4) 43-OpsModel.js开门满格初始化capPool并在实时模式deferSettle下关闭按统计公式虚报的seatLost/queueLost及空店“排队太久/没空座”飘字，45-OpsLive.js取消柜台占用时把后续顾客隐身拦在门外导致的假性积压、改为室内可见排队、按座位数放宽同屏承载并对齐2×/3×动作与时钟倍速，实时向营运中心同步真实在座与排队人数。兼容既有street-v10-存档，不改存档键与需求表。已通过全部5组Node回归（含新增分散入座、y1Full格式与实时模式零虚假流失断言）及本地浏览器实机核验（Service.html全程0报错，确认日期显示、空台/动态摆台、分散入座以及2×运行至11:51成交6单时未成交流失排队0/满座0）；Cocos Creator构建与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 20 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/35-ShopGeometry.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/40-Preparation.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Source/46-OpsPages.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 21:05:13（北京时间） · 修复营业收尾、日结现金、托管排班补货和达人核查

- 自然打烊沿用末班人员，停止新单，在最多60秒常速动画时间内收尾，超时未成交取消，主动快进单量另列。统一动作与时钟倍率，高倍速分步移动。达人核查改为随营业推进20分钟。日结与累计现金含自动补货和日间收支。初次回归发现临时顶班污染固定班表、整备期请假失效，已改为班次卡、分工和营业共用按实际时刻补缺逻辑，保留固定周工时与手动设置。保留旧档关闭补货，按菜单合并单项目标，各温区按整包缩量。新增自然打烊、暂停读档、到岗、请假、跨夜、库存、核查和现金回归。Edge独立临时演示加速到日结，现场3单、手账3单，余额与手账同为64697元。保留原存档键和需求表，旧档无开门余额沿用差额并扣补货，历史账单不追改。未验Cocos与抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 21 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/33-CounterService.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/39-Hourly.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Source/46-OpsPages.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 21:28:05（北京时间） · 顾客按耐心决定进店和离队，剪彩后隐藏开业活动

- 按品类、口碑、真实达人、个性和室外天气设定耐心。修正营业读取地图小雨和暴雨的字段。实时排队按实际受阻时间累积，钟表、皱眉、转身和提示反馈，离队清除未结订单，不扣料不入账。快进按人手和可服务时间估算，沿用排队耐心。成交速度评分联动等待时长，营运中心和日结分列见长队离开、中途弃排、满座、缺料。剪彩后收起开业活动入口并禁止变更，保留已生效促销及预售。D盘样例奶茶店模拟午间两小时，双倍街面客流单人三档速度均见长队离开1人、中途5人，三人值班两项均0。Edge隔离演示核验时钟和退队、流失报表及证照页三标签。回归加入旧档兼容、天气、压力、库存现金、速度评价和开业前后活动保护。旧档待结单按需补耐心，旧流失归其他，不改存档键与需求表。未验Cocos及抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 22 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/18-KitchenAndRoom.js
  - 更新 主工程/Source/21-Team.js
  - 更新 主工程/Source/23-Workshop.js
  - 更新 主工程/Source/40-Preparation.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Source/46-OpsPages.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-29 21:36:24（北京时间） · 剪彩后取消证照模块，团队仅保留招聘和排班

- 团队页开业后隐藏证照与验收，旧证照和活动入口回到招聘。门店总览移除证照按钮，查看租约与应付独占一行，筹备时间表与提示不再展示办证、开业验收。保留剪彩前的办证、加盟验收与原始凭证和费用，未改存档结构和需求表。新增剪彩前后、读档及证照数据保留的回归。Edge 隔离营业演示从旧证照入口验证团队双标签。未测 Cocos 和抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 17 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/21-Team.js
  - 更新 主工程/Source/23-Workshop.js
  - 更新 主工程/Source/40-Preparation.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-30 02:36:54（北京时间） · 收拢地图入口，新增星港汇、双层店及大铺自助餐和酒席

- 新局保留津口老街和四张特色地图，沿用镜湖片区路网制作星港会展城。大餐饮入口汇总四层32间铺位；双层按整租总面积计，采用一二楼并排和可通行楼梯。自营热食大铺满120㎡可经营自助餐或六人桌酒席，按位或按桌计价扣料，配套自烤桌、大厅、包厢及可编辑草图。保留原地图ID与存档键，旧档原街区不扩建，未改需求表。实测六张新局地图默认可租大铺两种草图，Edge隔离试玩验证商场进店、询租签约和装修，Node验证实时取食烤制、整桌服务与重载。酒席用一位代表进店，入座后显示同桌客人，不模拟每位同行者分别入场。未验证Cocos构建与抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 36 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/01-Roads.js
  - 更新 主工程/Source/03-MapSetup.js
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/10-Opening.js
  - 更新 主工程/Source/12-Lease.js
  - 更新 主工程/Source/15-FoodAndBrands.js
  - 更新 主工程/Source/18-KitchenAndRoom.js
  - 更新 主工程/Source/20-FitEditor.js
  - 更新 主工程/Source/22-Pantry.js
  - 更新 主工程/Source/24-Storefront.js
  - 更新 主工程/Source/30-FieldworkAtlas.js
  - 更新 主工程/Source/31-Play.js
  - 更新 主工程/Source/35-ShopGeometry.js
  - 更新 主工程/Source/36-ShopStreet.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/40-Preparation.js
  - 更新 主工程/Source/42-Furniture.js
  - 更新 主工程/Source/43-OpsModel.js
  - 更新 主工程/Source/45-OpsLive.js
  - 新增 主工程/Source/47-Venues.js
  - 更新 主工程/Tests/shop-ops.cjs
  - 更新 主工程/Tests/shop-scene.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-30 03:07:16（北京时间） · 星港汇商场建筑与店面街景，双层铺分层查看和装修

- 用带天窗和橱窗的星港汇商场建筑替换大餐饮标记，四层按实际门牌绘制可点击店面、扶梯和中庭，招租展示与看铺进度对应。双层铺街区外观显示两排窗和双层标识；看铺、装修、营业左侧切换1F/2F，绘制楼梯、扶手和一楼立面，当前楼层独立摆放与划区。保留原连续寻路网格、旧家具坐标、存档键及需求表。Edge 临时环境已验证地图进入商场、扶梯换层、401室详情、双层店切换、二楼放置收银台及装修标签；补充各楼层投影、划区、楼梯与跨层寻路回归。未做Cocos或抖音真机测试。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 31 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/01-Roads.js
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/12-Lease.js
  - 更新 主工程/Source/18-KitchenAndRoom.js
  - 更新 主工程/Source/19-RoomView.js
  - 更新 主工程/Source/20-FitEditor.js
  - 更新 主工程/Source/24-Storefront.js
  - 更新 主工程/Source/30-FieldworkAtlas.js
  - 更新 主工程/Source/31-Play.js
  - 更新 主工程/Source/32-Handover.js
  - 更新 主工程/Source/36-ShopStreet.js
  - 更新 主工程/Source/37-ShopScene.js
  - 更新 主工程/Source/38-ShopHome.js
  - 更新 主工程/Source/45-OpsLive.js
  - 更新 主工程/Source/47-Venues.js
  - 新增 主工程/Source/48-Storeys.js
  - 新增 主工程/Source/49-MallArt.js
  - 更新 主工程/Tests/shop-scene.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-30 03:17:50（北京时间） · 将星港汇导览改为可缩放的室内楼层地图

- 保留街区大楼和四层32个真实铺位，楼内改为俯视分区图。左侧楼层条与中庭扶梯可换层，支持缩放、拖动、全层复位、状态高亮、按多边形点铺、底部操作与看店返回原位置。沿用市场、签约与装修数据，地图为示意，未改需求表和存档结构。隔离 Edge 验证点击入口、跨层、筛选、看店内返回与401室详情；新增全部门牌、缩放和公共区回归。未验证 Cocos 构建、抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 18 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/25-Calculator.js
  - 更新 主工程/Source/47-Venues.js
  - 更新 主工程/Source/49-MallArt.js
  - 新增 主工程/Source/50-MallMap.js
  - 更新 主工程/Tests/shop-scene.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-30 03:41:18（北京时间） · 星港汇街区改为俯视商场地图

- 以首层分铺图投影到实际街区，显示中庭、通道、店名与招租状态，缩小时避让周边地名。点商场进四层室内地图，点已标注首层铺位直达选铺。补充轮廓、邻楼与缩放投影回归，更新说明与交接。隔离 Edge 已验证全区和放大视图、商场入口与 101 号铺联动。保留原存档与经营数据，未测 Cocos 和抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 16 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/30-FieldworkAtlas.js
  - 更新 主工程/Source/49-MallArt.js
  - 更新 主工程/Tests/shop-scene.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-30 04:07:28（北京时间） · 星港汇扩到四倍面积与 128 铺，加入精品零售和高端餐饮

- 01、08、28、30、47、49、50 模块重排会展城地块、室内图和分层标注。保留四层 32 个餐饮门牌、原租约面积与存档编号，新增 96 个商场固定商户，非餐饮不开放玩家承租。餐饮换租和竞品调查按高端正餐计算，按内街距离、营业时段与周末模拟商户引流。shop-scene 补充投影面积、128 门牌、相邻可租铺和旧市场重开回归。隔离 Edge 验证街区、1F、4F、超市定位可租铺及竞品入口。未测 Cocos 与抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 21 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/01-Roads.js
  - 更新 主工程/Source/08-CityMarket.js
  - 更新 主工程/Source/28-Inquiry.js
  - 更新 主工程/Source/30-FieldworkAtlas.js
  - 更新 主工程/Source/47-Venues.js
  - 更新 主工程/Source/49-MallArt.js
  - 更新 主工程/Source/50-MallMap.js
  - 更新 主工程/Tests/shop-scene.cjs
  - 更新 主工程/使用说明.md
  - 更新 主工程/简短交接.md
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-30 04:16:39（北京时间） · 统一星港汇街区画风，修复相邻楼名遮挡与入口错位

- 30-FieldworkAtlas、49-MallArt 将商场移到街区建筑图层，沿用暖色屋顶、灰绿天窗、雨棚与街道配色。地名按商场完整轮廓避让，商办楼和艺术馆分行显示。47-Venues 将东侧七栋楼门点与步行连接移至新楼旁，保留路网编号和镜湖新区原图。shop-scene 增加缩放判交、楼门及路网检查。隔离 Edge 已核对全区及多个缩放视图，并实测两个楼名和超市入口。原有四层 128 铺、租约和存档格式不变，未测 Cocos 与抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，五个试玩文件已同步并校验。
- 与上次记录相比有 15 个文件变化，详见下方。
  - 更新 主工程/Game/assets/scripts/Play.ts
  - 更新 主工程/Preview/Demo.html
  - 更新 主工程/Preview/Play.html
  - 更新 主工程/Preview/Room.html
  - 更新 主工程/Preview/Service.html
  - 更新 主工程/Preview/Shop.html
  - 更新 主工程/Source/30-FieldworkAtlas.js
  - 更新 主工程/Source/47-Venues.js
  - 更新 主工程/Source/49-MallArt.js
  - 更新 主工程/Tests/shop-scene.cjs
  - 更新 开店模拟器-三项新玩法直达.html
  - 更新 开店模拟器-立体店铺直达.html
  - 更新 开店模拟器-营业体验.html
  - 更新 开店模拟器-街坊手账.html
  - 更新 青禾路136号-直接体验装修.html

### 2026-12-30 15:59:53（北京时间） · 迁移至 ShopSimulator 英文 Git 工程

- 将源码、模板、引擎工程、测试、工具和资料拆分到 src、web、cocos、tests、scripts、docs。需求表迁至 docs/requirements.xlsx，保留旧记录。构建产物由脚本生成，五个网页与原版逐字节相同。原中文目录仅供旧存档续玩和备份，浏览器进度不会由 Git 同步。未构建 Cocos 或测试抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 建立迁入基线，共 97 个文件。基线见 scripts/manifest.json。

### 2026-12-30 16:12:10（北京时间） · 修复店内地板与街对面楼体切断树冠

- src/36-ShopStreet.js 按树冠投影留出店边空隙，避开邻楼、店门及斑马线，树与邻楼按前后关系绘制。tests/shop-scene.cjs 增加四向树冠、落点稳定性和对街遮挡检查。在隔离 Edge 中查看青禾路四个方向及长堤街大兴横公寓两处铺面。未改经营规则及存档结构，未验证 Cocos 与抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 2 个文件变化，详见下方。
  - 更新 src/36-ShopStreet.js
  - 更新 tests/shop-scene.cjs

### 2026-12-30 16:13:46（北京时间） · 将 GitHub 推送列为每次修改的交付步骤

- 在 AGENTS.md 和 docs/handoff.md 中写入用户长期授权、提交范围、远端核验与冲突处理。此次仅改流程文档，不影响游戏或存档。已核对仓库地址、分支与上次回归记录。
- 仅写入记录，本次命令未自动构建或测试。
- 与上次记录相比有 1 个文件变化，详见下方。
  - 更新 docs/handoff.md

### 2026-12-31 08:21:08（北京时间） · 新增从选铺到正式营业的首店课堂

- 首次新局限定津口老街，限制跨城，人物难度可选。12 步引导卡按当前铺位和开业检查切换，支持详解与操作直达，装修可逐件试摆必备设备。成功开门才解锁其余街区，旧档照常选图。沿用存档前缀，新增 firstShop、firstRosterSeen 及独立解锁标记，不动用户存档与需求表。更新指南、交接和 shop-update 回归。已用独立 Edge 检查锁图、详解、店内卡片、试摆、开门与解锁，未验证 Cocos 构建和抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 11 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/10-Opening.js
  - 更新 src/20-FitEditor.js
  - 更新 src/21-Team.js
  - 更新 src/24-Storefront.js
  - 更新 src/31-Play.js
  - 更新 src/38-ShopHome.js
  - 更新 src/43-OpsModel.js
  - 新增 src/51-FirstShop.js
  - 更新 tests/shop-update.cjs

### 2026-12-31 09:19:19（北京时间） · 装修站位、包厢通行、自动布置、多台派单与拆除回收

- 18–20、37、45、52 及相关回归和说明。立体摆放显示员工与顾客站位，包厢任一门通向前厅即可用满六座。按铺形、门位、楼层和品类生成四款可撤销草图。订单分配至不同收银和出餐台，按实际站位互斥，员工空闲归位。移位、旋转、划区免费立即应用，确认后按 45% 回收净减少的自购物件，不折现交接和总部配送物品。沿用原存档结构，无需迁移，不改需求表。六个新局地图 290 个铺位四款布局共 1160 组抽测通过，含双层和大店。隔离 Edge 验证站位、自动换款、撤销和拆除返款。未验证 Cocos 与抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 10 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/18-KitchenAndRoom.js
  - 更新 src/19-RoomView.js
  - 更新 src/20-FitEditor.js
  - 更新 src/37-ShopScene.js
  - 更新 src/45-OpsLive.js
  - 新增 src/52-AutoFit.js
  - 更新 tests/shop-ops.cjs
  - 更新 tests/shop-scene.cjs

### 2026-12-31 09:41:41（北京时间） · 按铺形和实际动线重排四种自动装修方案

- 20、47、52 和回归及使用说明。厨房按直排、转角或两翼试排，保留顾客主路、取餐和员工通道，在余量中补桌、隔断与陈设。支持直接指定风格整店重排和查看网格路线距离。大店预设复用自动装修，旧档及手动草图保留，未动需求表。六张新局地图 290 个铺位各四款含多层、自助和酒席，共 1160 组对照通过碰撞及站位路线检查，座位总数 23471 到 30456，919 组增加、86 组持平、155 组减少。独立 Edge 核验切换、动线、撤销、重做和草图不扣钱，附同铺四款截图。未验证 Cocos 构建及抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 8 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 新增 docs/screenshots/auto-layouts.png
  - 更新 src/20-FitEditor.js
  - 更新 src/47-Venues.js
  - 更新 src/52-AutoFit.js
  - 更新 tests/shop-ops.cjs
  - 更新 tests/shop-scene.cjs

### 2026-12-31 09:48:37（北京时间） · 记录选址与营业客流的五项待优化问题

- 仅补充 docs/handoff.md。已核对客流与订单公式，尚未调整玩法，未运行游戏回归，不影响存档。
- 仅写入记录，本次命令未自动构建或测试。
- 与上次记录相比有 1 个文件变化，详见下方。
  - 更新 docs/handoff.md

### 2026-12-31 10:52:58（北京时间） · 全面优化游戏文案、引导话术与按钮名称

- 润色开局、选址、筹备、装修与正式营业全流程文案与按钮命名，清除开发期内部术语与算法黑话，修复评价模板斜杠与错配、跨0天与按钮溢出等问题，统一全游戏术语与标点；未改动游戏逻辑与存档结构，五组 Node 回归测试全部通过，Cocos 与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 30 个文件变化，详见下方。
  - 更新 src/01-Roads.js
  - 更新 src/10-Opening.js
  - 更新 src/11-Drawer.js
  - 更新 src/12-Lease.js
  - 更新 src/13-DueDiligence.js
  - 更新 src/14-Guide.js
  - 更新 src/17-Franchise.js
  - 更新 src/18-KitchenAndRoom.js
  - 更新 src/20-FitEditor.js
  - 更新 src/21-Team.js
  - 更新 src/22-Pantry.js
  - 更新 src/23-Workshop.js
  - 更新 src/24-Storefront.js
  - 更新 src/26-FlowChart.js
  - 更新 src/27-Notebook.js
  - 更新 src/28-Inquiry.js
  - 更新 src/29-Walking.js
  - 更新 src/30-FieldworkAtlas.js
  - 更新 src/31-Play.js
  - 更新 src/32-Handover.js
  - 更新 src/38-ShopHome.js
  - 更新 src/39-Hourly.js
  - 更新 src/40-Preparation.js
  - 更新 src/42-Furniture.js
  - 更新 src/43-OpsModel.js
  - 更新 src/44-OpsEvents.js
  - 更新 src/45-OpsLive.js
  - 更新 src/46-OpsPages.js
  - 更新 src/50-MallMap.js
  - 更新 src/51-FirstShop.js

### 2026-12-31 12:46:58（北京时间） · 优化堂食用餐时长、多人聚餐、多菜小料与扫码点单

- 按品类区分单桌用餐时长（火锅烤肉铁锅炖75-120分钟、炒菜烧烤45-75分钟、简餐25-42分钟、饮品早餐7-20分钟）并与3D实景和翻台率统一；引入按品类区分的1-6人结伴进店比例与同桌落座及同行进退场渲染；支持炒菜多道菜配米饭、火锅锅底加涮菜与按人头小料、烤肉多盘配蘸料等多菜组合结算；新增堂食桌边扫码直达入座点单与服务员上菜，核销/外卖/自提与现金客继续前台排队；同步更新营业中心、日结手账、文档与回归测试，五组Node回归测试全部通过，Cocos与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 7 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/37-ShopScene.js
  - 更新 src/43-OpsModel.js
  - 更新 src/45-OpsLive.js
  - 更新 src/46-OpsPages.js
  - 更新 tests/shop-ops.cjs

### 2026-12-31 12:54:03（北京时间） · 泛化全品类六大业态堂食画像、跨品类搭单与动态扫码规则

- 将全部54个品类归纳为锅烤聚餐、正餐桌餐、下午茶慢坐、简餐烫冒拼盘、早餐点心、轻饮六大业态，补充麻辣烫/冒菜麻酱小料、炸鸡/卤味/水饺多拼、早餐点心拼单及跨品类主食配饮品自动搭单；桌边扫码率改为结合业态、实际堂食占比与座位数动态计算；同步扩展回归测试与文档，五组Node回归测试全部通过，Cocos与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 4 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/43-OpsModel.js
  - 更新 tests/shop-ops.cjs

### 2026-12-31 19:30:00（北京时间） · 修正五项商圈客流计算、采购选中状态，新增自动报损

- 按分时客群、定价、门面可见度、路网配送人口与在营同行计算需求，移除客流保底，闭店停单。采购与库存共享保质期管理，默认到期清理，可确认后提前6或12小时报损；按批次记录成本，跨夜先清理再补货。保留旧存档前缀、预付与应付，新增可选偏好及损耗字段。补充营业回归、指南和交接。隔离 Chromium 演示验证供货商、品质切换和高亮、库存与采购联动、确认与取消。未验证 Cocos Creator 和抖音真机，未部署 Cloud Run。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 11 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/08-CityMarket.js
  - 更新 src/11-Drawer.js
  - 更新 src/18-KitchenAndRoom.js
  - 更新 src/22-Pantry.js
  - 更新 src/28-Inquiry.js
  - 更新 src/43-OpsModel.js
  - 更新 src/45-OpsLive.js
  - 更新 src/47-Venues.js
  - 更新 tests/shop-ops.cjs

### 2027-01-02 00:32:03（北京时间） · 新增 10 场景程序化背景音乐系统与音乐试听菜单

- 新增 src/53-BgmEngine.js，基于 Web Audio API 合成主菜单、街区选址、云岚山、稻香镇、宁安古城、星港会展城、店铺筹备、正式营业、营业高峰与夜间打烊 10 套风格化配乐，带暖厅混响、平滑淡入淡出、高峰 3.5 秒防抖与切后台自动静音；在主菜单、街区图、已签约街区图、星港汇室内图与店内顶栏接入 ♪ 音乐开关、音量调节及全曲试听抽屉；补充回归测试与文档，五组 Node 回归测试全部通过，Cocos 与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 12 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/10-Opening.js
  - 更新 src/24-Storefront.js
  - 更新 src/31-Play.js
  - 更新 src/38-ShopHome.js
  - 更新 src/40-Preparation.js
  - 更新 src/46-OpsPages.js
  - 更新 src/50-MallMap.js
  - 新增 src/53-BgmEngine.js
  - 更新 src/90-Browser.js
  - 更新 tests/shop-ops.cjs

### 2027-01-02 00:39:42（北京时间） · 消除合成 BGM 杂音并支持 Lyria 4 真实 MP3/OGG 配乐替换

- 移除 53-BgmEngine 中的白噪脉冲混响与白噪鼓刷/气息，改用纯净低通双延迟空间混响彻底消除底噪；新增 HTMLAudioElement 真实 MP3/OGG 录音配乐双轨淡入淡出播放与自动兜底；build.cjs 自动扫描 web/audio/ 打包至 dist/audio/ 并注入 BGM_AUDIO_FILES，project.cjs 支持音频二进制哈希；新增 scripts/generate-bgm-lyria.mjs 一键调用 Google Lyria 4 生成 10 首纯器乐 MP3；五组 Node 回归测试全部通过，Cocos 与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 7 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 scripts/build.cjs
  - 新增 scripts/generate-bgm-lyria.mjs
  - 更新 scripts/project.cjs
  - 更新 src/53-BgmEngine.js
  - 更新 tests/shop-ops.cjs

### 2027-01-02 00:45:23（北京时间） · 撤回背景音乐功能，恢复接入 BGM 前版本

- 按用户要求完整移除 53-BgmEngine、generate-bgm-lyria.mjs 以及主菜单/街区/店内音乐按钮、音频打包与测试文档变更，全部业务代码与构建脚本恢复至 e86bb1a（接入 BGM 之前状态）；五组 Node 回归测试全部通过，Cocos 与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 15 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 scripts/build.cjs
  - 删除 scripts/generate-bgm-lyria.mjs
  - 更新 scripts/project.cjs
  - 更新 src/10-Opening.js
  - 更新 src/24-Storefront.js
  - 更新 src/31-Play.js
  - 更新 src/38-ShopHome.js
  - 更新 src/40-Preparation.js
  - 更新 src/46-OpsPages.js
  - 更新 src/50-MallMap.js
  - 删除 src/53-BgmEngine.js
  - 更新 src/90-Browser.js
  - 更新 tests/shop-ops.cjs

### 2027-01-02 01:08:49（北京时间） · 加入十首原创场景配乐和分轨音效

- 使用 Sound 原创音频，接入地图、天气、装修招聘、剪彩、客流、烹饪、收银、外卖、评价与日结。主菜单、账本和店内可分别关音乐、环境及提示音，独立偏好不改经营存档。网页单页内嵌 45 个 MP3，Creator 按需加载。隔离 Chromium 实测全部解码、音乐单关与刷新保留、静音、恢复默认、调音不触发自动存档、三倍速营业与切后台停声。通过 Creator 3.8.8 声明的严格类型检查，未做编辑器打包或抖音真机验证。更新说明、交接和营业回归，未改需求表，Cloud Run 待手动同步。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 111 个文件变化，详见下方。
  - 更新 .gitattributes
  - 新增 cocos/assets/resources.meta
  - 新增 cocos/assets/resources/audio.meta
  - 新增 cocos/assets/resources/audio/alert.mp3
  - 新增 cocos/assets/resources/audio/alert.mp3.meta
  - 新增 cocos/assets/resources/audio/arrive.mp3
  - 新增 cocos/assets/resources/audio/arrive.mp3.meta
  - 新增 cocos/assets/resources/audio/bad.mp3
  - 新增 cocos/assets/resources/audio/bad.mp3.meta
  - 新增 cocos/assets/resources/audio/bike.mp3
  - 新增 cocos/assets/resources/audio/bike.mp3.meta
  - 新增 cocos/assets/resources/audio/birds.mp3
  - 新增 cocos/assets/resources/audio/birds.mp3.meta
  - 新增 cocos/assets/resources/audio/boil.mp3
  - 新增 cocos/assets/resources/audio/boil.mp3.meta
  - 新增 cocos/assets/resources/audio/car.mp3
  - 新增 cocos/assets/resources/audio/car.mp3.meta
  - 新增 cocos/assets/resources/audio/cash.mp3
  - 新增 cocos/assets/resources/audio/cash.mp3.meta
  - 新增 cocos/assets/resources/audio/click.mp3
  - 新增 cocos/assets/resources/audio/click.mp3.meta
  - 新增 cocos/assets/resources/audio/coffee.mp3
  - 新增 cocos/assets/resources/audio/coffee.mp3.meta
  - 新增 cocos/assets/resources/audio/crowd.mp3
  - 新增 cocos/assets/resources/audio/crowd.mp3.meta
  - 新增 cocos/assets/resources/audio/dishes.mp3
  - 新增 cocos/assets/resources/audio/dishes.mp3.meta
  - 新增 cocos/assets/resources/audio/door.mp3
  - 新增 cocos/assets/resources/audio/door.mp3.meta
  - 新增 cocos/assets/resources/audio/farm.mp3
  - 新增 cocos/assets/resources/audio/farm.mp3.meta
  - 新增 cocos/assets/resources/audio/fry.mp3
  - 新增 cocos/assets/resources/audio/fry.mp3.meta
  - 新增 cocos/assets/resources/audio/good.mp3
  - 新增 cocos/assets/resources/audio/good.mp3.meta
  - 新增 cocos/assets/resources/audio/grill.mp3
  - 新增 cocos/assets/resources/audio/grill.mp3.meta
  - 新增 cocos/assets/resources/audio/hill.mp3
  - 新增 cocos/assets/resources/audio/hill.mp3.meta
  - 新增 cocos/assets/resources/audio/hire.mp3
  - 新增 cocos/assets/resources/audio/hire.mp3.meta
  - 新增 cocos/assets/resources/audio/launch.mp3
  - 新增 cocos/assets/resources/audio/launch.mp3.meta
  - 新增 cocos/assets/resources/audio/ledger.mp3
  - 新增 cocos/assets/resources/audio/ledger.mp3.meta
  - 新增 cocos/assets/resources/audio/metro.mp3
  - 新增 cocos/assets/resources/audio/metro.mp3.meta
  - 新增 cocos/assets/resources/audio/night.mp3
  - 新增 cocos/assets/resources/audio/night.mp3.meta
  - 新增 cocos/assets/resources/audio/open.mp3
  - 新增 cocos/assets/resources/audio/open.mp3.meta
  - 新增 cocos/assets/resources/audio/order.mp3
  - 新增 cocos/assets/resources/audio/order.mp3.meta
  - 新增 cocos/assets/resources/audio/page.mp3
  - 新增 cocos/assets/resources/audio/page.mp3.meta
  - 新增 cocos/assets/resources/audio/pay.mp3
  - 新增 cocos/assets/resources/audio/pay.mp3.meta
  - 新增 cocos/assets/resources/audio/place.mp3
  - 新增 cocos/assets/resources/audio/place.mp3.meta
  - 新增 cocos/assets/resources/audio/popup.mp3
  - 新增 cocos/assets/resources/audio/popup.mp3.meta
  - 新增 cocos/assets/resources/audio/prep.mp3
  - 新增 cocos/assets/resources/audio/prep.mp3.meta
  - 新增 cocos/assets/resources/audio/prize.mp3
  - 新增 cocos/assets/resources/audio/prize.mp3.meta
  - 新增 cocos/assets/resources/audio/qr.mp3
  - 新增 cocos/assets/resources/audio/qr.mp3.meta
  - 新增 cocos/assets/resources/audio/rain.mp3
  - 新增 cocos/assets/resources/audio/rain.mp3.meta
  - 新增 cocos/assets/resources/audio/remove.mp3
  - 新增 cocos/assets/resources/audio/remove.mp3.meta
  - 新增 cocos/assets/resources/audio/rotate.mp3
  - 新增 cocos/assets/resources/audio/rotate.mp3.meta
  - 新增 cocos/assets/resources/audio/rush.mp3
  - 新增 cocos/assets/resources/audio/rush.mp3.meta
  - 新增 cocos/assets/resources/audio/scooter.mp3
  - 新增 cocos/assets/resources/audio/scooter.mp3.meta
  - 新增 cocos/assets/resources/audio/seal.mp3
  - 新增 cocos/assets/resources/audio/seal.mp3.meta
  - 新增 cocos/assets/resources/audio/sign.mp3
  - 新增 cocos/assets/resources/audio/sign.mp3.meta
  - 新增 cocos/assets/resources/audio/street.mp3
  - 新增 cocos/assets/resources/audio/street.mp3.meta
  - 新增 cocos/assets/resources/audio/summer.mp3
  - 新增 cocos/assets/resources/audio/summer.mp3.meta
  - 新增 cocos/assets/resources/audio/title.mp3
  - 新增 cocos/assets/resources/audio/title.mp3.meta
  - 新增 cocos/assets/resources/audio/town.mp3
  - 新增 cocos/assets/resources/audio/town.mp3.meta
  - 新增 cocos/assets/resources/audio/walk.mp3
  - 新增 cocos/assets/resources/audio/walk.mp3.meta
  - 新增 cocos/assets/resources/audio/wok.mp3
  - 新增 cocos/assets/resources/audio/wok.mp3.meta
  - 更新 cocos/assets/scripts/Qinghe.ts
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 scripts/build.cjs
  - 更新 scripts/project.cjs
  - 更新 src/10-Opening.js
  - 更新 src/11-Drawer.js
  - 更新 src/20-FitEditor.js
  - 更新 src/21-Team.js
  - 更新 src/23-Workshop.js
  - 更新 src/31-Play.js
  - 更新 src/38-ShopHome.js
  - 更新 src/44-OpsEvents.js
  - 更新 src/45-OpsLive.js
  - 更新 src/46-OpsPages.js
  - 新增 src/53-ShopAudio.js
  - 更新 src/90-Browser.js
  - 更新 tests/shop-ops.cjs

### 2027-01-02 01:44:47（北京时间） · 新增 GitHub Pages 自动构建与发布工作流

- 新增 .github/workflows/deploy-pages.yml，在每次推送 main 或手动触发时自动运行 build.cjs 与 demos.cjs 并将 dist/ 发布至 GitHub Pages（https://mryang2077.github.io/ShopSimulator/）；同步更新 docs/guide.md 与 docs/handoff.md，五组 Node 回归测试全部通过，Cocos 与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 3 个文件变化，详见下方。
  - 新增 .github/workflows/deploy-pages.yml
  - 更新 docs/guide.md
  - 更新 docs/handoff.md

### 2027-01-02 01:59:05（北京时间） · 主菜单左下角自动显示构建与推送北京时间版本号

- 在 scripts/build.cjs 自动生成北京时间版本号（格式 v0.16-M-D-H.MM，如 v0.16-1-2-1.56）并在构建时注入 src/10-Opening.js 主菜单左下角，同时限制最大宽度 260px 避免与右侧声音设置按钮重叠；每次推送 main 触发 GitHub Pages 自动构建即自动刷新版本时间；五组 Node 回归测试全部通过，Cocos 与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 2 个文件变化，详见下方。
  - 更新 scripts/build.cjs
  - 更新 src/10-Opening.js

### 2027-01-02 02:15:30（北京时间） · 全套音频母带重制、柔化环境音并优化混音平衡

- 使用 ffmpeg 对 45 条 MP3 做分类母带处理：10 首场景音乐补齐 1.4 秒无缝循环与温暖均衡润色（-16.2 dB），5 条连续环境音（街道/人群/雨声/蝉鸣/鸟鸣）去刺耳中高频并降至 -30~-34 dB 且无缝循环，10 条厨具车流短音裁短尾噪并低通远距柔化，20 条操作提示音去除刺耳尖峰；在 53-ShopAudio.js 将默认音量改为音乐 75%/环境音 25%/音效 50% 并大幅压低环境音叠乘系数与厨具/客流音效冷却，在 90-Browser.js 增加软限幅母带压缩、BGM 立体声微延迟空间感与防爆音淡出；五组 Node 回归测试全部通过，Cocos 与抖音真机未验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 50 个文件变化，详见下方。
  - 更新 cocos/assets/resources/audio/alert.mp3
  - 更新 cocos/assets/resources/audio/arrive.mp3
  - 更新 cocos/assets/resources/audio/bad.mp3
  - 更新 cocos/assets/resources/audio/bike.mp3
  - 更新 cocos/assets/resources/audio/birds.mp3
  - 更新 cocos/assets/resources/audio/boil.mp3
  - 更新 cocos/assets/resources/audio/car.mp3
  - 更新 cocos/assets/resources/audio/cash.mp3
  - 更新 cocos/assets/resources/audio/click.mp3
  - 更新 cocos/assets/resources/audio/coffee.mp3
  - 更新 cocos/assets/resources/audio/crowd.mp3
  - 更新 cocos/assets/resources/audio/dishes.mp3
  - 更新 cocos/assets/resources/audio/door.mp3
  - 更新 cocos/assets/resources/audio/farm.mp3
  - 更新 cocos/assets/resources/audio/fry.mp3
  - 更新 cocos/assets/resources/audio/good.mp3
  - 更新 cocos/assets/resources/audio/grill.mp3
  - 更新 cocos/assets/resources/audio/hill.mp3
  - 更新 cocos/assets/resources/audio/hire.mp3
  - 更新 cocos/assets/resources/audio/launch.mp3
  - 更新 cocos/assets/resources/audio/ledger.mp3
  - 更新 cocos/assets/resources/audio/metro.mp3
  - 更新 cocos/assets/resources/audio/night.mp3
  - 更新 cocos/assets/resources/audio/open.mp3
  - 更新 cocos/assets/resources/audio/order.mp3
  - 更新 cocos/assets/resources/audio/page.mp3
  - 更新 cocos/assets/resources/audio/pay.mp3
  - 更新 cocos/assets/resources/audio/place.mp3
  - 更新 cocos/assets/resources/audio/popup.mp3
  - 更新 cocos/assets/resources/audio/prep.mp3
  - 更新 cocos/assets/resources/audio/prize.mp3
  - 更新 cocos/assets/resources/audio/qr.mp3
  - 更新 cocos/assets/resources/audio/rain.mp3
  - 更新 cocos/assets/resources/audio/remove.mp3
  - 更新 cocos/assets/resources/audio/rotate.mp3
  - 更新 cocos/assets/resources/audio/rush.mp3
  - 更新 cocos/assets/resources/audio/scooter.mp3
  - 更新 cocos/assets/resources/audio/seal.mp3
  - 更新 cocos/assets/resources/audio/sign.mp3
  - 更新 cocos/assets/resources/audio/street.mp3
  - 更新 cocos/assets/resources/audio/summer.mp3
  - 更新 cocos/assets/resources/audio/title.mp3
  - 更新 cocos/assets/resources/audio/town.mp3
  - 更新 cocos/assets/resources/audio/walk.mp3
  - 更新 cocos/assets/resources/audio/wok.mp3
  - 更新 src/23-Workshop.js
  - 更新 src/44-OpsEvents.js
  - 更新 src/45-OpsLive.js
  - 更新 src/53-ShopAudio.js
  - 更新 src/90-Browser.js

### 2027-01-02 05:50:42（北京时间） · 使用火山方舟 SeedAudio 1.5 重制全套 45 条真立体声游戏音频

- 全部 45 条音频（10 首场景与营业 BGM、5 条柔和自然环境循环、10 条街头与厨房触发音效、20 条 UI 与经营反馈音效）改为火山方舟 SeedAudio 1.5 生成并完成母带制作（无缝等功率循环淡入淡出、环境音低通柔化与 -22 LUFS 温和响度、UI 零延迟修剪与响度均衡，44.1kHz 真立体声 MP3，总计 5.46 MB）；同时移除 src/90-Browser.js 中旧单声道 BGM 专用的右声道微延迟滤波，恢复原生立体声直通。全部 5 组 Node 回归测试通过。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 46 个文件变化，详见下方。
  - 更新 cocos/assets/resources/audio/alert.mp3
  - 更新 cocos/assets/resources/audio/arrive.mp3
  - 更新 cocos/assets/resources/audio/bad.mp3
  - 更新 cocos/assets/resources/audio/bike.mp3
  - 更新 cocos/assets/resources/audio/birds.mp3
  - 更新 cocos/assets/resources/audio/boil.mp3
  - 更新 cocos/assets/resources/audio/car.mp3
  - 更新 cocos/assets/resources/audio/cash.mp3
  - 更新 cocos/assets/resources/audio/click.mp3
  - 更新 cocos/assets/resources/audio/coffee.mp3
  - 更新 cocos/assets/resources/audio/crowd.mp3
  - 更新 cocos/assets/resources/audio/dishes.mp3
  - 更新 cocos/assets/resources/audio/door.mp3
  - 更新 cocos/assets/resources/audio/farm.mp3
  - 更新 cocos/assets/resources/audio/fry.mp3
  - 更新 cocos/assets/resources/audio/good.mp3
  - 更新 cocos/assets/resources/audio/grill.mp3
  - 更新 cocos/assets/resources/audio/hill.mp3
  - 更新 cocos/assets/resources/audio/hire.mp3
  - 更新 cocos/assets/resources/audio/launch.mp3
  - 更新 cocos/assets/resources/audio/ledger.mp3
  - 更新 cocos/assets/resources/audio/metro.mp3
  - 更新 cocos/assets/resources/audio/night.mp3
  - 更新 cocos/assets/resources/audio/open.mp3
  - 更新 cocos/assets/resources/audio/order.mp3
  - 更新 cocos/assets/resources/audio/page.mp3
  - 更新 cocos/assets/resources/audio/pay.mp3
  - 更新 cocos/assets/resources/audio/place.mp3
  - 更新 cocos/assets/resources/audio/popup.mp3
  - 更新 cocos/assets/resources/audio/prep.mp3
  - 更新 cocos/assets/resources/audio/prize.mp3
  - 更新 cocos/assets/resources/audio/qr.mp3
  - 更新 cocos/assets/resources/audio/rain.mp3
  - 更新 cocos/assets/resources/audio/remove.mp3
  - 更新 cocos/assets/resources/audio/rotate.mp3
  - 更新 cocos/assets/resources/audio/rush.mp3
  - 更新 cocos/assets/resources/audio/scooter.mp3
  - 更新 cocos/assets/resources/audio/seal.mp3
  - 更新 cocos/assets/resources/audio/sign.mp3
  - 更新 cocos/assets/resources/audio/street.mp3
  - 更新 cocos/assets/resources/audio/summer.mp3
  - 更新 cocos/assets/resources/audio/title.mp3
  - 更新 cocos/assets/resources/audio/town.mp3
  - 更新 cocos/assets/resources/audio/walk.mp3
  - 更新 cocos/assets/resources/audio/wok.mp3
  - 更新 src/90-Browser.js

### 2027-01-02 06:20:54（北京时间） · 修复移动端点击画布全屏闪蓝问题

- 为 web/template.html 添加 -webkit-tap-highlight-color:transparent、-webkit-user-select:none 与 -webkit-touch-callout:none，并将 canvas 的 cursor:pointer 限制在支持悬停的桌面设备，消除移动端触摸全屏蓝色高亮闪烁。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 1 个文件变化，详见下方。
  - 更新 web/template.html

### 2027-01-02 07:41:01（北京时间） · 扩展自助与酒席，加入门口叫号、整间包厢和游戏设置

- 自助按位收费、多台多轮取餐和普通桌器具，酒席按桌收费、按人数备料分批送餐。旧档沿用首款价格与原包厢。堂食支持门口排队与取号，气泡改用文字。新增房间和桌椅，修复红叉取消、贴墙与重做清空撤销。设置整合音量、存读档和主菜单。新增整桌收费扣料、续取、候位读档及包厢四向通行测试。隔离 Chromium 实测改价、开关取号、存读档、清空撤销与红叉。未做抖音真机验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 23 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/10-Opening.js
  - 更新 src/18-KitchenAndRoom.js
  - 更新 src/19-RoomView.js
  - 更新 src/20-FitEditor.js
  - 更新 src/22-Pantry.js
  - 更新 src/24-Storefront.js
  - 更新 src/31-Play.js
  - 更新 src/35-ShopGeometry.js
  - 更新 src/37-ShopScene.js
  - 更新 src/38-ShopHome.js
  - 更新 src/42-Furniture.js
  - 更新 src/43-OpsModel.js
  - 更新 src/45-OpsLive.js
  - 更新 src/46-OpsPages.js
  - 更新 src/47-Venues.js
  - 更新 src/52-AutoFit.js
  - 新增 src/54-Buffet.js
  - 新增 src/55-FrontQueue.js
  - 更新 tests/shop-catalog.cjs
  - 更新 tests/shop-ops.cjs
  - 更新 tests/shop-scene.cjs

### 2027-01-02 12:37:36（北京时间） · 精简营业气泡，统一避让并加入堂食短评

- 去除自助轮次、酒席批次、扫码和员工工序气泡，收款只提示实收与核销。门口合并号牌，骑手仅在取餐点提示拼单，点人物查分工。统一避让并限制临时提示，按实际评价低频显示堂食短评，不改变订单、评分和存档结构。补充金额、取餐、催促、遮挡、短评和暂停回归。隔离 Chromium 实测火锅四轮与酒席四批正常、旋转视角和拥挤布局。未验证抖音真机。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 8 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/37-ShopScene.js
  - 更新 src/38-ShopHome.js
  - 更新 src/43-OpsModel.js
  - 更新 src/45-OpsLive.js
  - 更新 src/55-FrontQueue.js
  - 更新 tests/shop-ops.cjs

### 2027-01-02 13:05:38（北京时间） · 员工步行交班、同行分座、餐后收桌与按订单摆餐，修复空桌假候位

- 实时营业移除堂食共用人物上限，按可达桌型、预留座位和待收桌叫号。同行独立走位，交接班按门口和工位寻路。餐后派前厅到桌边清理，拼桌等末组离席，兼岗和单人店可接手。按餐品类别、自助轮次与酒席批次绘制桌面。旧档缺省无待收桌，已存待收桌读档重新派工，结算不重复。隔离 Chromium 验证火锅自助四次取餐、五次清桌、酒席分批上菜和四视角。提前跳过仍用统计结算。未运行 Creator 打包与抖音真机，未部署 Cloud Run。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 14 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/35-ShopGeometry.js
  - 更新 src/37-ShopScene.js
  - 更新 src/38-ShopHome.js
  - 更新 src/43-OpsModel.js
  - 更新 src/45-OpsLive.js
  - 更新 src/46-OpsPages.js
  - 更新 src/54-Buffet.js
  - 更新 src/55-FrontQueue.js
  - 新增 src/56-FloorService.js
  - 新增 src/57-TableFood.js
  - 更新 tests/shop-ops.cjs
  - 更新 tests/shop-scene.cjs

### 2027-01-02 19:46:17（北京时间） · 修复换班翻台、合同与套餐结算，统一快进并优化手机操作

- 针对 8681d03 测试报告，修复已付订单、售罄同桌占位、收桌、跨夜供餐、资金与转店、维修、采购计时和营业禁卖设备。加入首日预测、大店估价与丰富度、预售券封顶、证照增补、租约续签、加盟巡查与连续负现金处理。快进复用现场流程并保留事件决策。完善日结、评价批量回复、管理入口、装修和地图显示，校准音量文档及网页图标。旧档沿用原套餐价，新字段按缺省值兼容。更新指南、交接和营业回归。发布构建与五组 Node 测试通过，Chromium 432×740 检查快进日结、管理切换、装修和批量致歉。未做 Creator、抖音真机及线上部署。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 26 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/10-Opening.js
  - 更新 src/15-FoodAndBrands.js
  - 更新 src/16-PrepPage.js
  - 更新 src/18-KitchenAndRoom.js
  - 更新 src/19-RoomView.js
  - 更新 src/20-FitEditor.js
  - 更新 src/21-Team.js
  - 更新 src/22-Pantry.js
  - 更新 src/23-Workshop.js
  - 更新 src/24-Storefront.js
  - 更新 src/30-FieldworkAtlas.js
  - 更新 src/31-Play.js
  - 更新 src/38-ShopHome.js
  - 更新 src/40-Preparation.js
  - 更新 src/43-OpsModel.js
  - 更新 src/44-OpsEvents.js
  - 更新 src/45-OpsLive.js
  - 更新 src/46-OpsPages.js
  - 更新 src/47-Venues.js
  - 更新 src/51-FirstShop.js
  - 更新 src/56-FloorService.js
  - 新增 src/58-OperatingRules.js
  - 更新 tests/shop-ops.cjs
  - 更新 web/template.html

### 2027-01-03 01:50:40（北京时间） · 扩建星港汇，统一街区和室内楼层图

- 星港汇首层实际多边形占 1000×1000 地图的 17.40%。重排周边道路、楼宇与步行网，内外共用铺位、门面、绿植、中庭和扶梯，四层导览支持 5 倍缩放与动态比例尺。按新尺度更新内街步距、固定商业面积与引流范围，保留原 128 门牌和餐饮租约装修；会展城旧测距笔记可查，重新测距使用新版路网。更新指南和交接，补充占地、路网、点击与读档回归。五组 Node 回归通过，Chromium 432×740 查看街区、室内选铺、切层和缩放，8fc49ee 的四楼测试档重载后门牌和面积一致。未做 Creator 和抖音真机验证或线上部署。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 11 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/01-Roads.js
  - 更新 src/08-CityMarket.js
  - 更新 src/29-Walking.js
  - 更新 src/30-FieldworkAtlas.js
  - 更新 src/31-Play.js
  - 更新 src/47-Venues.js
  - 更新 src/49-MallArt.js
  - 更新 src/50-MallMap.js
  - 更新 tests/shop-scene.cjs

### 2027-01-03 02:30:31（北京时间） · 重建星港会展城街区与步行网，星港汇扩至四层 384 铺

- 移除旧街区的拉伸映射。59-Starport 生成独立街坊、湖畔公园、路口和楼门；商场实际占地 17.69%，四层各 24 间餐饮和 72 间零售，新增 64 个餐饮门牌。街区与楼层共用门面，步行与引流按室内走廊计算。路网版本 4 保留旧租约、装修和挂牌顺序，街铺地址调整，旧步行笔记需重测。已验证街区和楼体无重叠、步行连通、9,120 条餐饮店间路线、旧版 401 室租约和手机尺寸 Chromium 首层 96 间点击。未做 Creator 打包与抖音真机验证。
- 已构建网页与 Play.ts，生成演示，五组 Node 回归通过，已检查 dist 下五个试玩文件。
- 与上次记录相比有 13 个文件变化，详见下方。
  - 更新 docs/guide.md
  - 更新 docs/handoff.md
  - 更新 src/01-Roads.js
  - 更新 src/08-CityMarket.js
  - 更新 src/24-Storefront.js
  - 更新 src/29-Walking.js
  - 更新 src/30-FieldworkAtlas.js
  - 更新 src/31-Play.js
  - 更新 src/47-Venues.js
  - 更新 src/49-MallArt.js
  - 更新 src/50-MallMap.js
  - 新增 src/59-Starport.js
  - 更新 tests/shop-scene.cjs
