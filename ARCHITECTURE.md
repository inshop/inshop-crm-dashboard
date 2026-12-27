# inshop-crm-dashboard architecture

This repository has no product code yet. It holds only the README.

The run environment is `.swarmloop/Dockerfile` (the image: Node.js 26 LTS on `node:26-bookworm-slim`, with `ca-certificates` and `git`) and `.swarmloop.json` (the image, the setup command and the cache kept between runs).

Rule: the image build and the setup command must succeed from the head of the branch, even when the repository holds only a README. The setup command installs npm dependencies only when `package-lock.json` exists.

The rest of this map is written by the map task.
