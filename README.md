# Inmortal Tatuaje

Static site for a tattoo studio, hosted on Azure Static Web Apps with a Blob Storage
gallery.

## Layout
- `web/` — static HTML, CSS, and JavaScript for Azure Static Web Apps.
- `infra/` — Bicep templates for the Static Web App and gallery Storage Account.

## Gallery uploads
Upload portfolio images and a `gallery.json` manifest to the `tattoo-gallery` Blob
container using Azure Storage Explorer or Azure CLI with Azure RBAC authentication.

```json
{
  "images": [
    {
      "image": "rose-tattoo.jpg",
      "alt": "Tatuaje de rosa en tinta negra"
    }
  ]
}
```

After deployment, set `gallery-manifest-url` in `web/index.html` to the
`gallery.json` Blob URL before publishing the static site.
