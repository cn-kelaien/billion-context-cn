# billion-context-cn · billion-context 简体中文开箱版

[![GitHub](https://img.shields.io/badge/GitHub-cn--kelaien%2Fbillion--context--cn-181717)](https://github.com/cn-kelaien/billion-context-cn)
[![npm](https://img.shields.io/badge/npm-billion--context--cn-CB3837)](https://www.npmjs.com/package/billion-context-cn)
[![基于上游](https://img.shields.io/badge/upstream-billion--context%200.1.219-blue)](https://github.com/ranxianglei/billion-context)

> **完整安装，不是只有提示词。** 安装本包就等于安装完整的 [billion-context](https://github.com/ranxianglei/billion-context) 插件（压缩代理、DSH 原生插件、上下文压缩工具、Web 面板、文档等一并包含），并且**默认即用中文提示、无需任何手工配置**。警告⚠️：如果想让ai直接帮你装，请开一个新会话让ai操作，不要在已经有多轮对话的会话中操作

## 这是什么

`billion-context-cn` 是上游 `billion-context` 的简体中文本地化发行版（基于上游 **0.1.219** 已发布构建产物，commit `9c4e7d4b`）。多轮长对话中，上游内置的英文压缩提示与英文提醒会不断进入模型上下文，实测容易把模型“带”回英文思考，削弱全局“全程用中文思考”的指令。本发行版把提示词层改为简体中文，其余能力与上游保持一致：

- **四段默认压缩规则**（`compressPhilosophy`、`howToCompressRules`、`tier2DistillRules`、`tier3CondenseRules`）默认即为简体中文，同时用于系统提示与提醒消息；
- **内置 `zh-cn` 提示包**（`shipped:zh-cn`），其中 `promptSections`（ACP 标签说明、工具使用说明、摘要使用说明、压缩哲学、何时不压缩、如何压缩）、`nudgeSections`（普通提醒抬头、紧急提醒抬头、二级/三级指引）与五个压缩工具的**工具描述和参数描述**均为中文；
- **开箱默认启用**：未配置 `compress.promptPack` 时自动解析为内置 `zh-cn`；显式设置 `"promptPack": "default"` 仍可回到上游英文表面；
- 完整保留上游发行包的 `dist/`、`hermes-plugin`、`paper`、`website`、文档等文件；不修改压缩算法、接口与数据格式。
- 
为什么要开发

我在dsh中开发思维链插话插件时，要求大模型思维链应当保持使用中文思考，但发现随着对话轮次增加，思维链总是越来越倾向于使用英文，在大约到第七轮对话后，就会彻底漂移完全使用英文对话，根据llm的原理，下一个token由之前的token决定，在前轮次全部都是中文输入输出的情况下，不应该出现这种情况，因此我猜测可能是billion-context在压缩时大量输入英文提示词的原因，为此我单开对话，在完全相同的环境下使用相同的提示词，以是否启用billion-context为唯一变量，进行了试验，（漂移轮是指除引用部分外的大模型思考内容几乎完全变为英文的轮次，由于我的开发任务需要大量引用专有名词和文件路径，所以部分轮次英文字符占比高是正常的，，关键看是否发生漂移，即在图上是否被黄色区域覆盖）可以看到，在第七轮之后，开启billion-context的情况下，思维链彻底摆脱了通过skills给它的约束，完全转由英文思考，哪怕我在后续尝试对话干涉也无法制止，而未开启billion-context的对照组在同样的环境和提示词下，始终保持中文思考未偏移
<img width="865" height="524" alt="image" src="https://github.com/user-attachments/assets/d4dab98d-fce3-4472-875b-aabd7c185b9b" />
后续我尝试通过更改billion-context的提示词，翻译为中文来降低压缩过程中引用的英文字符含量（约降低了80%），使用更新后的插件按同样的方法在全新的设备上继续进行实验（对应曲线为C），结果让人欣喜，载入中文提示符之后，在原漂移轮均未出现漂移现象，之后我使用更新后的版本，新的的会话也没有出现语言偏移
<img width="865" height="548" alt="image" src="https://github.com/user-attachments/assets/51489e8a-6d10-497c-9087-4395959feecb" />
后续附上发现这个问题时的情况图

<img width="865" height="545" alt="image" src="https://github.com/user-attachments/assets/8802854c-c1e3-4c90-acbf-dd0a31397696" />

<img width="865" height="733" alt="image" src="https://github.com/user-attachments/assets/f496be92-86ea-434f-b366-32dc3d0bcf8f" />

<img width="865" height="762" alt="image" src="https://github.com/user-attachments/assets/86d2b8dd-1fa3-4f85-b85a-10fdd160ae1f" />

> ⚠️ 这是社区中文化衍生版，**不是上游官方项目**。上游署名、许可证（MIT + 署名附加条款）与修改说明见根目录 [NOTICE.md](NOTICE.md) 与 [LICENSE](LICENSE)。

## 安装

### 前置条件

- Node.js **≥ 20**（上游要求；推荐 Node 22/24 LTS）；
- 与上游兼容的宿主：DeepSeek Harness（DSH）、Claude Code、Codex、OpenCode、pi 等（中文默认规则位于共享的 `dist`，因此各宿主均享用中文提示）。本发行版已在 **DeepSeek Harness `0.4.0-rc.1`**（Windows desktop profile）上验证插件装载与压缩工具调用，并核对了 0.4 的客户端插槽契约；更早的 DSH 版本未声明兼容范围。

> 如果你之前装过上游 `billion-context`，请先卸载/停用旧包，避免两个版本同时加载、端口与工具重复。

### 方式一：作为 DSH 插件安装（推荐）

**1）使用 DSH CLI（可管理该 profile 时）**

```powershell
dsh plugin --profile <你的 profile 名> add billion-context-cn
```

安装完成后打开该 profile 的 `package.json`，确认：

```json
{
  "dependencies": { "billion-context-cn": "1.0.1" },
  "dsh": {
    "profile": {
      "bundles": ["...", "billion-context-cn"]
    }
  }
}
```

`dsh.profile.bundles` 中必须包含 `"billion-context-cn"`（若插件命令没有自动加入，请手动补上），然后**完全退出并重启 DSH（桌面版需重启桌面应用，不只是刷新页面）**。

**2）DSH 桌面版手动安装（当 `desktop` profile 被应用独占、CLI 拒绝操作时）**

DSH 桌面应用独占 `desktop` profile。若你的 DSH 版本提供图形化插件管理入口，可优先在应用内按 npm 包名 `billion-context-cn` 安装；否则按下面步骤手工安装（Windows 示例，其他系统把 `%USERPROFILE%` 换成 `~`）：

```powershell
# 0. 完全退出 DSH 桌面应用，确认后台 DeepSeek Harness 进程已结束

# 1. 进入你的 DSH profile 目录（名称以实际为准，常见为 desktop）
Set-Location "$env:USERPROFILE\.dsh\profiles\desktop"

# 2. 用 pnpm 把本包加入该 profile（需要 Node.js 20+ 与 pnpm）
pnpm add billion-context-cn

# 3. 编辑本目录下的 package.json：
#    - dependencies 中出现 "billion-context-cn"
#    - dsh.profile.bundles 数组加入 "billion-context-cn"
#    如原有 "billion-context" 旧依赖与 bundles 条目，请移除

# 4. 重新启动 DSH 桌面应用
```

说明：DSH 加载 profile 依赖的 `dsh.bundle.patch.yml` 时会自动挂载 `bili-native` 与 `bili-compaction-gate` 两个条目并停用原生自动压缩——这与上游完全一致；`billion-context-cn` 的补丁已把条目模块名改为本包名，无需手工改任何 patch。

**3）从本仓库源码/本地安装（可选，适合离线或改代码）**

```powershell
git clone https://github.com/cn-kelaien/billion-context-cn.git
Set-Location .\billion-context-cn
npm pack                     # 生成 billion-context-cn-1.0.1.tgz
# 然后在 DSH profile 目录：pnpm add <tgz 的绝对路径>
# 并把 "billion-context-cn" 加入 dsh.profile.bundles
```

> 本仓库已提交构建好的 `dist/`，可以直接打包；不需要也不应该运行上游的 TypeScript 构建脚本。

### 方式二：全局安装（非 DSH 宿主 / 使用 `bili` 启动器）

```powershell
# Windows（默认前缀在用户目录，无需管理员）
npm install -g billion-context-cn

# Linux / macOS（推荐用户级前缀，无需 sudo）
npm install -g billion-context-cn --prefix=~/.local
```

安装后提供 `bili` 与 `bili-proxy` 两个命令（与上游一致）。具体客户端用法请参考上游中文文档（已随包保留在 [docs/upstream/README.zh-CN.md](docs/upstream/README.zh-CN.md) 及 [README.zh-CN.md](docs/upstream/README.zh-CN.md)），例如 `bili claude`、`bili codex` 等启动器；**注意**：请直接把上游文档中的包名 `billion-context` 换成 `billion-context-cn`（`npm install -g billion-context-cn`）；如果某条 `bili plugin install ...` 命令内部写死了上游包名而安装了别的版本，请以本页说明的 DSH 安装方式或该客户端的原生安装方式为准，不要混装两套。

## 验证是否生效

1. 安装并**重启宿主**（DSH 桌面版要完全退出重开；插件宿主内嵌代理，旧进程会一直运行内存里的旧提示）。
2. 打开一个**新会话**（旧会话可能沿用已缓存的提示词/工具定义）。
3. 观察以下任一项：
   - 让模型触发一次上下文压缩提醒（或等提醒出现），提醒抬头与规则说明应为中文（例如“这是一次提醒：尽早压缩……”，而不是 `This is an efficiency nudge...`）；
   - 工具列表中 `compress`、`decompress`、`search_context`、`acp_status`、`acp_cache` 的描述为中文；
   - 在 DSH profile 的 `billion-context` 代理诊断中，`/__bili/packs` 应列出 `zh-cn`（来源 `shipped:zh-cn`），未配置 `promptPack` 时 `/__bili/config` 或实际渲染出的系统提示使用中文。
4. 不需要、也不建议再往 `~/.config/billion-context/billion-context.json` 里手写 `promptPack` 或 `prompts`；内置已经生效。
   > 如果 `~/.config/billion-context/packs/` 下还留有旧版手工复制的同名 `zh-cn.json`，它会遮蔽内置的 `shipped:zh-cn`；请先备份并移走该文件，再重新检查 `/__bili/packs`。

> 想显式声明或临时切回英文：
>
> ```json
> { "compress": { "promptPack": "zh-cn" } }
> ```
>
> 把 `"zh-cn"` 改为 `"default"` 即回到上游英文表面。配置文件路径：Windows `%USERPROFILE%\.config\billion-context\billion-context.json`，Linux / macOS `~/.config/billion-context/billion-context.json`（或 `$XDG_CONFIG_HOME/billion-context/billion-context.json`）。

## 卸载与回退

- **DSH**：从 profile 的 `dsh.profile.bundles` 中移除 `"billion-context-cn"`，再从依赖中移除该包（`dsh plugin --profile <name> remove billion-context-cn` 或在该 profile 目录执行 `pnpm remove billion-context-cn`），重启 DSH。移除后上游的 `bili-compaction-gate` 与 `bili-native` 条目一并消失，DSH 自带的自动压缩策略恢复。
- **全局**：`npm uninstall -g billion-context-cn`（Linux / macOS 加同样的 `--prefix`）。
- **切换回上游**：卸载本包后按上游 README 安装 `billion-context` 即可；两者不要同时启用。
- **想临时关掉中文**：保留本包，只把配置中的 `compress.promptPack` 设为 `"default"`（四段默认规则仍为中文，因为已内嵌替换；要完整英文需装回上游）。

## 做了哪些修改

| 位置 | 修改 |
| --- | --- |
| `dist/chunks/bili-GMQIBOHH.js` | `COMPRESS_PHILOSOPHY`、`HOW_TO_COMPRESS_RULES`、`TIER2_DISTILL_RULES`、`TIER3_CONDENSE_RULES` 四个默认规则常量的值替换为简体中文（即 `defaultPrompts` 默认四段）。 |
| `dist/chunks/bili-Z22UTLRN.js` | 新增内置包 `zhCnPack`（`name: "zh-cn"`、`source: "shipped:zh-cn"`），并接入 `shippedPacksSource.resolve/list`；`resolveCompressSurfaceDetailed` 中 `s.promptPack` 为空时默认取 `"zh-cn"`。 |
| `package.json` | 包名改为 `billion-context-cn`，版本 `1.0.0`（当前 `1.0.1`），作者保留 `ranxianglei` 并新增贡献者 `cn-kelaien`，仓库/主页/issue 指向本项目；移除上游 devDependencies 与仅在源码仓库可用的构建脚本，避免从 git 安装时触发不存在的脚本。 |
| `dsh.bundle.patch.yml` | 仅把两个插入项的模块名改为 `billion-context-cn` 与 `billion-context-cn/dsh-compaction-gate`；其余行为与上游一致。 |
| `README.md`、`NOTICE.md`、`zh-cn/`、`tools/` | 中文说明、署名与许可说明、中文提示包资源与可复现的构建/校验脚本（上游 `README.*` 原样移动到 `docs/upstream/`）。 |

中文提示包内容（`zh-cn/zh-cn.json`）完全来自本项目维护的译文：四段承重规则的译文在 `zh-cn/texts/`，其余段落、提醒文案与工具描述在 `zh-cn/zh-cn.json`。构建脚本 `tools/build-cn.mjs` 会把它们写进构建产物；`tools/verify-cn.mjs` 可直接 import 构建产物做离线断言。

### 重新构建

```powershell
# 需要先准备一个上游 billion-context@0.1.219 的安装目录作为输入
node tools/build-cn.mjs --upstream "<billion-context 包目录>" --out ".\release"
node tools/verify-cn.mjs ".\release"   # 需能解析 zod 等运行依赖
```

上游版本变化后如 `dist` 结构改变，构建脚本会在定位不到预期代码时**直接报错**，不会静默产出坏包；请按新版本重新核对补丁点。

### 发布到 npm

发布由 `.github/workflows/publish.yml` 完成：推送 `v*` 标签（如 `v1.0.1`）时，工作流会校验标签与 `package.json` 的 `version` 一致、执行打包检查，然后运行 `npm publish --access public`。首次使用前需在 GitHub 仓库的 Settings → Secrets and variables → Actions 中添加 `NPM_TOKEN`（npm 访问令牌，需具备本包的发布权限）。

## 实测数据（为什么默认启用中文）

我们在 2026-12-23 用同一个模型（deepseek-flash）、同一套 15 条真实用户消息重放了原始会话，做四组对照。纵坐标统计的是**思考文本中拉丁字母（A–Z、a–z）占全部字符的比例**，“英文主导步”定义为非空思考步中汉字占比 < 5% 且字符数 ≥ 30：

| 组别 | 说明 | 英文主导思考步 | 思考文本英文占比 | 第 7 / 11 / 15 轮英文占比 |
| --- | --- | --- | --- | --- |
| A 原对话 | 桌面环境，启用上游英文提示 | 19 / 98（19.4%） | 54.9% | 69.3% / 68.8% / 77.7% |
| A′ 复现 | headless，启用上游英文提示 | 8 / 63（12.7%） | 46.7% | 67.3% / 67.5% / 69.7% |
| B 关闭对照 | headless，未启用压缩插件 | 0 / 72（0%） | 37.2% | 22.1% / 34.4% / 52.9% |
| C 本方案 | headless，启用压缩插件 + 中文提示包 | **0 / 65（0%）** | **35.9%** | **26.9% / 34.0% / 48.2%** |

- 原会话从第 4 轮起零星、第 7 轮起明显出现整步英文思考；第 7、11、15 轮英文占比达到 69%–78%，对应模型大量阅读英文源码/插件文件的任务。
- 启用中文提示后（C 组），全部 65 个非空思考步中**没有任何一步被英文主导**，英文占比整体低于原对话，也低于同为英文提示的复现组；关键轮（7/11/15）比英文提示的复现组低 40+ 个百分点，已接近“完全不开压缩插件”的水平。
- **诚实说明**：C 组英文占比（35.9%）与关闭对照 B 组（37.2%）基本同档，并未低于“完全不开插件”的 B 组；关键轮（7 / 11 / 15）的英文占比也仍高于 B 组。这是因为思考中必须保留代码、路径、命令、工具名等英文内容，且本插件仍有少量硬编码英文提醒片段（见下）。另外复现组有 2 轮、C 组有 2 轮因 240 秒超时被截断；这是单机同日实验，样本量和环境有限，结论应理解为“显著缓解”，不是“任何模型、任何任务下 100% 中文”。

完整实验报告与图表留存于开发记录（`REPORT_AB.md`、`REPORT_ZH_PACK.md`、`english_ratio_zh_linechart.png`，未随 npm 包发布；可在项目仓库历史讨论中查看摘要）。

## 已知限制与残留英文

1. **少量硬编码英文无法由提示包覆盖**：例如提醒中的上下文明细标签（`system`、`tool`、`summaries`、`code`、`text`）、部分固定提示句（“No specific ranges detected…”、“ONE call, ONE string…”、tier 提醒的触发标题等）以及部分工具返回值/错误文本。它们是上游构建产物里的硬编码字符串；本发行版优先保证承重规则、系统提示段落、提醒抬头/tier 指引与五个工具描述为中文，未逐一重写所有硬编码句（逐句替换风险更高，待上游改善后在后续版本处理）。
2. **不改模型、宿主或上游行为**：DSH 自身仍有英文系统提示、技能目录、英文工具输出与源代码；这些内容仍可能诱发英文。中文思考是软约束，本插件只负责减少自己带入的英文“牵引”。
3. **版本基线**：本版基于上游 0.1.219 构建产物补丁，不是上游 TS 源码的完整重建；上游发布新版本后需要重新运行构建脚本并对新版本做回归验证。
4. **验证范围**：端到端实测在 Windows + DeepSeek Harness 上完成；其他宿主沿用同一套 `dist`，但未逐一实测。

## 许可、署名与致谢

- 本发行版基于 [billion-context](https://github.com/ranxianglei/billion-context)（作者 ranxianglei），并随包内置 [acp-kernel](https://github.com/ranxianglei/acp-kernel)。完整许可证（MIT License + Additional Term — Attribution on Product Surfaces）见 [LICENSE](LICENSE)，署名与修改清单见 [NOTICE.md](NOTICE.md)。
- 中文规则、中文提示包与中文化补丁由 cn-kelaien 维护。感谢上游作者 ranxianglei 以及所有上游贡献者；没有上游的出色工作就没有本发行版。欢迎通过 [GitHub Issues](https://github.com/cn-kelaien/billion-context-cn/issues) 反馈中文翻译问题或使用问题；若问题与上游功能相关，也建议同时向上游反馈。

## 版本记录

- **1.0.1**（2026-12-25）：修复 DSH 客户端模块注册 id 与 `plugins.bundle.config` 槽位 key 仍为上游 `billion-context`，导致「loaded without registering "billion-context-cn"」并触发页面插件同步失败的问题；构建脚本与离线校验脚本新增对应断言。
- **1.0.0**（2026-12-24）：首个简体中文开箱版。基于上游 billion-context 0.1.219（commit `9c4e7d4b`），内嵌四段中文默认压缩规则、内置 `zh-cn` 提示包并默认启用；包名与 DSH bundle 模块名改为 `billion-context-cn`；补齐中文说明、署名与离线构建/校验工具。
