#!/bin/bash
#
# Check the links of the site served by ./scripts/serve-static-site.sh, and fail
# if some are broken. Links to ignore are in ./scripts/lib/linkcheckerrc. Links to
# other sites have to be broken for some time, see ./track-broken-links.py.
#
#   ./scripts/lib/check-broken-links.sh --internal  links within the site
#   ./scripts/lib/check-broken-links.sh --external  links to other sites
#
set -euo pipefail

cd "$(dirname "$0")/../.."
source ./scripts/lib/config.sh

IMAGE=dcycle/broken-link-checker:3
CONFIG=./do-not-commit/linkcheckerrc
RESULTS=external-links.csv
OPTIONS=(--config /linkcheckerrc --stdin)
mkdir -p ./do-not-commit
cp ./scripts/lib/linkcheckerrc "$CONFIG"

case "${1:-}" in
  --internal)
    KIND=internal
    OPTIONS+=(--output text)
    ;;
  --external)
    KIND=external
    # List all links, not only broken ones, to know how many there are.
    OPTIONS+=(--check-extern --verbose --output csv/utf-8)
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
check_links() {
  # Start from every page, to include redirects and pages which nothing links to.
  (cd "$SITE_DIR" && find . -name index.html) \
    | sed "s|^\.|$ORIGIN$BASE|; s|index.html$||" \
    | docker run --rm --interactive --network "container:$CONTAINER" \
      --volume "$PWD/$CONFIG:/linkcheckerrc:ro" \
      "$IMAGE" "${OPTIONS[@]}"
}

check_external_links() {
  local status=0
  check_links > "./do-not-commit/$RESULTS" || status=$?
  # 1 means that there are broken links; anything else that the check failed.
  if [ "$status" -gt 1 ]; then
    return "$status"
  fi
  docker run --rm --entrypoint python3 \
    --volume "$PWD/scripts/lib/track-broken-links.py:/track-broken-links.py:ro" \
    --volume "$PWD/do-not-commit:/data" \
    "$IMAGE" /track-broken-links.py "$ORIGIN" "/data/$RESULTS" /data/broken-links.json
}

if [ "$KIND" = internal ]; then
  CHECK=check_links
else
  CHECK=check_external_links
fi

if "$CHECK"; then
  echo "=> No broken $KIND links to fix"
else
  echo "=> Failed: there are broken $KIND links (see above), or the check could not run" >&2
  exit 1
fi
