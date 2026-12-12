#!/usr/bin/env bash
# WaiMaoYa Skill 发版入口（薄封装，实际逻辑在 release.py）
#
#   ./release.sh 6.1.0 --dry-run     只比对
#   ./release.sh 6.1.0               真正发版
#
# 环境变量：
#   WB_REPO  仓库工作副本路径（缺省 D:/外贸鸭/外贸鸭Skill/git/waimaoya-skill）
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec python "$HERE/release.py" "$@"
