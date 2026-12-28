#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
export PORT PROJECT_DIR
DIST_DIR="$PROJECT_DIR/dist"
export DIST_DIR
WEB_DIR="${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR must point to the worker metadata directory}"

run() {
  printf '+ '
  printf '%q ' "$@"
  printf '\n'
  /usr/bin/time -p "$@"
}

run mkdir -p "$WEB_DIR"
built_with_npm=false
if [[ -f "$PROJECT_DIR/package.json" ]]; then
  if [[ -f "$PROJECT_DIR/package-lock.json" ]]; then
    run npm ci
  else
    run npm install
  fi
  if run node -e 'process.exit(require(process.argv[1]).scripts?.build ? 0 : 1)' "$PROJECT_DIR/package.json"; then
    run npm run build
    built_with_npm=true
  fi
fi

if [[ "$built_with_npm" != true ]]; then
  run rm -rf "$DIST_DIR"
  run mkdir -p "$DIST_DIR"
  run cp -a "$PROJECT_DIR/public/." "$DIST_DIR/"
fi

run node -e 'const fs=require("node:fs"); const output={project:process.env.PROJECT_DIR,directory:process.env.DIST_DIR}; fs.writeFileSync(process.env.OPENCODE_WEB_DIR+"/deployment-output.json", JSON.stringify(output, null, 2)+"\n");'
run python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$DIST_DIR"
