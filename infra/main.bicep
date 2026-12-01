// Infraestrutura do site do DelBicos no Azure (resource group rg-delbicos).
//
// Descreve as storages que servem o site como "site estático":
//   - stdelbicosfer: produção (azure.delbicos.com.br e, pelo Worker de
//     failover da Cloudflare, delbicos.com.br). Também guarda os arquivos
//     enviados pelo app (containers delbicos-uploads e delbicos-private).
//   - stdelbicosferstag: homologação (stag.delbicos.com.br).
// O "site estático" em si (index.html) é ligado por enable-static-website.sh,
// porque essa opção não existe no Bicep. Como usar: infra/README.md.

targetScope = 'resourceGroup'

@description('Região das storages. A assinatura de estudante permite Chile Central.')
param location string = 'chilecentral'

@description('Endereços do site que podem enviar arquivos direto para a storage de produção.')
param uploadOrigins array = [
  'https://delbicos.com.br'
  'https://www.delbicos.com.br'
  'https://azure.delbicos.com.br'
  'https://stdelbicosfer.z47.web.${environment().suffixes.storage}'
]

// ---------------------------------------------------------------------------
// Produção
// ---------------------------------------------------------------------------

resource prod 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'stdelbicosfer'
  location: location
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    accessTier: 'Hot'
    supportsHttpsTrafficOnly: true
    minimumTlsVersion: 'TLS1_0'
    // Leitura pública só onde o container permite (delbicos-uploads).
    allowBlobPublicAccess: true
    // Domínio próprio, provado pelo registro asverify.azure na Cloudflare.
    customDomain: {
      name: 'azure.delbicos.com.br'
      useSubDomainName: true
    }
  }
}

resource prodBlob 'Microsoft.Storage/storageAccounts/blobServices@2023-05-01' = {
  parent: prod
  name: 'default'
  properties: {
    deleteRetentionPolicy: {
      enabled: false
      allowPermanentDelete: false
    }
    cors: {
      corsRules: [
        {
          allowedOrigins: uploadOrigins
          allowedMethods: ['PUT', 'OPTIONS']
          allowedHeaders: ['content-type', 'x-ms-*']
          exposedHeaders: ['']
          maxAgeInSeconds: 3600
        }
      ]
    }
  }
}

// Fotos de perfil e de serviços: leitura pública de cada arquivo.
resource uploads 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  parent: prodBlob
  name: 'delbicos-uploads'
  properties: {
    publicAccess: 'Blob'
    defaultEncryptionScope: '$account-encryption-key'
    denyEncryptionScopeOverride: false
  }
}

// Documentos e anexos: só a API acessa, com link temporário.
resource privateFiles 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  parent: prodBlob
  name: 'delbicos-private'
  properties: {
    publicAccess: 'None'
    defaultEncryptionScope: '$account-encryption-key'
    denyEncryptionScopeOverride: false
  }
}

// ---------------------------------------------------------------------------
// Homologação
// ---------------------------------------------------------------------------

resource stag 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'stdelbicosferstag'
  location: location
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    accessTier: 'Hot'
    supportsHttpsTrafficOnly: true
    minimumTlsVersion: 'TLS1_0'
    allowBlobPublicAccess: false
    customDomain: {
      name: 'stag.delbicos.com.br'
      useSubDomainName: true
    }
  }
}

output prodWebEndpoint string = prod.properties.primaryEndpoints.web
output stagWebEndpoint string = stag.properties.primaryEndpoints.web
