#!/usr/bin/env node
// billion-context-cn 离线校验：直接 import 构建后的 dist，核对中文默认规则、内置 zh-cn 提示包、
// 默认启用行为，以及系统提示 / 普通、紧急、二级、三级提醒的中文状态。
//
// 用法：node tools/verify-cn.mjs <构建输出目录>
// 需要该目录能够解析运行依赖（import 时会加载 zod 等），例如放入带 node_modules 的安装环境，
// 或临时链接依赖目录（发行仓库本身不提交 node_modules）。
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = path.resolve(process.argv[2] || '.');
const gmqUrl = pathToFileURL(path.join(dir, 'dist/chunks/bili-GMQIBOHH.js')).href;
const z22Url = pathToFileURL(path.join(dir, 'dist/chunks/bili-Z22UTLRN.js')).href;
const gmq = await import(gmqUrl);
const z22 = await import(z22Url);

const han = (s) => (s.match(/[\u4e00-\u9fff]/g) || []).length;
const ascii = (s) => (s.match(/[A-Za-z]/g) || []).length;
const longestRun = (s) => Math.max(0, ...(s.match(/[A-Za-z]+/g) || []).map((x) => x.length));
function stats(text) {
  const chars = text.length;
  const h = han(text), a = ascii(text);
  return { chars, han: h, hanPct: +(100 * h / chars).toFixed(1), asciiLetters: a, asciiPct: +(100 * a / chars).toFixed(1), longestLatinRun: longestRun(text) };
}
const failures = [];
function check(cond, msg) { if (!cond) failures.push(msg); }

// 1) 四段默认规则已是中文且与随包文本一致
const rules = ['compressPhilosophy', 'howToCompressRules', 'tier2DistillRules', 'tier3CondenseRules'];
const ruleReport = {};
for (const k of rules) {
  const expect = fs.readFileSync(path.join(dir, 'zh-cn', 'texts', k + '.txt'), 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '');
  const actual = gmq.defaultPrompts[k];
  check(actual === expect, `defaultPrompts.${k} 与 zh-cn/texts/${k}.txt 不一致`);
  ruleReport[k] = stats(actual);
  check(han(actual) > 50, `defaultPrompts.${k} 汉字过少`);
}

// 2) 默认（未配置 promptPack）解析到内置 zh-cn 包
const noConfig = z22.resolveCompressSurfaceDetailed({}, { projectDir: path.join(dir, '__no_project_packs__'), userDirs: [] });
check(noConfig.packName === 'zh-cn', '未配置 promptPack 时未解析到 zh-cn，实际: ' + noConfig.packName);
check(!!noConfig.surface?.promptSections && !!noConfig.surface?.nudgeSections && !!noConfig.surface?.toolPrompts, '内置 zh-cn 包 surface 不完整');
const explicitDefault = z22.resolveCompressSurfaceDetailed({ promptPack: 'default' }, { projectDir: path.join(dir, '__no_project_packs__'), userDirs: [] });
check(explicitDefault.packName === 'default' && Object.keys(explicitDefault.surface || {}).length === 0, '显式 promptPack:"default" 应保留上游英文表面（仅做兼容性核对）');
const explicitZh = z22.resolveCompressSurfaceDetailed({ promptPack: 'zh-cn' }, { projectDir: path.join(dir, '__no_project_packs__'), userDirs: [] });
check(explicitZh.packName === 'zh-cn', '显式 promptPack:"zh-cn" 未解析');
const packs = z22.listResolvedPacks ? z22.listResolvedPacks({ projectDir: path.join(dir, '__no_project_packs__'), userDirs: [] }) : null;
// 2.5) DSH 客户端注册 id 与插件配置槽位 key 必须等于包名，否则宿主报 loaded without registering
const clientFile = path.join(dir, 'dist/agent/dsh-native-client.js');
check(fs.existsSync(clientFile), '缺少 DSH 客户端产物 dist/agent/dsh-native-client.js');
const client = fs.existsSync(clientFile) ? fs.readFileSync(clientFile, 'utf8') : '';
check(client.includes('window.__ModuleLoader__.load({ id: "billion-context-cn", factory'), 'DSH 客户端模块注册 id 不是 billion-context-cn');
check(client.includes('ctx.slots.register({ name: "plugins.bundle.config", key: "billion-context-cn", locale: NS }, panel(false))'), 'DSH 客户端 plugins.bundle.config 槽位 key 不是 billion-context-cn');
check(!client.includes('window.__ModuleLoader__.load({ id: "billion-context", factory'), 'DSH 客户端仍注册上游 billion-context 模块 id');
check(!client.includes('key: "billion-context", locale: NS'), 'DSH 客户端仍使用上游 billion-context 配置槽位 key');


// 3) 系统提示（默认 prompts + 内置 pack 的 promptSections）
const sys = gmq.buildCompressSystemPrompt(gmq.defaultPrompts, noConfig.surface.promptSections);
const sysStats = stats(sys);
check(sysStats.hanPct >= 30, '系统提示汉字占比过低: ' + sysStats.hanPct);
check(!sys.includes('Compression Philosophy:') && !sys.includes('HOW TO COMPRESS'), '系统提示中仍含英文默认段落标题');

// 4) 提醒渲染：普通 / 紧急 / 二级 / 三级（使用内置 zh-cn 包 nudgeSections）
const baseDecision = { tier: null, contextBreakdown: undefined, compressibleRanges: [], protectedRanges: [], activeBlockSpans: [], breakdown: {} };
const decisions = {
  gentle: { ...baseDecision },
  emergency: { ...baseDecision, breakdown: { overLimit: true } },
  tier2: { ...baseDecision, tier: 2, tierTargetBlocks: [{ blockId: 'b1', tier: 1, effectiveMessageIds: ['m00001', 'm00002'], compressedTokens: 1200, summary: '测试用摘要内容', topic: '测试主题' }, { blockId: 'b2', tier: 1, effectiveMessageIds: ['m00003'], compressedTokens: 800, summary: '', topic: '' }] },
  tier3: { ...baseDecision, tier: 3, tierTargetBlocks: [{ blockId: 'b1', tier: 2, effectiveMessageIds: ['m00001'], compressedTokens: 1200, summary: '测试用摘要内容', topic: '' }] }
};
const nudges = {};
for (const [name, decision] of Object.entries(decisions)) {
  const out = gmq.renderNudgeText(decision, gmq.defaultPrompts, noConfig.surface.nudgeSections, 'responses');
  nudges[name] = stats(out.text);
  check(han(out.text) > ascii(out.text), `${name} 提醒中汉字数未超过拉丁字母数`);
  nudges[name].head = out.text.replace(/\s+/g, ' ').slice(0, 60);
}

// 5) 工具提示覆盖存在的键
const toolKeys = Object.keys(noConfig.surface.toolPrompts || {}).sort();
check(['acp_cache', 'acp_status', 'compress', 'decompress', 'search_context'].every((k) => toolKeys.includes(k)), 'zh-cn 包 toolPrompts 缺少工具');
const toolReport = {};
for (const k of toolKeys) toolReport[k] = stats(noConfig.surface.toolPrompts[k].description || '');

const report = {
  ok: failures.length === 0,
  failures,
  packNameByDefault: noConfig.packName,
  explicitDefaultPack: explicitDefault.packName,
  shippedPacks: Array.isArray(packs) ? packs.map((p) => ({ name: p.name, version: p.version, source: p.source })) : packs,
  rules: ruleReport,
  systemPrompt: sysStats,
  nudges,
  tools: toolReport
};
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exitCode = 1;
