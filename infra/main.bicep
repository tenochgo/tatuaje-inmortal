@description('Azure region for all resources.')
param location string

@description('Short prefix used to build resource names (lowercase letters/numbers only).')
param namePrefix string = 'inmortaltat'

@description('Name of the public container that holds portfolio images and gallery.json.')
param galleryContainerName string = 'tattoo-gallery'

@description('Custom domain(s) serving the site (e.g. via Cloudflare), needed so Blob Storage CORS allows them. Leave empty if none yet.')
param customDomains array = []

var uniqueSuffix = uniqueString(resourceGroup().id)
// Storage account names must be 3-24 lowercase alphanumeric chars, so the prefix is truncated.
var storageAccountName = toLower('${take(namePrefix, 8)}st${uniqueSuffix}')
var staticWebAppName = '${namePrefix}-swa-${uniqueSuffix}'

module staticWebApp 'modules/staticwebapp.bicep' = {
  name: 'staticWebApp'
  params: {
    name: staticWebAppName
    location: location
  }
}

module storage 'modules/storage.bicep' = {
  name: 'storage'
  params: {
    name: storageAccountName
    location: location
    corsAllowedOrigins: concat([
      'https://${staticWebApp.outputs.defaultHostname}'
    ], customDomains)
    galleryContainerName: galleryContainerName
  }
}

output storageAccountName string = storage.outputs.storageAccountName
output galleryManifestUrl string = 'https://${storage.outputs.storageAccountName}.blob.${environment().suffixes.storage}/${galleryContainerName}/gallery.json'
output staticWebAppName string = staticWebApp.outputs.name
output staticWebAppDefaultHostname string = staticWebApp.outputs.defaultHostname
