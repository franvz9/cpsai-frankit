#!/usr/bin/env bash
# 按 Components 插件惯例打包：<id>-v<version>.zip，解压得到 <id>/{plugin.json, xdb-ai/...}
# 用法：scripts/pack.sh            → 打包 plugins/ 下全部插件到 dist/
#       scripts/pack.sh cps-xdb-tools → 只打指定插件
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/dist"
mkdir -p "$OUT"
rm -f "$OUT"/*.zip
targets=("$@")
if [ ${#targets[@]} -eq 0 ]; then
  while IFS= read -r d; do targets+=("$(basename "$d")"); done < <(find "$ROOT/plugins" -mindepth 1 -maxdepth 1 -type d | sort)
fi
for id in "${targets[@]}"; do
  src="$ROOT/plugins/$id"
  [ -f "$src/plugin.json" ] || { echo "跳过：$id 没有 plugin.json" >&2; continue; }
  ver="$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['version'])" "$src/plugin.json")"
  stage="$(mktemp -d)"
  mkdir -p "$stage/$id"
  (cd "$src" && tar --exclude=./data.json --exclude=./secrets.json --exclude=.DS_Store -cf - .) | (cd "$stage/$id" && tar -xf -)
  rm -f "$OUT/$id-v$ver.zip"
  (cd "$stage" && zip -qr "$OUT/$id-v$ver.zip" "$id")
  rm -rf "$stage"
  echo "✓ $id-v$ver.zip"
done
