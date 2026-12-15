// verify_samples.mjs — 关闭 android-branch-texture-format 的抽样验证（2026-12-15）
//
// 流程：取 Android 平台清单（root 404 时 fallback O2EW…）→ 读取 bg / chara / _3d_cutt
//       三个分类清单 → 按名称定位 3 个样本条目（核对 hash/size/key）→ 从 CDN 下载
//       → 用清单 key 解密（tools/texture2d.js decryptBundle）→ 解析 SerializedFile
//       → 输出 targetPlatform 与 Texture2D 格式枚举。
//
// 用法: node ci/android/verify_samples.mjs [--json]
// 原始输出存证: uma-claims-guard/ci/ANDROID_BRANCH_TEX_20261215.md
import fs from 'node:fs';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const M = require('./manifest_parse.js');
const L = require('./lz4frame.js');
const T = require('../../tools/texture2d.js');

const BASE = 'https://prd-storage-app-umamusume.akamaized.net/dl/resources/Manifest';
const CDN = 'https://prd-storage-app-umamusume.akamaized.net/dl/resources/Android/assetbundles';
const ANDROID_MANIFEST_HASH = process.env.ANDROID_MANIFEST_HASH || 'O2EW4RGJ76C5URHAFNKMTAAF5SXJDDX5';

// 3 个样本，覆盖 2D 背景 / 2D 立绘图标 / 3D 场景贴图
const SAMPLES = [
  {cat: 'bg', name: 'bg/bg_0001_00120', hash: 'EZJ5VAGVEIFUM4DNUUCGSOR4TQD3FTNS', size: 644051},
  {cat: 'chara', name: 'chara/chr0000/chr_icon_0000', hash: 'M5SSF62ERHK6VUYYY6RETHLGSPUKJH3Q', size: 13894},
  {cat: '_3d_cutt', name: '3d/env/home/home10001/middle/textures/tex_env_home10001_mid000_112_base00',
   hash: 'B6S3JNHRQUDUFHOOPNHTOMZKMB6J7WPV', size: 289150},
];
// 附加观察（--extra）：atlas 分类里存在 ASTC 4×4 贴图（platform 仍为 13）
const EXTRA = [
  {cat: 'atlas', name: 'atlas/campaign/campaign_tex', hash: 'NOU3TOW5Y5ZXCYLMVDQFDIISRM665QKN', size: 663864},
];

function get(u) {
  return new Promise((res) => {
    const req = https.get(u, {headers: {'User-Agent': 'UnityPlayer/2022.3.62f3'}}, (x) => {
      if (x.statusCode !== 200) { x.resume(); return res({status: x.statusCode, body: null}); }
      const c = [];
      x.on('data', (d) => c.push(d));
      x.on('end', () => res({status: 200, body: Buffer.concat(c)}));
    });
    req.on('error', (e) => res({status: 0, body: null, error: String(e)}));
    req.setTimeout(120000, () => { req.destroy(); res({status: 0, body: null, error: 'timeout'}); });
  });
}
async function mget(h) {
  const r = await get(`${BASE}/${h.slice(0, 2)}/${h}`);
  if (!r.body) throw new Error('manifest fetch failed ' + h + ' status=' + r.status);
  try { return L.decodeFrame(r.body).data; } catch { return r.body; }
}

const json = process.argv.includes('--json');
const extra = process.argv.includes('--extra');
const samples = extra ? [...SAMPLES, ...EXTRA] : SAMPLES;
const out = {androidManifestHash: ANDROID_MANIFEST_HASH, categories: 0, totalRows: 0, samples: [], histogram: {}};
const cats = M.parseSimple(await mget(ANDROID_MANIFEST_HASH));
out.categories = cats.length;
if (!json) console.log(`android platform manifest ${ANDROID_MANIFEST_HASH}: categories=${cats.length}`);

const catRows = {};
for (const cat of [...new Set(samples.map((s) => s.cat))]) {
  const c = cats.find((x) => x.name === cat);
  if (!c) throw new Error('category not in Android manifest: ' + cat);
  const rows = M.parseFull(await mget(c.hash || c.hname)) || [];
  catRows[cat] = rows;
  out.totalRows += rows.length;
  if (!json) console.log(`category ${cat} manifest ${c.hash}: entries=${rows.length}`);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'android-verify-'));
for (const s of samples) {
  const row = catRows[s.cat].find((r) => r.name === s.name && r.hash === s.hash);
  if (!row) throw new Error('sample not found in manifest: ' + s.name);
  if (Number(row.size) !== s.size) throw new Error(`size mismatch ${s.name}: manifest=${row.size} expected=${s.size}`);
  const url = `${CDN}/${s.hash.slice(0, 2)}/${s.hash}`;
  const r = await get(url);
  if (!r.body) throw new Error('download failed ' + s.hash + ' status=' + r.status);
  const raw = r.body;
  const magic = raw.subarray(0, 7).toString('latin1');
  if (magic !== 'UnityFS') throw new Error('bad magic ' + magic);
  const dec = T.decryptBundle(raw, String(row.key));
  const decFile = path.join(tmpDir, s.hash + '.dec.bundle');
  fs.writeFileSync(decFile, dec);
  const p = T.processFile(decFile, {export: false});
  const textures = p.textures.map((t) => ({
    name: t.m_Name, width: t.m_Width, height: t.m_Height,
    format: t.m_TextureFormat, formatName: T.fmtName(t.m_TextureFormat), mipCount: t.m_MipCount,
  }));
  const rec = {
    category: s.cat, name: s.name, hash: s.hash, manifestSize: Number(row.size), key: String(row.key),
    http: r.status, bytes: raw.length, magic,
    serializedFile: p.sf, textures,
  };
  out.samples.push(rec);
  for (const t of textures) {
    const k = `${t.format}:${t.formatName}`;
    out.histogram[k] = (out.histogram[k] || 0) + 1;
  }
  if (!json) {
    console.log(`SAMPLE ${s.cat} ${s.name}`);
    console.log(`  hash=${s.hash} size=${raw.length} key=${row.key} magic=${magic} http=${r.status}`);
    console.log(`  SF version=${p.sf.version} unity=${p.sf.unity} platform=${p.sf.platform} types=${p.sf.types} objects=${p.sf.objects}`);
    for (const t of textures) {
      console.log(`  Texture2D ${t.name} ${t.width}x${t.height} fmt=${t.format}(${t.formatName}) mips=${t.mipCount}`);
    }
  }
  if (p.sf.platform !== 13) throw new Error(`unexpected platform ${p.sf.platform} for ${s.name}`);
  if (!textures.length) throw new Error('no Texture2D in sample ' + s.name);
}
fs.rmSync(tmpDir, {recursive: true, force: true});
out.platforms = [...new Set(out.samples.map((s) => s.serializedFile.platform))];
if (!json) {
  console.log(`SUMMARY samples=${out.samples.length} platforms=${out.platforms.join(',')} histogram=${JSON.stringify(out.histogram)}`);
} else {
  console.log(JSON.stringify(out, null, 1));
}
