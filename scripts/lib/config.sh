#!/bin/bash
#
# Settings shared by the scripts in ./scripts; not meant to be run by itself.
#
# The variables are used by the scripts which include this file.
# shellcheck disable=SC2034

# The static site, which is not committed.
SITE_DIR=./do-not-commit/site
# The name of the Docker container which serves it.
CONTAINER=dcycle-site-2026
# Where it is served.
PORT=8082
ORIGIN="http://127.0.0.1:$PORT"
# The path the site is published at: empty for the root of the domain, or for
# example "/subfolder".
BASE="$(sed -n "s/^const base = '\(.*\)';.*/\1/p" astro.config.mjs)"
