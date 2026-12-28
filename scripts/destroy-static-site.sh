#!/bin/bash
#
# Stop serving ./do-not-commit/site, and delete it.
#
set -euo pipefail

cd "$(dirname "$0")/.."
source ./scripts/lib/config.sh

docker rm --force "$CONTAINER" >/dev/null 2>&1 || true
rm -rf "$SITE_DIR"
echo "=> The static site is no longer served, and $SITE_DIR is deleted"
