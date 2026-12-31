#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
app="build/拾戏.app/Contents"
mkdir -p "$app/MacOS" "$app/Resources" build/cache
export SWIFT_MODULECACHE_PATH="$PWD/build/cache"
export MACOSX_DEPLOYMENT_TARGET=14.0
swiftc -module-cache-path "$PWD/build/cache" -swift-version 5 Sources/*.swift -o "$app/MacOS/Shixi"
cp Resources/* "$app/Resources/"
cp Info.plist "$app/"
codesign --force --sign - "build/拾戏.app"
codesign --verify --strict "build/拾戏.app"
