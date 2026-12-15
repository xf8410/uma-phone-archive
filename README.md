# uma-phone-archive

手机存储清理前归档（2026-12-15）：

- `cloud-handoff-20261215/`：新云端工作区交接快照（Android assetbundle 证据、ASTC 解码器状态、uma-ps 大厅验收），索引见目录内 `README.md`

- `20261215/android-manifests.zip`：Android 41 分类清单、Android 平台清单、iOS 清单备份与样例包
- `20261215/mad-audio-source.zip`：MAD 动画音频源素材（20 条 mp3、bgm.wav、mix.wav、混音脚本与滤镜）
- `20261215/tracen-academy.zip`：Three.js 微缩场景工程、单文件 HTML 与 1080p 成片

三个 zip 因手机端大文件上传限制，已按 15MB 分卷放在 Release `archive-20261215`：每卷为 `<name>.zip.partNN`，并附 `<name>.zip.manifest.json`（含原文件大小与各卷大小）。下载后按 manifest 顺序拼接即可还原 zip。

清理记录（2026-12-15）：本机已删除对应源目录与临时包（`mad_audio`、`tracen-academy`、`tracen-academy-1080p.mp4`、`tracen-academy.html`、`out/2dtmp`、两个损坏 bg zip、重复 manifest 备份、重复 ffmpeg 副本）。UI 资源与 Android manifests 保留。