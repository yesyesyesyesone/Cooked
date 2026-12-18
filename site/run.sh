#!/bin/sh
# Cooked: Wrapped for your AI coding agents. Nothing to install first.
#
#   curl -fsSL https://yesyesyesyesone.github.io/Cooked/run.sh | sh
#
# What it does:
#   1. Uses your Node if it is 22.13 or newer. Otherwise it downloads the official
#      Node 22 build from nodejs.org once, checks its SHA-256, and keeps it in ~/.cooked/runtime.
#   2. Downloads the Cooked app (about 160 KB) into ~/.cooked/app.
#   3. Scans your agents' chat logs on this computer and opens your slides on localhost.
# Nothing is uploaded. Delete ~/.cooked to remove everything.
#
# Pass options after "sh -s --", for example:  ... | sh -s -- --agent claude
set -eu

COOKED_BASE="${COOKED_BASE:-https://yesyesyesyesone.github.io/Cooked}"
COOKED_HOME="${COOKED_HOME:-$HOME/.cooked}"
NODE_DIST="https://nodejs.org/dist/latest-v22.x"

say()  { printf '%s\n' "$*"; }
fail() { printf 'cooked: %s\n' "$*" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

fetch() {
  if have curl; then curl -fsSL "$1" -o "$2"
  elif have wget; then wget -qO "$2" "$1"
  else fail "needs curl or wget to download"; fi
}

sha256() {
  if have shasum; then shasum -a 256 "$1" | cut -d' ' -f1
  elif have sha256sum; then sha256sum "$1" | cut -d' ' -f1
  else fail "needs shasum or sha256sum to check the download"; fi
}

# node:sqlite works without a flag from Node 22.13 / 23.4
node_ok() {
  v=$("$1" -p 'process.versions.node' 2>/dev/null) || return 1
  major=${v%%.*}; rest=${v#*.}; minor=${rest%%.*}
  [ "$major" -ge 24 ] && return 0
  [ "$major" -eq 23 ] && [ "$minor" -ge 4 ] && return 0
  [ "$major" -eq 22 ] && [ "$minor" -ge 13 ] && return 0
  return 1
}

download_node() {
  case "$(uname -s)" in
    Darwin) os=darwin ;;
    Linux)  os=linux ;;
    *) fail "this command is for Mac and Linux. On Windows use: powershell -ExecutionPolicy Bypass -c \"irm $COOKED_BASE/run.ps1 | iex\"" ;;
  esac
  case "$(uname -m)" in
    arm64|aarch64) arch=arm64 ;;
    x86_64|amd64)  arch=x64 ;;
    *) fail "unsupported processor: $(uname -m)" ;;
  esac

  fetch "$NODE_DIST/SHASUMS256.txt" "$tmp/SHASUMS256.txt"
  line=$(grep " node-v22[.0-9]*-$os-$arch\.tar\.gz\$" "$tmp/SHASUMS256.txt" | head -n 1) || true
  [ -n "$line" ] || fail "could not find a Node build for $os-$arch"
  sum=${line%% *}
  file=${line##* }

  say "🔥 Heating the pan: downloading Node (${file}), one time only..."
  fetch "$NODE_DIST/$file" "$tmp/$file"
  [ "$(sha256 "$tmp/$file")" = "$sum" ] || fail "Node download failed its checksum; nothing was installed"

  mkdir -p "$tmp/node"
  tar -xzf "$tmp/$file" -C "$tmp/node" --strip-components=1
  rm -rf "$COOKED_HOME/runtime"
  mkdir -p "$COOKED_HOME"
  mv "$tmp/node" "$COOKED_HOME/runtime"
}

main() {
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT INT TERM

  node_bin=""
  if have node && node_ok "$(command -v node)"; then
    node_bin=$(command -v node)
  elif [ -x "$COOKED_HOME/runtime/bin/node" ] && node_ok "$COOKED_HOME/runtime/bin/node"; then
    node_bin="$COOKED_HOME/runtime/bin/node"
  else
    download_node
    node_bin="$COOKED_HOME/runtime/bin/node"
  fi

  say "🍳 Grabbing the recipe..."
  fetch "$COOKED_BASE/cooked.tar.gz" "$tmp/cooked.tar.gz"
  mkdir -p "$tmp/app"
  tar -xzf "$tmp/cooked.tar.gz" -C "$tmp/app"
  mkdir -p "$COOKED_HOME"
  rm -rf "$COOKED_HOME/app"
  mv "$tmp/app" "$COOKED_HOME/app"

  say "🧑‍🍳 Cooking your year (reading your agents' logs on this computer)..."
  say "   Your slides open in the browser. Press Ctrl+C here when you're done."
  "$node_bin" --disable-warning=ExperimentalWarning "$COOKED_HOME/app/bin/cooked.js" "$@"
}

# Everything runs from main, so a half-downloaded script never runs half its steps.
main "$@"
