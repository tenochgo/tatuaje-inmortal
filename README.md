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

## Deploying site changes (web/) to Azure Static Web Apps

Any edits to `web/` (HTML/CSS/JS) are published with the SWA CLI — there is no
build step and no CI/CD pipeline wired up. Any agent or developer can repeat
this exact sequence:

```bash
# 0. One-time setup (skip if swa is already installed)
npm install -g @azure/static-web-apps-cli

# 1. Make sure you're on the right subscription (Visual Studio Enterprise)
az account show --query "{name:name,id:id}" -o tsv

# 2. (Recommended) validate nothing is broken before publishing
az bicep build --file infra/main.bicep --stdout >/dev/null   # only if infra/ changed
node --check web/app.js

# 3. Get a fresh deployment token and publish web/ to production
TOKEN=$(az staticwebapp secrets list \
  --name inmortaltat-swa-6odvfr3lae5ze \
  --resource-group rg-inmortal-tatuaje \
  --query "properties.apiKey" -o tsv)

swa deploy ./web --deployment-token "$TOKEN" --env production
```

This uploads the contents of `web/` as-is to the `production` environment of
the existing Static Web App (`inmortaltat-swa-6odvfr3lae5ze` in resource group
`rg-inmortal-tatuaje`). It does **not** touch `infra/` or the gallery Storage
Account — only run `az deployment group create` (see below) if you changed
files under `infra/`.

If `infra/*.bicep` was changed (e.g. new CORS origin, new resource), redeploy
infra first, then redeploy the site:

```bash
az deployment group create \
  --resource-group rg-inmortal-tatuaje \
  --template-file infra/main.bicep \
  --parameters infra/main.parameters.json
```

Live site: https://inmortal-tatuaje.balamlum.com (custom domain, via Cloudflare)
and https://ashy-bush-06cf8841e.6.azurestaticapps.net (SWA default hostname).

