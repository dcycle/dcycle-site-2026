#!/bin/bash
#
# Fail if there are broken links within the site, which must be served by
# ./scripts/serve-static-site.sh.
#
set -euo pipefail

"$(dirname "$0")/lib/check-broken-links.sh" --internal
