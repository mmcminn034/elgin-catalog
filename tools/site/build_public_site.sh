#!/usr/bin/env bash
# Build the public web root for unearthedfinds.com from this repo.
# Allowlist: only the paths below are published; everything else (tools/, docs/,
# supabase/, tests/, SOC source, README/LICENSE, package files, .github/) stays
# in the repo and is never served. Only git-tracked files are copied.
# Usage: tools/site/build_public_site.sh <output-dir>
set -euo pipefail
OUT="${1:?usage: build_public_site.sh <output-dir>}"
cd "$(git rev-parse --show-toplevel)"

ROOT_FILES=(index.html sw.js manifest.webmanifest favicon.ico robots.txt sitemap.xml .nojekyll CNAME THIRD_PARTY_NOTICES.txt)
DIRS=(assets data images reference share soc)
# Never publish these, even inside an allowed directory.
DENY='(^|/)(\.env[^/]*|\.git[^/]*|__pycache__|node_modules)(/|$)|\.(map|md|sql|py|pyc|sh|ts|tsx|jsx|mjs|cjs|lock|ya?ml|toml|ini|bak|orig|log|pem|key)$|(^|/)package(-lock)?\.json$|(^|/)vite\.config\.[^/]+$|^soc/(src|supabase|tests?|scripts|docs)/'

rm -rf "$OUT"; mkdir -p "$OUT"
git ls-files -z -- "${ROOT_FILES[@]}" "${DIRS[@]}" | grep -zvE "$DENY" | xargs -0 cp --parents -t "$OUT"

# Checks: nothing denied slipped in, required files exist, referenced assets exist.
if (cd "$OUT" && find . -type f | sed 's#^\./##' | grep -E "$DENY"); then echo "ERROR: denied file in output" >&2; exit 1; fi
for f in index.html sw.js manifest.webmanifest favicon.ico robots.txt soc/index.html THIRD_PARTY_NOTICES.txt; do
  [ -f "$OUT/$f" ] || { echo "ERROR: missing $f" >&2; exit 1; }
done
# The service-worker app shell must be complete or its install step fails.
for f in $(sed -n '/^const SHELL = \[/,/\];/p' sw.js | grep -oE '"[^"]+"' | tr -d '"'); do
  [ "$f" = "./" ] && continue
  [ -f "$OUT/$f" ] || { echo "ERROR: sw.js shell file missing: $f" >&2; exit 1; }
done
for f in $(grep -oE '(src|href)="/soc/[^"?#]+' soc/index.html | sed 's#.*="/##'); do
  [ -f "$OUT/$f" ] || { echo "ERROR: soc/index.html references missing $f" >&2; exit 1; }
done
echo "Public site built: $(find "$OUT" -type f | wc -l) files in $OUT"
