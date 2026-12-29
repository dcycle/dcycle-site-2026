#!/bin/bash
#
# Check the links to other sites on a new DigitalOcean droplet. Meant to run every
# week. Requirements:
# * doctl.
# * DIGITALOCEAN_ACCESS_TOKEN and DIGITALOCEAN_SSH_KEY environment variables.
# * the docker-dcycle-site-broken droplet should be deleted in "Post-build
#   Actions", even if this fails.
# * ./do-not-commit/broken-links.json, which this creates, must still be there the
#   next time: do not delete the workspace between builds, and always use the same
#   Jenkins agent.
#
set -e

cd "$(dirname "$0")/../.."

# The token must be set as an environment variable
if [ -z "$DIGITALOCEAN_ACCESS_TOKEN" ]; then
  >&2 echo "Please set the DIGITALOCEAN_ACCESS_TOKEN environment variable"
  exit 1
fi
# The ssh key must be set as an environment variable
if [ -z "$DIGITALOCEAN_SSH_KEY" ]; then
  >&2 echo "Please set the DIGITALOCEAN_SSH_KEY environment variable"
  exit 1
fi

# Create a droplet
DROPLET_NAME=docker-dcycle-site-broken

doctl compute droplet create "$DROPLET_NAME" --size 4gb --image ubuntu-24-04-x64 --ssh-keys "$DIGITALOCEAN_SSH_KEY"

sleep 45

IP=$(doctl compute droplet get "$DROPLET_NAME" --format PublicIPv4 --no-header)
echo "Created Droplet at $IP"

sleep 45

ssh -o UserKnownHostsFile=/dev/null -o StrictHostKeyChecking=no \
  root@"$IP" "mkdir -p docker-dcycle-site-job"
# Unlike "*", this includes .npmrc, which is needed to build the site.
tar -czf - --exclude=./.git --exclude=./node_modules --exclude=./dist \
  --exclude=./do-not-commit . \
  | ssh -o UserKnownHostsFile=/dev/null -o StrictHostKeyChecking=no \
  root@"$IP" "tar -xzf - -C docker-dcycle-site-job"

# Since when links are broken, see ./scripts/lib/track-broken-links.py. The droplet
# is temporary, so give it this file, and get the new version back afterwards.
STATE=do-not-commit/broken-links.json
mkdir -p ./do-not-commit
if [ -f "$STATE" ]; then
  ssh -o UserKnownHostsFile=/dev/null -o StrictHostKeyChecking=no \
    root@"$IP" "mkdir -p docker-dcycle-site-job/do-not-commit && cat > docker-dcycle-site-job/$STATE" < "$STATE"
fi

RESULT=0
ssh -o UserKnownHostsFile=/dev/null -o StrictHostKeyChecking=no \
  root@"$IP" "cd docker-dcycle-site-job && ./scripts/install-docker-and-test-broken-links.sh" || RESULT=$?

if ssh -o UserKnownHostsFile=/dev/null -o StrictHostKeyChecking=no \
  root@"$IP" "cat docker-dcycle-site-job/$STATE" > "$STATE.new"; then
  mv "$STATE.new" "$STATE"
else
  rm -f "$STATE.new"
  >&2 echo "Could not get $STATE from the droplet; keeping the previous version, if any."
fi

exit "$RESULT"
