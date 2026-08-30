@description('Azure region for all resources.')
param location string

@description('Short prefix used to build resource names (lowercase letters/numbers only).')
param namePrefix string = 'inmortaltat'

@description('Name of the public container that holds portfolio images and gallery.json.')
param galleryContainerName string = 'tattoo-gallery'

var uniqueSuffix = uniqueString(resourceGroup().id)
var storageAccountName = toLower('${namePrefix}st${uniqueSuffix}')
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
    corsAllowedOrigins: [
      'https://${staticWebApp.outputs.defaultHostname}'
    ]
    galleryContainerName: galleryContainerName
  }
}

output storageAccountName string = storage.outputs.storageAccountName
output galleryManifestUrl string = 'https://${storage.outputs.storageAccountName}.blob.${environment().suffixes.storage}/${galleryContainerName}/gallery.json'
output staticWebAppName string = staticWebApp.outputs.name
output staticWebAppDefaultHostname string = staticWebApp.outputs.defaultHostname
