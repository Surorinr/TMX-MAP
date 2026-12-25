#!/usr/bin/env bash
# 3.40.0：一条命令跑完不需要浏览器的全部检查（语法 / 静态锚点 / 引擎与算法 / 二维码 / 生成文件是否同步）。
# 用法：bash tools/check.sh        依赖：Node.js 18+、Python 3；二维码图像识别需要 opencv-python-headless
# 浏览器回归另见 tools/browser-tests/README.md；CI（.github/workflows/ci.yml）调用的就是本脚本。
set -u
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
fail=0
run() {
  local name=$1; shift
  local out; out=$(mktemp)
  local t0=$SECONDS
  if "$@" >"$out" 2>&1; then echo "通过  $name（$((SECONDS - t0))s）"
  else echo "失败  $name"; tail -n 40 "$out"; fail=1; fi
  rm -f "$out"
}
syntax() { local f rc=0; for f in app/src/main/assets/*.js tools/*.js tools/*.mjs tools/near-res-tests/*.js tools/i18n/engine.js; do node --check "$f" || rc=1; done; return $rc; }
pysyntax() { python3 - <<'PY'
import ast, glob, sys
for f in glob.glob('tools/**/*.py', recursive=True): ast.parse(open(f, encoding='utf-8').read(), f)
PY
}
# 生成文件必须与源文件同步：重新生成后内容不变
in_sync() { local f=$1; shift; local before; before=$(cksum <"$f"); "$@" || return 1; [ "$before" = "$(cksum <"$f")" ] || { echo "$f 与源文件不同步，请提交重新生成后的版本"; return 1; }; }

run '脚本语法'                 syntax
run 'Python 语法'              pysyntax
run '多语言词典已重新生成'     in_sync app/src/main/assets/i18n.js python3 tools/i18n/build.py
run '近家资源抽取代码已同步'   in_sync tools/near-res-tests/extracted.js node tools/near-res-tests/extract.js
run '静态冒烟与版本锚点'       node tools/smoke-test.mjs
run '近家资源算法'             node tools/near-res-tests/run_all.js
run '落点体检（真实引擎）'     node tools/placement-ground-test.js
run '分步进度重放（真实引擎）' node tools/step-replay-test.mjs
run '陆地比例与镜像'           node tools/land-ratio-test.js
run '形态扫描'                 node tools/shape-sweep.js
run '预览与成图一致'           node tools/preview-consistency-test.js
run '二维码'                   python3 tools/qr-test.py
[ $fail = 0 ] && echo '全部检查通过' || echo '有检查未通过'
exit $fail
