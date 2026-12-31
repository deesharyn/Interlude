#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
./build.sh
swiftc -module-cache-path "$PWD/build/cache" Sources/Store.swift Tests/StoreTests.swift -o build/test-store
build/test-store
build/拾戏.app/Contents/MacOS/Shixi --self-test
