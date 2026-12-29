#!/bin/bash
#
# Lint all shell scripts (*.sh) with https://github.com/dcycle/docker-shell-lint.
# Fails if there are any problems. Requires Docker.
#
set -euo pipefail

cd "$(dirname "$0")/.."

echo "=> Linting shell scripts"
# Skip dependencies and generated files.
find . \
  \( -name node_modules -o -name .git -o -name dist -o -name do-not-commit \) -prune \
  -o -type f -name '*.sh' -print0 \
  | xargs -0 docker run --rm --volume "$PWD:/code:ro" dcycle/shell-lint:2
echo "=> No problems in shell scripts"
