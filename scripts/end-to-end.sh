#!/bin/bash
#
# Run the tests in ./tests/end-to-end in a browser, with
# https://github.com/dcycle/docker-browsertesting, against the Astro development
# server. Requires Docker, Node and pnpm.
#
# If the server is not running, this starts one in the background, and stops it
# if the tests pass. If they fail it is left running, to look into the problem;
# it is then used, and stopped, by the next run which passes. A server which was
# not started by this script is never stopped.
#
set -euo pipefail

cd "$(dirname "$0")/.."
source ./scripts/lib/config.sh

LOG=./do-not-commit/astro-dev.log
PID_FILE=./do-not-commit/astro-dev.pid
# Used to recognize our site, as another project can be using the port.
TEST_PAGE="$BASE/en/blog/2022-06-14/docker-docker-compose-ubuntu"

# Displays the address of the running server. Astro uses the first available
# port starting at 4321.
find_server() {
  local port
  for port in {4321..4330}; do
    if curl --silent --max-time 20 "http://localhost:$port$TEST_PAGE" \
      | grep 'class="out-of-date"' >/dev/null; then
      echo "http://localhost:$port"
      return 0
    fi
  done
  return 1
}

# Whether the server started by this script, now or earlier, is running.
is_ours() {
  [ -f "$PID_FILE" ] && ps -p "$(cat "$PID_FILE")" -o command= | grep 'astro' >/dev/null
}

stop_server() {
  if is_ours; then
    kill "$(cat "$PID_FILE")"
    echo "=> Stopped the Astro server started by this script"
  fi
  rm -f "$PID_FILE"
}

if SERVER="$(find_server)"; then
  echo "=> Using the Astro server which is already running at $SERVER"
else
  echo "=> Starting an Astro server in the background"
  stop_server
  if [ ! -d node_modules ]; then
    pnpm install --frozen-lockfile
  fi
  mkdir -p ./do-not-commit
  nohup ./node_modules/.bin/astro dev >"$LOG" 2>&1 </dev/null &
  echo "$!" >"$PID_FILE"
  for _ in {1..30}; do
    if SERVER="$(find_server)" || ! is_ours; then
      break
    fi
    sleep 1
  done
  if [ -z "$SERVER" ]; then
    echo "=> Failed: the Astro server does not display $TEST_PAGE. Its log is:" >&2
    cat "$LOG" >&2
    stop_server
    exit 1
  fi
  echo "=> The Astro server is at $SERVER"
fi

# The server only accepts connections to "localhost", which is something else
# within a container: on Linux share the network of the computer; elsewhere
# (Docker Desktop) have the browser connect to the computer instead.
if [ "$(uname)" = Linux ]; then
  OPTIONS=(--network host)
else
  OPTIONS=(--env "HOST_RULES=MAP localhost host.docker.internal")
fi

echo "=> Running the end-to-end tests"
# Run Mocha directly, because the image's own script can succeed even if a test
# fails, for example because of a timeout.
if docker run --rm "${OPTIONS[@]}" \
  --env "BASE_URL=$SERVER$BASE" \
  --volume "$PWD/tests/end-to-end:/app/test:ro" \
  --entrypoint /app/node_modules/.bin/mocha \
  dcycle/browsertesting:5 'test/*.mjs'
then
  echo "=> The end-to-end tests pass"
  stop_server
else
  echo "=> Failed: see above" >&2
  if is_ours; then
    echo "   The Astro server is still running at $SERVER; to stop it: kill $(cat "$PID_FILE")" >&2
  fi
  exit 1
fi
