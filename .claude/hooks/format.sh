#!/usr/bin/env bash
# PostToolUse: prettier + eslint --fix on the file Claude just edited.
# Lint errors that --fix can't fix: exit 2, so Claude sees them and fixes them in the same turn.
# Everything else (no file, no prettier/eslint, broken eslint config) exits 0 quietly.
f=$(node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).tool_input.file_path||"")}catch{}})')
[ -n "$f" ] && [ -f "$f" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
case "$f" in
  *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs|*.vue|*.svelte)
    npx --no-install prettier --write --log-level silent "$f" 2>/dev/null
    out=$(npx --no-install eslint --fix "$f" 2>&1); rc=$?
    # exit 1 = real lint errors left after --fix: show Claude. exit 2 = eslint itself broke (config): one short line.
    [ $rc -eq 1 ] && { echo "eslint, not auto-fixable:"; echo "$out" | tail -n 20; } >&2 && exit 2
    [ $rc -ge 2 ] && echo "eslint could not run: $(echo "$out" | grep -m1 -E 'Error|error')" >&2 ;;
  *.css|*.scss|*.json|*.md|*.html|*.yml|*.yaml)
    npx --no-install prettier --write --log-level silent "$f" 2>/dev/null ;;
esac
exit 0
