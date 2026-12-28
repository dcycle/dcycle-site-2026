#!/bin/bash
#
# Check the links of the site served by ./scripts/serve-static-site.sh, and fail
# if some are broken. Links to ignore are in ./scripts/lib/linkcheckerrc.
#
#   ./scripts/lib/check-broken-links.sh --internal  links within the site
#   ./scripts/lib/check-broken-links.sh --external  links to other sites
#
set -euo pipefail

cd "$(dirname "$0")/../.."
source ./scripts/lib/config.sh

CONFIG=./do-not-commit/linkcheckerrc
OPTIONS=(--config /linkcheckerrc --output text --stdin)
mkdir -p ./do-not-commit
cp ./scripts/lib/linkcheckerrc "$CONFIG"

case "${1:-}" in
  --internal)
    KIND=internal
    ;;
  --external)
    KIND=external
    OPTIONS+=(--check-extern)
    # Broken links within our own site are left to --internal. This adds to
    # "ignoreerrors", which has to be the last setting of the file.
    echo "  ^${ORIGIN//./\\.}/" >> "$CONFIG"
    ;;
  *)
    echo "Usage: $0 --internal|--external" >&2
    exit 2
    ;;
esac

if ! curl --silent --fail --output /dev/null "$ORIGIN$BASE/"; then
  echo "The site is not at $ORIGIN$BASE/. Run ./scripts/serve-static-site.sh first." >&2
  exit 1
fi

echo "=> Checking for broken $KIND links"
# Start from every page, to include redirects and pages which nothing links to.
if (cd "$SITE_DIR" && find . -name index.html) \
  | sed "s|^\.|$ORIGIN$BASE|; s|index.html$||" \
  | docker run --rm --interactive --network "container:$CONTAINER" \
    --volume "$PWD/$CONFIG:/linkcheckerrc:ro" \
    dcycle/broken-link-checker:3 "${OPTIONS[@]}"
then
  echo "=> No broken $KIND links"
else
  echo "=> Failed: there are broken $KIND links (see above), or the check could not run" >&2
  exit 1
fi
