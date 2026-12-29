#!/bin/bash
#
# Install Docker, then build the site and check its links to other sites. Meant
# to be run on a new server by ./scripts/jenkins/test-broken-links.sh.
#
set -e

echo '=> Installing Docker, see https://docs.docker.com/engine/install/ubuntu/.'
sudo apt-get update
sudo apt-get install -y \
  ca-certificates \
  curl \
  gnupg \
  lsb-release
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get -y install docker-ce docker-ce-cli containerd.io

echo '=> Build the site, in a container because Node is not installed here.'
docker run --rm --volume "$PWD:/app" --workdir /app node:22 \
  bash -c 'npm install --global pnpm@9 && ./scripts/build-static-site.sh'

echo '=> Check the links to other sites.'
./scripts/serve-static-site.sh
./scripts/check-broken-links-external.sh
