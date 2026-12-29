#!/bin/bash
#
# Fail if links to other sites have been broken for some time, see
# ./scripts/lib/track-broken-links.py. Meant to run every week. Our site must be
# served by ./scripts/serve-static-site.sh. This is not part of ./scripts/ci.sh,
# because we do not control other sites.
#
set -euo pipefail

"$(dirname "$0")/lib/check-broken-links.sh" --external
