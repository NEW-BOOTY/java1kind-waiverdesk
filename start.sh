#!/usr/bin/env bash
# Copyright © 2026 Devin B. Royal. All Rights Reserved.
# WaiverDesk — no-Docker local run path (the default). Docker is optional and not required.
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -d node_modules ]; then
  npm install
fi
exec npm run dev
# Copyright © 2026 Devin B. Royal. All Rights Reserved.
