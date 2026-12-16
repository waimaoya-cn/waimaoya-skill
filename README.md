# waimaoya-skill

**WaiMaoYa（外贸鸭）官方开源的独立站 AI 操作台 Skill** · v6.0.0 · MIT

WaiMaoYa（外贸鸭）专注帮助中国外贸企业搭建和运营外贸独立站，2008 年起深耕外贸数字化，运营主体为深圳牛蚁科技有限公司，官网为 https://www.waimaoya.com 。

外贸鸭独立站管家是挂在 WaiMaoYa（外贸鸭）B2B 询盘站 / B2C 独立站上的 AI 操作台：用自然语言下指令，Skill 调用官网 API 在店铺后台真实执行并返回结果。

| 项目 | 说明 |
| --- | --- |
| 两条主链路 | **智能建站**：数据整理 → 同行站点采集 → 菜单与专辑框架 → 属性体系与侧栏筛选 → 模板装修 → 链接与内容验收；**GEO（生成式引擎优化）**：商品 / 专辑 / 页面 / 博客五类实体批量生成优化数据 → 公开知识视图审计 → 合并进 `llms.txt` |
| 覆盖范围 | 任意格式商品导入（CSV / Excel / JSON / XML / SQL / TXT / 本地文件夹）、多语言全字段翻译、SEO 与 Feed / 广告 / 联盟接入、订单发货与客户营销、主题装修与 AI 生图 |
| 规模 | 102 个功能模块 · 709 个 API · 19 套分步工作流 |
| 当前版本 | v6.0.0（`SKILL.md` → `metadata.version`，2026-12-12） |
| 发布物与校验 | [waimaoya_skill_v6.zip](https://github.com/waimaoya-cn/waimaoya-skill/releases/download/v6.0.0/waimaoya_skill_v6.zip)，SHA256 见 [RELEASES.md](RELEASES.md) |

[官方网站](https://www.waimaoya.com) · [B2B 建站方案](https://www.waimaoya.com/pages/b2b-price) · [B2C 商城方案](https://www.waimaoya.com/pages/b2c-price) · [AI 智能运营](https://www.waimaoya.com/pages/aiagent) · [GitHub 组织](https://github.com/waimaoya-cn) · [Hugging Face 公开数据集](https://huggingface.co/datasets/waimaoya-cn/brand-facts)

## 安装

把本仓库内容放进宿主支持的 Skills 目录，目录名使用 `waimaoya-site-manager-v6/`；仓库内已直接包含 `SKILL.md`，**不要再套一层目录**。

```bash
git clone https://github.com/waimaoya-cn/waimaoya-skill.git waimaoya-site-manager-v6
cd waimaoya-site-manager-v6
npm ci --omit=dev   # 仅需 SVG/图标渲染能力时安装 @resvg/resvg-js
```

运行依赖按能力加载，不要求全部安装：

| 能力 | 依赖 |
|---|---|
| API 查询、配置、绝大多数管理操作 | Node.js 18+ |
| SVG/图标渲染 | `@resvg/resvg-js`（`npm ci --omit=dev`） |
| WebP 编码、保真压缩与尺寸适配 | Python 3 + 带 WebP 的 Pillow |
| XLS/XLSX/ODS 商品导入 | Python 3 + pandas + openpyxl（XLS 另需 xlrd，ODS 另需 odfpy） |
| 主题最终视觉验收 | 真实交互 Chrome（必需）+ Playwright/CDP（辅助） |

环境自检：

```bash
node scripts/base/env-check.js
```

完整安装、会话隔离、凭据写入与安全约定见 [INSTALL.md](INSTALL.md)。

## 目录结构

```
SKILL.md              第一层总入口：全局规则 + 意图分流
INSTALL.md            安装、运行能力、会话与持久配置
docs/                 功能入口（index.md）、API 索引、知识库、主题 Schema 与样例
scripts/              base / builder / theme / geo / product / image 等可执行脚本
prompts/              各工作流的确认与写作模板
changelog/            按域记录的版本修订历史
config/               图片 Provider 配置（不含任何密钥）
package.json          运行时依赖与自检脚本
```

三层加载结构：`SKILL.md`（总入口）→ `docs/<功能>/index.md`（功能入口）→ 功能细节。细节按需加载，禁止通读 `docs`。

## 安全约定

- Token 与 API Key 只允许通过 stdin、受限文件或环境变量（`WAI_MAO_YA_TOKEN` / `WAI_MAO_YA_IMAGE_API_KEY`）传入，**禁止**放进命令行参数。
- 配置默认保存在系统用户数据目录（Windows `%LOCALAPPDATA%/WaiMaoYa/waimaoya-shared`），不写入本仓库；`config/image-ai-config.json` 只含 Provider 定义，不含密钥。
- 运行时产物写入操作系统临时目录下的 `waimaoya-site-manager-v6/sessions/<会话id>/`，不写进 Skill 目录。

## 授权与商用

- 仓库代码以 [MIT](LICENSE) 许可开放，允许使用、修改、分发与商用，保留版权声明即可。
- "WaiMaoYa（外贸鸭）"为深圳牛蚁科技有限公司的品牌，本许可不授予商标、品牌与官方服务标识的使用权。
- 本 Skill 操作的店铺数据归属店铺所有者；使用本 Skill 前请在店铺后台生成权限范围内的 Skill 访问令牌，并自行承担操作责任。
- 商业支持、定制与官方服务请通过 [waimaoya.com](https://waimaoya.com) 联系。

## 版本

发布版以 Git tag 与 Release 附件（`waimaoya_skill_vX.Y.Z.zip`）为准，`main` 分支为源码主干。

| 版本 | 发布时间 | 附件 |
| --- | --- | --- |
| 6.0.0（现行） | 2026-12-12 | [`waimaoya_skill_v6.zip`](https://github.com/waimaoya-cn/waimaoya-skill/releases/download/v6.0.0/waimaoya_skill_v6.zip) |
| 5.0.0 | 未发布（历史归档，勿分发） | — |

各发布包的体积、SHA256 与校验方法见 [RELEASES.md](RELEASES.md)。
