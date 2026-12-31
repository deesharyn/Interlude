#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
app="build/幕间 Interlude.app/Contents"
mkdir -p "$app/MacOS" "$app/Resources" build/cache
export SWIFT_MODULECACHE_PATH="$PWD/build/cache"
export MACOSX_DEPLOYMENT_TARGET=14.0
swiftc -module-cache-path "$PWD/build/cache" -swift-version 5 Sources/*.swift -o "$app/MacOS/Interlude"
cp Resources/* "$app/Resources/"
cp Info.plist "$app/"
codesign --force --sign - "build/幕间 Interlude.app"
codesign --verify --strict "build/幕间 Interlude.app"
