#!/bin/sh
# Builds the small download that the one-line runners fetch:
#   <out>/cooked.tar.gz  (Mac, Linux)
#   <out>/cooked.zip     (Windows)
# Only what the deck needs at runtime goes in: CLI, scanner, skill, and the slide app.
# Usage: scripts/bundle.sh <out-dir>
set -eu

out_arg="${1:?usage: scripts/bundle.sh <out-dir>}"
mkdir -p "$out_arg"
out=$(cd "$out_arg" && pwd)
root=$(cd "$(dirname "$0")/.." && pwd)
stage=$(mktemp -d)
pkg="$stage/cooked"

mkdir -p "$pkg/app/backgrounds"
cp "$root/package.json" "$pkg/"
cp -R "$root/bin" "$root/scanner" "$root/skills" "$pkg/"
cp "$root/app/index.html" "$root/app/intro.html" "$root/app/recap.js" "$root/app/demo-data.json" "$pkg/app/"
cp "$root"/app/backgrounds/*.js "$pkg/app/backgrounds/"

rm -f "$out/cooked.tar.gz" "$out/cooked.zip"
(cd "$pkg" && tar -czf "$out/cooked.tar.gz" .)
(cd "$pkg" && zip -qr "$out/cooked.zip" .)
rm -rf "$stage"

ls -l "$out/cooked.tar.gz" "$out/cooked.zip"
