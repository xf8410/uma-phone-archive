# Android CDN 全量归档（2026-12-16）

完整策略/计划见 `uma-offline/ci/android/ARCHIVE.md` 与 `ARCHIVE_PLAN.json`。

- 总量：41 分类 / 377,077 条 / 64,305,201,979 B（59.889 GiB）
- 分卷：75 卷，每卷 ≤1.45 GiB（tar，内含 `bundles/<xx>/<hash>` + `vol-index.json`）
- 分仓：15 个公开仓库 `xf8410/uma-android-assets-01` … `-15`，每仓一个 `assets-v1` Release，平均约 4.3 GiB/仓
- 每卷另传 `vol-<vol>.json`（name→hash、size、cs、sha256、404 缺失清单）
- 运行：`uma-offline` Actions → `archive-android`（workflow_dispatch，默认 6 路并行，75 个矩阵任务）
- 已知 404：`master`（master.mdb.lz4）、`font`（dynamic01.otf）在 Android assetbundles 路径 404，索引里记为 missing；`fontresources` 分类有 3 个字体包（9MB）正常归档。

还原：下载 `android-XXX-<cat>.tar` 与 `vol-XXX.json`，解包得到 `bundles/<xx>/<hash>`，用 `vol-XXX.json` 的 `name` 映射回逻辑资源名。
