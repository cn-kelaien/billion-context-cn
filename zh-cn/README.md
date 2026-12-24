# zh-cn 中文提示包资源

本目录是 `billion-context-cn` 随包附带的中文资产与手动配置备份。

| 文件 | 用途 |
| --- | --- |
| `zh-cn.json` | 上游格式的提示包（`name: "zh-cn"`，含 `promptSections`、`nudgeSections`、`toolPrompts`）。在 `billion-context-cn` 中它已经内置为 `shipped:zh-cn` 并在未配置 `promptPack` 时默认启用，正常使用**无需**复制或配置。 |
| `texts/*.txt` | 四段承重压缩规则的中文原文（`compressPhilosophy`、`howToCompressRules`、`tier2DistillRules`、`tier3CondenseRules`）。构建脚本会把它们写入 `dist` 的默认规则，使其在系统提示与提醒消息中默认中文。 |
| `billion-context.sample.json` | 完整配置样例（含 `promptPack` 与四段 `prompts`），用于**上游原版** `billion-context` 的手动汉化，或在需要显式覆盖时参考。 |

## 只安装上游原版 `billion-context` 时的手动用法

> 下面的步骤只对上游原版需要；安装 `billion-context-cn` 的用户可跳过。

1. 把 `zh-cn.json` 复制到用户提示包目录：

   - Windows：`%USERPROFILE%\.config\billion-context\packs\zh-cn.json`
   - Linux / macOS：`~/.config/billion-context/packs/zh-cn.json`（设置了 `XDG_CONFIG_HOME` 时为 `$XDG_CONFIG_HOME/billion-context/packs/zh-cn.json`）

2. 把 `billion-context.sample.json` 复制为同目录上一级的 `billion-context.json`。若你已经有配置文件，请**合并** `compress` 下的 `promptPack`、`acknowledgePromptsRisk` 与 `prompts` 三个字段，保留原有的 `providers` 等设置，不要整文件覆盖。

3. 重启 DSH / 客户端（或重启对应代理进程）后生效。

手动方式只汉化提示词层；上游构建产物里仍有一些硬编码英文片段（例如提醒的 token 明细标签等）。`billion-context-cn` 已经把提示包内置并把四段默认规则改成中文，所以安装后开箱即是中文。

## 在 `billion-context-cn` 中如何显式指定或关闭

- 默认：无需任何配置，未设置 `compress.promptPack` 时自动使用内置 `zh-cn`；
- 显式指定：配置文件写 `{"compress":{"promptPack":"zh-cn"}}` 即可（内置包已带中文四段默认规则，无需 `acknowledgePromptsRisk` 与 `prompts` 覆盖）；
- 回到上游英文提示：配置 `{"compress":{"promptPack":"default"}}`；
- 你原先为上游原版写的 `packs/zh-cn.json` 与 `promptPack:"zh-cn"` 配置仍然兼容（用户包优先于内置 `shipped:zh-cn`）。
