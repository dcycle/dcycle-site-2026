#!/bin/bash
#
# Build the site as static HTML in ./do-not-commit/site. Requires Node and pnpm.
#
set -euo pipefail

cd "$(dirname "$0")/.."
source ./scripts/lib/config.sh

echo "=> Building the static site in $SITE_DIR"
if [ ! -d node_modules ]; then
  pnpm install --frozen-lockfile
fi
# With --site, redirects point to the local site and not to the live one.
pnpm run build:astro --site "$ORIGIN" --outDir "$SITE_DIR"
