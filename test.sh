#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
./build.sh
swiftc -module-cache-path "$PWD/build/cache" Sources/Store.swift Tests/StoreTests.swift -o build/test-store
build/test-store
"build/幕间 Interlude.app/Contents/MacOS/Interlude" --self-test
