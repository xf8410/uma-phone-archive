# 云端产物 / 交接备份（2026-12-15）

> 本目录是「新云端工作区产物」的只读快照，防止云端积分/限流导致交接文件丢失。
> 权威源仍在各工作仓库，本目录只做冗余存档。

## 当前主线结论（以 uma-claims-guard 为准）

- 主资源源切换 Android assetbundle：41 分类 / 377,077 条 / 59.889 GiB（平台清单 `O2EW4RGJ76C5URHAFNKMTAAF5SXJDDX5`）。
- 抽样 3/3 包 `SerializedFile platform=13`；Texture2D 为 ETC2_RGB(45)/ETC2_RGBA8(47)，附加 atlas 样本为 ASTC_4x4(48)。
- `android-branch-texture-format` 已 verified；`official-android-platform-matched` 已 verified。
- `astc-device-6x6`（“只支持 ASTC 4x4”）已 superseded 为 `astc-6x6-upload-single-observation`（reported，单次 0x501 无原始 logcat，降级待复核）。
- `astc-decoder-code-state` 已 superseded 为 `astc-decoder-code-state-20261215`（单/多分区 + 双平面已实现，HDR CEM 未覆盖）。
- 决策 `android-assetbundle-mainline`：停止拉 iOS 包；ASTC CPU 解码仅作兜底。

## 文件

| 文件 | 内容 | 权威位置 |
|---|---|---|
| `ANDROID_BRANCH_TEX_20261215.md` | Android 3 包抽样原始输出（inspect 41 行 + 样本 JSON） | uma-claims-guard/ci/ |
| `ASTC_DECODER_STATE_20261215.md` | ASTC 解码器最新源码/单测复核 | uma-claims-guard/ci/ |
| `verify_samples.mjs` | 抽样复验脚本 | uma-offline/ci/android/ |
| `LOBBY_ACCEPTANCE_20261215.md` | 大厅 UV/贴图验收（uma-ps） | uma-ps/docs/大厅验收结果.md |
| `lobby_final_iso_20261215.png` / `lobby_final_interior_20261215.png` | 大厅验收渲染图（贴图生效，非色块） | uma-ps/exports/scene/ |
| `CHARA_FIX_20261216.md` | 角色 GLB 头身分离修复记录 | uma-ps/docs/3D角色导出.md |
| `chara_preview_20261216.png` | 修复后角色预览（头身合一） | uma-ps/exports/chara_preview.png |
| `UI_LAYOUT_20261216.md` | 下一步官方 UI 接入位置（1080×1920 锚点表 + 拼装/原生接入记录） | uma-ps/docs/UI布局接入.md |
| `home_ui_composite_20261216.png` | 官方切片拼装大厅预览（1080×1920） | uma-ps/exports/ui_preview/home_ui_composite.png |
| `statusbox_preview_20261216.png` | 官方育成状态框预览 | uma-ps/exports/ui_preview/statusbox_preview.png |
| `ANDROID_ARCHIVE_20261216.md` | Android CDN 全量归档方案与进度 | uma-offline/ci/android/ARCHIVE.md |

## 相关仓库与提交

- uma-claims-guard：`a726154`（证据文档）、`48360db`（CLAIMS/DIRECTION_CHANGE/INDEX）
- uma-offline：`67f6dc3`（verify_samples.mjs）、`db53c61`（引擎块尺寸表/ASTC 路由修正 + perMeshTexture 关闭）、`93db2b9`（L081 355 模式扫描金标准修正）
- uma-ps：`9087ab4`（大厅 V 采样 + mip/双线性 + 验收工具/结果/GLB）、`ff77a7a`（角色 GLB 头身分离修复）、`da8d00b`（UI 布局接入锚点文档）
- uma-offline：`3e01b80`（仅 ASTC 走 CPU 解码，ETC2/DXT 保持直传）、`477bb29`（素材仓保持公开说明）、`52e962a`（Android 全量归档 75 卷/15 仓/Release 方案 + workflow）、`a8ab7f7`（原生 GLES 官方 UI 叠层 UiOverlay + 大厅竖屏背景）
- uma-ps：`42de07d`（官方 UI 拼装预览 1080×1920）、`7329d82`（原生显示列表/图集/竖屏大厅背景导出）
- uma-research / uma-phone-archive：本备份

## ASTC 解码器口径备注

- WASM oracle `_tco_astc_decompress_ldr_rgba8` 的输出与 astcenc `-ds`（LDR_SRGB / unorm8）一致：端点按 `v<<8|0x80` 扩到 16 位插值后取高 8 位，等价于 `ep0 + ((delta*w+32)>>6)`；astcenc `-dl`（线性，`v*257`）在部分块上会差 1 LSB，勿用作金标准。
- L081 已覆盖 6×6 块足迹下 355 个合法 2D LDR 块模式（含 151 双平面）；L082 的 HDR 整文件金标准由自动化补充中。

## 素材仓状态（2026-12-16）

- `uma-assets-01..07` 全部为 public（用户明确要求保持公开，不转私有）。
- 已有 Release：01 178 卷/3340MiB、02 139 卷/2580MiB、03 9 卷/170MiB、07 17 卷/1485MiB；04/05/06 仅有空 Release（0 assets）。
- Android 新主线尚未全量落素材仓：`fetch-android.yml` 只 upload-artifact（30 天过期），没有直传 `uma-assets-*` Release 的步骤/令牌；目前只有 uma-offline 的 `android-master-v1`、`android-story11-v1`、`android-story40-0011-v1` 小样本。

## Android 归档仓库（2026-12-16）

- `xf8410/uma-android-assets-01` … `-15`（全部 public）：每仓 `assets-v1` Release 存放 5 卷以内的 tar + `vol-*.json`。
- 归档任务 `archive-android` 运行中；完成后可按 `ARCHIVE_PLAN.json` 逐卷核对。

## 下一步

1. 引擎主资源路径切 Android assetbundle（ETC2 直传已支持；等 Android 包落到手机/模拟器）。
2. 复核 ASTC 6×6 上传 0x501 是否可复现（需真机 logcat）。
3. 大厅 3D 接入 uma-ps WebView（当前只有离线验收渲染，验收图已确认可见且非色块）。
4. 角色 GLB 接入 `race3d.html`（`exports/chara_bdy1001_00.glb` 已头身合一，待 three.js GLTFLoader + AnimationMixer 替换程序化模型）。
