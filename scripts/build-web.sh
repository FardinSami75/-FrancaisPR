#!/usr/bin/env bash
# Builds the website version for GitHub Pages at https://fardinsami75.github.io/-FrancaisPR/
set -euo pipefail
BASE="${EXPO_BASE_URL:-/-FrancaisPR}"
rm -rf dist
EXPO_BASE_URL="$BASE" npx expo export -p web
sed -i.bak "s#%WEB_PUBLIC_URL%#${BASE}#g" dist/index.html && rm -f dist/index.html.bak
# GitHub Pages serves 404.html for unknown paths, so deep links (e.g. /unit/3) still load the app.
cp dist/index.html dist/404.html
touch dist/.nojekyll
echo "Web build ready in dist/ for ${BASE}/"
