#!/bin/bash
# Records every Openings narration line with a macOS voice into audio/openings/<key>.m4a.
# Usage (from the project folder):  tools/record-narration.sh "Ava (Premium)"
# Only lines without a recording yet are made; delete audio/openings/*.m4a to redo them all.
set -e
VOICE="${1:?Give a voice name, e.g. \"Ava (Premium)\". List them with: say -v '?'}"
RATE="${2:-172}"   # words per minute
cd "$(dirname "$0")/.."
mkdir -p audio/openings
TMP="$(mktemp -d)"
n=0
while IFS=$'\t' read -r key text; do
  [ -z "$key" ] && continue
  out="audio/openings/$key.m4a"
  [ -f "$out" ] && continue
  say -v "$VOICE" -r "$RATE" -o "$TMP/line.aiff" -- "$text"
  afconvert -f m4af -d aac -q 127 "$TMP/line.aiff" "$out"
  n=$((n+1))
done < <(osascript -l JavaScript tools/narration-lines.js)
rm -rf "$TMP"
echo "Recorded $n new lines into audio/openings/"
