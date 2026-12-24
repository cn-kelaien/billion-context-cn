# 署名与许可说明（NOTICE）

本仓库 `billion-context-cn` 是 [billion-context](https://github.com/ranxianglei/billion-context) 的简体中文本地化衍生发行版，**不是上游官方项目，也不代表上游维护者**。

## 上游作品

- 名称：billion-context（内核组件：acp-kernel）
- 作者 / 版权：Copyright (c) 2026 ranxianglei
- 上游仓库：<https://github.com/ranxianglei/billion-context>
- 内核仓库：<https://github.com/ranxianglei/acp-kernel>
- 本发行版基于：**billion-context 0.1.219** 的已发布构建产物（`dist/build-info.json` 中 `commit` 为 `9c4e7d4b`，原发布渠道 `main`）
- 许可：MIT License + Additional Term — Attribution on Product Surfaces；完整条文见根目录 [LICENSE](LICENSE)（保留上游原文，未做删改）。

## 中文版修改（维护者：cn-kelaien）

本仓库在完整保留上游发行包（`dist/`、文档、hermes-plugin、paper、website 等）的基础上做了以下修改；修改部分同样按 MIT 许可提供，并继续遵守上游的署名附加条款：

1. 把 `dist/chunks/bili-GMQIBOHH.js` 中四段默认压缩规则（`compressPhilosophy`、`howToCompressRules`、`tier2DistillRules`、`tier3CondenseRules`）的默认值替换为简体中文；
2. 在 `dist/chunks/bili-Z22UTLRN.js` 的内置提示包源（`shippedPacksSource`）中注册 `zh-cn` 提示包，其 `promptSections`、`nudgeSections`、`toolPrompts` 来自本仓库维护的 `zh-cn/zh-cn.json`；
3. 未显式配置 `compress.promptPack` 时默认选用 `zh-cn`，安装并重启后无需手工配置即可使用中文提示；显式设置 `"promptPack": "default"` 时仍使用上游英文表面；
4. 包名改为 `billion-context-cn`，`dsh.bundle.patch.yml` 中两个插入项的模块名同步改为 `billion-context-cn` 与 `billion-context-cn/dsh-compaction-gate`；
5. 根目录 `README.md`、`NOTICE.md`、`zh-cn/` 与 `tools/` 由本仓库维护；上游的 `README.*` 原样移至 `docs/upstream/` 仅供参考，其安装命令中的包名仍是上游包名 `billion-context`。

## 上游署名附加条款

依据上游 LICENSE 的 Additional Term：本产品及其文档显著说明其使用了 **billion-context**（并随包内置内核组件 **acp-kernel**），附上游项目链接：

- 使用了 [billion-context](https://github.com/ranxianglei/billion-context)，作者 ranxianglei；
- 内核组件 [acp-kernel](https://github.com/ranxianglei/acp-kernel) 的版权归上游作者所有。

若您将本中文版再分发或集成到其他产品或服务，请保留根目录 `LICENSE`、本 `NOTICE.md` 及上述署名链接。上游代码与文档的版权归 ranxianglei 所有；中文化补丁与中文文档的版权归 cn-kelaien 所有。
