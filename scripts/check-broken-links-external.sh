#!/bin/bash
#
# Fail if there are broken links to other sites. Our site must be served by
# ./scripts/serve-static-site.sh. This is not part of ./scripts/ci.sh, because
# we do not control other sites.
#
set -euo pipefail

"$(dirname "$0")/lib/check-broken-links.sh" --external
