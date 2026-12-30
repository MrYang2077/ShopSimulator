# ShopSimulator · 开店模拟器

从考察街区、谈租金开始，选品或加盟，布置店面、招聘排班，最后经营一家能接待堂食、外带和外卖顾客的小店。当前版本为 V0.16 单店营业版，分店扩张尚未开发。

## 本地试玩

安装 Node.js 20 或更新版本。在仓库根目录执行下面的命令，无需安装第三方依赖。

```sh
node scripts/build.cjs
node scripts/demos.cjs
```

双击 `dist/index.html` 开始游戏。正式存档保存在浏览器中，换浏览器或更改本地 HTML 路径可能导致旧进度不可见。旧版玩家请先保留原文件及其浏览器配置。

| 文件 | 用途 |
| --- | --- |
| `dist/index.html` | 完整游戏和存档 |
| `dist/service.html` | 单店营业演示 |
| `dist/shop.html` | 立体店铺演示 |
| `dist/room.html` | 自由装修演示 |
| `dist/demo.html` | 店铺转让、招聘与开业费用 |

四个演示使用临时存档，刷新还原。使用 Cocos Creator 3.8.8 时，先运行上述构建命令，再导入 `cocos/`。

如果已安装 npm，也可以用 `npm run build` 一次生成全部页面。

## 工程结构

| 路径 | 内容 |
| --- | --- |
| [src](src/) | 依编号拼接的游戏逻辑与画面，浏览器入口单独放在末尾 |
| [web](web/) | 离线页面模板 |
| [cocos](cocos/) | Cocos Creator 工程、场景和平台适配 |
| [scripts](scripts/) | 构建、演示生成、变更记录和校验 |
| [tests](tests/) | 回归测试与独立演示数据 |
| [docs](docs/) | 玩法、需求表、交接资料和实机图 |

## 开发与验证

- `node scripts/project.cjs test` 或 `npm test` 重新构建并运行五组回归测试。
- `node scripts/project.cjs check` 或 `npm run check` 对照上一次记录检查文件变化。
- `node scripts/project.cjs release "摘要" "验证、兼容性与遗留事项"` 构建、测试并写入变更记录。
- `node scripts/project.cjs record "摘要" "详情"` 仅登记文档或阶段性修改。

网页产物和 `cocos/assets/scripts/Play.ts` 由源码生成，无需提交。测试覆盖游戏逻辑，Cocos 原生构建和抖音真机需要另行验证。

[使用说明](docs/guide.md) · [需求表](docs/requirements.xlsx) · [交接文档](docs/handoff.md) · [实机图](docs/screenshots/) · [项目规范与变更记录](AGENTS.md)
