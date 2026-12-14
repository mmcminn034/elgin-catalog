#!/usr/bin/env bash
# Build the allowlisted public web root and commit it to the "site" branch
# (the branch the web host deploys). Keeps history on "site"; no-op if unchanged.
# Usage: tools/site/publish_site_branch.sh [--push]
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
SRC_SHA=$(git rev-parse --short HEAD)
SITE=$(mktemp -d); IDX=$(mktemp -u)
trap 'rm -rf "$SITE" "$IDX"' EXIT
tools/site/build_public_site.sh "$SITE/root"
GITDIR=$(git rev-parse --absolute-git-dir)
git fetch -q origin site 2>/dev/null || true
PARENT=$(git rev-parse -q --verify refs/remotes/origin/site 2>/dev/null || true)
TREE=$( cd "$SITE/root" && GIT_INDEX_FILE="$IDX" git --git-dir="$GITDIR" --work-tree=. add -A . && GIT_INDEX_FILE="$IDX" git --git-dir="$GITDIR" write-tree )
if [ -n "$PARENT" ] && [ "$(git rev-parse "$PARENT^{tree}")" = "$TREE" ]; then echo "site branch already up to date"; exit 0; fi
COMMIT=$(git commit-tree "$TREE" ${PARENT:+-p "$PARENT"} -m "Publish public site from main $SRC_SHA")
echo "site commit $COMMIT (tree $TREE)"
if [ "${1:-}" = "--push" ]; then git push origin "$COMMIT:refs/heads/site"; fi
