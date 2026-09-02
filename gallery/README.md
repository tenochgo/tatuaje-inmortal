# Gallery uploads

Local staging folder for the studio's public portfolio photos. Drop image files
directly in this folder (next to `gallery.json`) and list them in `gallery.json`,
then run `./upload.sh` to sync everything to the `tattoo-gallery` Blob container.

## Workflow
1. Copy new photos into this folder (e.g. `rose-tattoo.jpg`).
2. Add an entry to `gallery.json`:
   ```json
   { "image": "rose-tattoo.jpg", "alt": "Tatuaje de rosa en tinta negra" }
   ```
3. Run `./upload.sh` from this folder (or the repo root — it cds automatically).
4. Refresh the site — the gallery reads `gallery.json` directly from Blob Storage,
   so no redeploy is needed.

## Requirements
- Azure CLI, logged in (`az login`) with the `Storage Blob Data Contributor` role
  on the storage account (already granted to the studio owner's account).
- The storage account name below must match the one from `az deployment group
  create` output (`storageAccountName`).
