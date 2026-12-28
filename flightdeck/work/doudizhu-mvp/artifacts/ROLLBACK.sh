#!/usr/bin/env bash
set -euo pipefail
TARGET_DIR="${1:?usage: ROLLBACK.sh <directory>}"
cp "$TARGET_DIR/MODIFIED_FILE.baseline" "$TARGET_DIR/MODIFIED_FILE"
cmp -s "$TARGET_DIR/MODIFIED_FILE.baseline" "$TARGET_DIR/MODIFIED_FILE"
printf 'rollback restored: %s\n' "$TARGET_DIR/MODIFIED_FILE"
