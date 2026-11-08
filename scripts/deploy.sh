#!/usr/bin/env bash
# Build this app and publish dist/ to its CloudPanel site over SSH.
#
#   scripts/deploy.sh             build + deploy
#   scripts/deploy.sh --no-build  deploy the existing dist/
#   scripts/deploy.sh --dry-run   build and show what would happen, change nothing
#   scripts/deploy.sh --rollback  restore the previous deploy from the server backup
#
# Settings come from .deploy.env in the project root (not committed). See .deploy.env.example.
#
# On the server it:
#   1. backs up the current site to ~/deploy-backups/ (keeps the last 5)
#   2. copies the new build in, index.html last, so visitors never get an
#      index.html pointing at assets that aren't there yet
#   3. removes files from the old build that the new one doesn't have
# It never touches .well-known (CloudPanel's SSL certificate checks).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

MODE="deploy"
BUILD=1
for arg in "$@"; do
  case "$arg" in
    --no-build) BUILD=0 ;;
    --dry-run) MODE="dry-run" ;;
    --rollback) MODE="rollback"; BUILD=0 ;;
    -h|--help) sed -n '2,17p' "$0"; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; exit 2 ;;
  esac
done

if [ ! -f .deploy.env ]; then
  echo "Missing .deploy.env — copy .deploy.env.example to .deploy.env and fill it in." >&2
  exit 1
fi
# shellcheck disable=SC1091
set -a; . ./.deploy.env; set +a

: "${DEPLOY_HOST:?Set DEPLOY_HOST in .deploy.env}"
: "${DEPLOY_USER:?Set DEPLOY_USER in .deploy.env}"
: "${DEPLOY_PATH:?Set DEPLOY_PATH in .deploy.env}"
DEPLOY_PORT="${DEPLOY_PORT:-22}"
DEPLOY_NAME="${DEPLOY_NAME:-$(basename "$ROOT")}"

SSH_OPTS=(-p "$DEPLOY_PORT" -o BatchMode=yes -o ConnectTimeout=15)
SCP_OPTS=(-P "$DEPLOY_PORT" -o BatchMode=yes -o ConnectTimeout=15)
if [ -n "${DEPLOY_KEY:-}" ]; then
  SSH_OPTS+=(-i "$DEPLOY_KEY"); SCP_OPTS+=(-i "$DEPLOY_KEY")
fi
TARGET="$DEPLOY_USER@$DEPLOY_HOST"
STAMP="$(date +%Y%m%d-%H%M%S)"

echo "Project : $DEPLOY_NAME ($(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo '?') @ $(git rev-parse --short HEAD 2>/dev/null || echo '?'))"
echo "Target  : $TARGET:$DEPLOY_PATH"
if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
  echo "Note    : there are uncommitted changes; they will be included in the build."
fi

# Fail early with a clear message if SSH isn't set up.
if ! ssh "${SSH_OPTS[@]}" "$TARGET" "test -d '$DEPLOY_PATH'"; then
  echo "Can't reach $TARGET or $DEPLOY_PATH doesn't exist (check the SSH key and DEPLOY_PATH)." >&2
  exit 1
fi

if [ "$MODE" = "rollback" ]; then
  ssh "${SSH_OPTS[@]}" "$TARGET" "DEPLOY_PATH='$DEPLOY_PATH' DEPLOY_NAME='$DEPLOY_NAME' bash -s" <<'REMOTE'
set -euo pipefail
latest="$(ls -1t "$HOME/deploy-backups/$DEPLOY_NAME"-*.tar.gz 2>/dev/null | head -n 1 || true)"
[ -n "$latest" ] || { echo "No backups found for $DEPLOY_NAME." >&2; exit 1; }
echo "Restoring $(basename "$latest")"
find "$DEPLOY_PATH" -mindepth 1 -maxdepth 1 ! -name .well-known -exec rm -rf {} +
tar -xzf "$latest" -C "$DEPLOY_PATH"
rm -f "$latest"   # so a second rollback goes one step further back
echo "Rollback done."
REMOTE
  exit 0
fi

if [ "$BUILD" = 1 ]; then
  echo "Building..."
  if [ -f yarn.lock ]; then yarn build; else npm run build; fi
fi
[ -f dist/index.html ] || { echo "dist/index.html not found — build failed or nothing to deploy." >&2; exit 1; }

ARCHIVE="$(mktemp -u)-$DEPLOY_NAME.tar.gz"
tar -czf "$ARCHIVE" -C dist .
FILES="$(find dist -type f | wc -l | tr -d ' ')"
SIZE="$(du -h "$ARCHIVE" | cut -f1)"
echo "Package : $FILES files, $SIZE"

if [ "$MODE" = "dry-run" ]; then
  echo "Dry run — nothing uploaded. Archive: $ARCHIVE"
  exit 0
fi

REMOTE_ARCHIVE="deploy-upload-$DEPLOY_NAME-$STAMP.tar.gz"
echo "Uploading..."
scp "${SCP_OPTS[@]}" -q "$ARCHIVE" "$TARGET:$REMOTE_ARCHIVE"
rm -f "$ARCHIVE"

ssh "${SSH_OPTS[@]}" "$TARGET" \
  "DEPLOY_PATH='$DEPLOY_PATH' DEPLOY_NAME='$DEPLOY_NAME' STAMP='$STAMP' ARCHIVE='$REMOTE_ARCHIVE' bash -s" <<'REMOTE'
set -euo pipefail
STAGE="$HOME/deploy-staging-$DEPLOY_NAME-$STAMP"
BACKUPS="$HOME/deploy-backups"
trap 'rm -rf "$STAGE" "$HOME/$ARCHIVE"' EXIT

mkdir -p "$STAGE" "$BACKUPS"
tar -xzf "$HOME/$ARCHIVE" -C "$STAGE"
[ -f "$STAGE/index.html" ] || { echo "Upload has no index.html — aborting, site untouched." >&2; exit 1; }

# 1. Back up the current site (keep the newest 5).
tar -czf "$BACKUPS/$DEPLOY_NAME-$STAMP.tar.gz" -C "$DEPLOY_PATH" --exclude=./.well-known .
ls -1t "$BACKUPS/$DEPLOY_NAME"-*.tar.gz | tail -n +6 | xargs -r rm -f

# 2. Copy everything except index.html, then index.html last.
(cd "$STAGE" && tar -cf - --exclude=./index.html .) | (cd "$DEPLOY_PATH" && tar -xf -)
cp "$STAGE/index.html" "$DEPLOY_PATH/index.html"

# 3. Remove files the new build no longer has (old hashed assets etc.).
(cd "$STAGE" && find . -type f | sort) > "$STAGE.keep"
(cd "$DEPLOY_PATH" && find . -type f ! -path './.well-known/*' | sort) > "$STAGE.have"
comm -13 "$STAGE.keep" "$STAGE.have" | while IFS= read -r f; do rm -f "$DEPLOY_PATH/$f"; done
find "$DEPLOY_PATH" -mindepth 1 -type d -empty ! -path "$DEPLOY_PATH/.well-known*" -delete
rm -f "$STAGE.keep" "$STAGE.have"

echo "Deployed $(find "$DEPLOY_PATH" -type f ! -path '*/.well-known/*' | wc -l) files. Backup: $DEPLOY_NAME-$STAMP.tar.gz"
REMOTE

if [ -n "${DEPLOY_URL:-}" ]; then
  CODE="$(curl -s -o /dev/null -w '%{http_code}' -m 15 "$DEPLOY_URL" || true)"
  echo "Check   : $DEPLOY_URL -> HTTP $CODE (401 is expected behind basic auth)"
fi
echo "Done."
