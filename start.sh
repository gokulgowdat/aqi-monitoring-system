#!/usr/bin/env zsh
trap 'kill 0' EXIT
(cd ~/Projects/AQ-monitoring/server && npm start) &
(cd ~/Projects/AQ-monitoring/client && npm run dev) &
wait
