#!/usr/bin/env bash
set -euo pipefail

# Uploads every file in this folder (except this script and README) to the
# tattoo-gallery Blob container, using the caller's Azure AD login (no keys).

STORAGE_ACCOUNT="${STORAGE_ACCOUNT:-inmortalst6odvfr3lae5ze}"
CONTAINER_NAME="${CONTAINER_NAME:-tattoo-gallery}"

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$script_dir"

echo "Uploading gallery assets to https://${STORAGE_ACCOUNT}.blob.core.windows.net/${CONTAINER_NAME}/"

az storage blob upload-batch \
  --account-name "$STORAGE_ACCOUNT" \
  --destination "$CONTAINER_NAME" \
  --source "$script_dir" \
  --auth-mode login \
  --pattern "*.jpg" \
  --overwrite

# gallery.json doesn't match the image pattern above, so upload it explicitly and last.
az storage blob upload \
  --account-name "$STORAGE_ACCOUNT" \
  --container-name "$CONTAINER_NAME" \
  --file "$script_dir/gallery.json" \
  --name "gallery.json" \
  --auth-mode login \
  --overwrite

echo "Done. Manifest: https://${STORAGE_ACCOUNT}.blob.core.windows.net/${CONTAINER_NAME}/gallery.json"
