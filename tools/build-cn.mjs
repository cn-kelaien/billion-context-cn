#!/usr/bin/env node
// billion-context-cn 构建脚本：把上游 billion-context 已发布的构建产物改造成“中文开箱版”。
//
// 用法（Node.js >= 20）：
//   node tools/build-cn.mjs --upstream <已安装的 billion-context 包目录> --out <输出目录>
//
// 它只使用 Node 内置模块，不需要安装上游 devDependencies，也不联网。
// 做五件事：
//   1. 把 dist 里四段默认压缩规则（系统提示 + nudge 共用的 defaultPrompts）替换为中文；
//   2. 把 zh-cn 提示包注册进内置提示包源（shippedPacksSource），名字为 zh-cn；
//   3. 未显式配置 compress.promptPack 时默认使用 zh-cn（开箱即用）；
//   4. 把 DSH 客户端产物的模块 id 与 plugins.bundle.config 槽位 key 从上游 billion-context 改为本包 billion-context-cn；
//   5. 生成 billion-context-cn 的 package.json / dsh.bundle.patch.yml / README / LICENSE 等发行文件。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.resolve(HERE, '..');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--upstream') out.upstream = argv[++i];
    else if (a === '--out') out.out = argv[++i];
    else if (a === '--version') out.version = argv[++i];
    else if (a === '--help' || a === '-h') out.help = true;
    else throw new Error('未知参数: ' + a);
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
if (args.help || !args.upstream || !args.out) {
  console.log('用法: node tools/build-cn.mjs --upstream <billion-context 包目录> --out <输出目录> [--version 1.0.1]');
  process.exit(args.help ? 0 : 1);
}

const upstream = path.resolve(args.upstream);
const out = path.resolve(args.out);
const VERSION = args.version || '1.0.1';
const FIXED_DESC = 'billion-context 简体中文提示包（开箱即用，随 billion-context-cn 发行）';

if (out === path.parse(out).root || out.length < 8) throw new Error('拒绝使用输出目录: ' + out);
if (out === upstream || out.startsWith(upstream + path.sep) || upstream.startsWith(out + path.sep)) {
  throw new Error('输出目录不能与上游目录互相包含');
}

const upPkg = JSON.parse(fs.readFileSync(path.join(upstream, 'package.json'), 'utf8'));
if (upPkg.name !== 'billion-context') throw new Error('--upstream 不是 billion-context 包目录: ' + upPkg.name);
let buildInfo = {};
try { buildInfo = JSON.parse(fs.readFileSync(path.join(upstream, 'dist', 'build-info.json'), 'utf8')); } catch {}

// ---------- 读取中文资产 ----------
const pack = JSON.parse(fs.readFileSync(path.join(ASSETS, 'zh-cn', 'zh-cn.json'), 'utf8'));
pack.description = FIXED_DESC;
const TEXTS = {};
for (const name of ['compressPhilosophy', 'howToCompressRules', 'tier2DistillRules', 'tier3CondenseRules']) {
  const p = path.join(ASSETS, 'zh-cn', 'texts', name + '.txt');
  TEXTS[name] = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '');
}
const RULE_VARS = {
  compressPhilosophy: 'COMPRESS_PHILOSOPHY',
  howToCompressRules: 'HOW_TO_COMPRESS_RULES',
  tier2DistillRules: 'TIER2_DISTILL_RULES',
  tier3CondenseRules: 'TIER3_CONDENSE_RULES'
};
for (const k of Object.keys(RULE_VARS)) {
  if (!TEXTS[k] || TEXTS[k].length < 100) throw new Error('中文规则文本缺失或过短: ' + k);
}

// ---------- 1. 复制上游包（不含 node_modules/.git） ----------
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(upstream, out, {
  recursive: true,
  filter: (src) => {
    const b = path.basename(src);
    if (b === 'node_modules' || b === '.git') return false;
    return true;
  }
});

// 上游 README.* 保留到 docs/upstream/ 供参考；根 README.md 用我们的中文文档
const docsUpstream = path.join(out, 'docs', 'upstream');
fs.mkdirSync(docsUpstream, { recursive: true });
for (const f of fs.readdirSync(out)) {
  if (/^README(\..+)?$/i.test(f) && fs.statSync(path.join(out, f)).isFile()) {
    fs.renameSync(path.join(out, f), path.join(docsUpstream, f));
  }
}

// 复制本仓库的文档、zh-cn 目录、tools 目录（就地重建时源与目标相同则跳过）
for (const item of ['README.md', 'NOTICE.md', 'zh-cn', 'tools']) {
  const src = path.join(ASSETS, item);
  const dst = path.join(out, item);
  if (!fs.existsSync(src)) throw new Error('资产缺失: ' + src);
  if (path.resolve(src) === path.resolve(dst)) continue;
  fs.rmSync(dst, { recursive: true, force: true });
  fs.cpSync(src, dst, { recursive: true });
}

// 规范化随包发布的 zh-cn.json 描述，并生成独立安装用的完整配置样例
pack.name = 'zh-cn';
if (!pack.version) pack.version = '1.0.0';
fs.writeFileSync(path.join(out, 'zh-cn', 'zh-cn.json'), JSON.stringify(pack, null, 2) + '\n');
const sample = {
  providers: {},
  compress: {
    promptPack: 'zh-cn',
    acknowledgePromptsRisk: true,
    prompts: { ...TEXTS }
  }
};
fs.writeFileSync(path.join(out, 'zh-cn', 'billion-context.sample.json'), JSON.stringify(sample, null, 2) + '\n');

// ---------- 2. 补丁 GMQ：四段默认规则改成中文 ----------
function findTemplateEnd(src, start) {
  let i = start + 1;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') { i += 2; continue; }
    if (c === '`') return i;
    if (c === '$' && src[i + 1] === '{') {
      let depth = 1;
      i += 2;
      while (i < src.length && depth > 0) {
        const d = src[i];
        if (d === '\\') { i += 2; continue; }
        if (d === '`') { i = findTemplateEnd(src, i) + 1; continue; }
        if (d === '{') depth++;
        else if (d === '}') depth--;
        i++;
      }
      continue;
    }
    i++;
  }
  throw new Error('模板字符串未闭合');
}

const gmqPath = path.join(out, 'dist', 'chunks', 'bili-GMQIBOHH.js');
let gmq = fs.readFileSync(gmqPath, 'utf8');
const gmqStats = {};
for (const [key, varName] of Object.entries(RULE_VARS)) {
  const prefix = 'var ' + varName + '=';
  const occurrences = gmq.split(prefix).length - 1;
  if (occurrences !== 1) throw new Error(`GMQ 中 ${prefix} 出现 ${occurrences} 次，预期 1 次（上游版本可能已变化）`);
  const start = gmq.indexOf(prefix);
  let j = start + prefix.length;
  while (gmq[j] === ' ') j++;
  if (gmq[j] !== '`') throw new Error(`${varName} 不是模板字符串，上游版本可能已变化`);
  const end = findTemplateEnd(gmq, j);
  const oldLen = end - j - 1;
  const next = JSON.stringify(TEXTS[key]);
  gmq = gmq.slice(0, start) + prefix + next + gmq.slice(end + 1);
  gmqStats[varName] = { oldLiteralChars: oldLen, newChars: TEXTS[key].length };
}
fs.writeFileSync(gmqPath, gmq);

// ---------- 3. 补丁 Z22：注册 zh-cn 内置包，并把未配置的默认 promptPack 指向 zh-cn ----------
const z22Path = path.join(out, 'dist', 'chunks', 'bili-Z22UTLRN.js');
let z22 = fs.readFileSync(z22Path, 'utf8');
const OLD_SHIPPED = 'var shippedPacksSource={id:"shipped",resolve(name){return name===chatPack.name?chatPack:null},list(){return[chatPack]}};';
if (z22.split(OLD_SHIPPED).length - 1 !== 1) throw new Error('Z22 的 shippedPacksSource 结构变化，无法定位（上游版本可能已变化）');
const surface = {};
for (const k of ['promptSections', 'nudgeSections', 'toolPrompts', 'adapters']) {
  if (pack[k] !== undefined) surface[k] = pack[k];
}
let surfaceJson = JSON.stringify(surface);
// 避免在产物源码里出现字面 XML 标签；运行时仍是同样的字符串
surfaceJson = surfaceJson.replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
const zhPackDecl = `var zhCnPack={name:"zh-cn",version:${JSON.stringify(pack.version)},description:${JSON.stringify(FIXED_DESC)},source:"shipped:zh-cn",surface:${surfaceJson}};`;
const NEW_SHIPPED = 'var shippedPacksSource={id:"shipped",resolve(name){return name===chatPack.name?chatPack:name===zhCnPack.name?zhCnPack:null},list(){return[chatPack,zhCnPack]}};';
z22 = z22.replace(OLD_SHIPPED, zhPackDecl + NEW_SHIPPED);

const OLD_DEFAULT = 'function resolveCompressSurfaceDetailed(s,dirs){const name=s.promptPack;';
const NEW_DEFAULT = 'function resolveCompressSurfaceDetailed(s,dirs){const name=s.promptPack??"zh-cn";';
if (z22.split(OLD_DEFAULT).length - 1 !== 1) throw new Error('Z22 的 resolveCompressSurfaceDetailed 结构变化，无法定位（上游版本可能已变化）');
z22 = z22.replace(OLD_DEFAULT, NEW_DEFAULT);
fs.writeFileSync(z22Path, z22);

fs.writeFileSync(z22Path, z22);

// ---------- 3.5 补丁 DSH 客户端：模块 id 与配置槽位 key 必须等于包名 ----------
const clientPath = path.join(out, 'dist', 'agent', 'dsh-native-client.js');
let client = fs.readFileSync(clientPath, 'utf8');
const clientRewrites = [
  ['window.__ModuleLoader__.load({ id: "billion-context", factory', 'window.__ModuleLoader__.load({ id: "billion-context-cn", factory'],
  ['ctx.slots.register({ name: "plugins.bundle.config", key: "billion-context", locale: NS }, panel(false))', 'ctx.slots.register({ name: "plugins.bundle.config", key: "billion-context-cn", locale: NS }, panel(false))']
];
for (const [from, to] of clientRewrites) {
  const n = client.split(from).length - 1;
  if (n !== 1) throw new Error(`DSH 客户端结构变化：${from.slice(0, 48)}… 出现 ${n} 次，预期 1 次`);
  client = client.replace(from, to);
}
fs.writeFileSync(clientPath, client);


// ---------- 4. 生成 package.json ----------
const pkg = {
  ...upPkg,
  name: 'billion-context-cn',
  version: VERSION,
  description: 'billion-context 简体中文开箱版：完整内置上游插件并默认启用中文提示包（四段压缩规则、系统提示段落、提醒文案、工具描述均为中文），安装重启即用，缓解多轮对话后模型逐渐改用英文思考的问题。基于 ranxianglei/billion-context 0.1.219（MIT + 署名附加条款）。',
  keywords: [...(upPkg.keywords || []), 'billion-context-cn', 'zh-cn', 'zh-CN', 'chinese', 'localization', 'deepseek-harness', 'dsh'],
  author: upPkg.author || 'ranxianglei',
  contributors: [{ name: 'kelaien', url: 'https://github.com/cn-kelaien' }],
  license: upPkg.license || 'MIT',
  repository: { type: 'git', url: 'git+https://github.com/cn-kelaien/billion-context-cn.git' },
  homepage: 'https://github.com/cn-kelaien/billion-context-cn#readme',
  bugs: { url: 'https://github.com/cn-kelaien/billion-context-cn/issues' },
  scripts: { start: upPkg.scripts.start || 'node dist/index.js' },
  files: [
    'LICENSE', 'NOTICE.md', 'README.md',
    'docs/configuration.md', 'docs/configuration.zh-CN.md', 'docs/upstream',
    'dist', 'dsh.bundle.patch.yml', 'hermes-plugin',
    'paper/*.md', 'paper/figures/*.png', 'website/articles.json', 'website/blog/posts',
    'zh-cn'
  ],
  cnFork: {
    upstream: { name: upPkg.name, version: upPkg.version, commit: buildInfo.commit || null },
    locale: 'zh-CN',
    maintainer: 'cn-kelaien',
    repo: 'https://github.com/cn-kelaien/billion-context-cn'
  }
};
pkg.bin = { bili: 'dist/index.js', 'bili-proxy': 'dist/index.js' };
delete pkg.devDependencies;
fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');

// ---------- 5. 生成 dsh.bundle.patch.yml（只改插入项的包名，其余上游语义保持不变） ----------
const ymlPath = path.join(out, 'dsh.bundle.patch.yml');
let yml = fs.readFileSync(ymlPath, 'utf8');
const gateOld = '      name: billion-context/dsh-compaction-gate\n';
const gateNew = '      name: billion-context-cn/dsh-compaction-gate\n';
const plainOld = '      name: billion-context\n';
const plainNew = '      name: billion-context-cn\n';
if (yml.split(gateOld).length - 1 !== 1 || yml.split(plainOld).length - 1 !== 1) throw new Error('dsh.bundle.patch.yml 中包名结构与预期不符');
yml = yml.replace(gateOld, gateNew).replace(plainOld, plainNew);
yml = '# billion-context-cn 中文开箱版：本文件基于上游 billion-context@' + upPkg.version + ' 的 dsh.bundle.patch.yml，\n' +
      '# 仅把两个插入项的模块名改为本包 billion-context-cn，其余语义（含注释）保持上游原样。\n' + yml;
fs.writeFileSync(ymlPath, yml);

// ---------- 报告 ----------
console.log('构建完成:', out);
console.log('上游:', upPkg.name + '@' + upPkg.version, 'build-info.commit=' + (buildInfo.commit || 'unknown'));
console.log('中文规则长度:', Object.fromEntries(Object.entries(TEXTS).map(([k, v]) => [k, v.length])));
console.log('GMQ 替换:', JSON.stringify(gmqStats));
console.log('Z22: zhCnPack 已注册，默认 promptPack 未配置时使用 zh-cn');
console.log('DSH 客户端: 模块 id 与 plugins.bundle.config 槽位 key 已改为 billion-context-cn');
console.log('输出包名/版本:', pkg.name + '@' + pkg.version);
