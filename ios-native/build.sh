#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
node smoke.cjs
node ios-native/prepare.cjs
node smoke.cjs ios-native/Guide.html
python3 ios-native/icon.py
if ! command -v xcodegen >/dev/null; then brew install xcodegen; fi
(
  cd ios-native
  sed "s/CURRENT_PROJECT_VERSION: .*/CURRENT_PROJECT_VERSION: \"${BUILD_NUMBER:-1}\"/" project.yml > generated.yml
  xcodegen generate --spec generated.yml
)
project=ios-native/RiteManager.xcodeproj
case "$1" in
  simulator)
    xcodebuild -project "$project" -scheme RiteManager -configuration Debug \
      -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
      -derivedDataPath build/DerivedData CODE_SIGNING_ALLOWED=NO build
    app=build/DerivedData/Build/Products/Debug-iphonesimulator/RiteManager.app
    test -s "$app/Guide.html"
    ditto -c -k --keepParent "$app" build/RiteManager-simulator.zip
    ;;
  testflight)
    xcode-project use-profiles
    xcode-project build-ipa --project "$project" --scheme RiteManager
    ;;
  *) exit 2 ;;
esac
