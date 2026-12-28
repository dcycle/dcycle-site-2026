#!/bin/bash
#
# Continuous integration: lint the shell scripts, build the static site and check
# its internal links.
#
set -euo pipefail

cd "$(dirname "$0")/.."

./scripts/lint-shell.sh

# Runs at the end, even if one of the steps below fails.
trap ./scripts/destroy-static-site.sh EXIT

./scripts/build-static-site.sh
./scripts/serve-static-site.sh
./scripts/check-broken-links-internal.sh
