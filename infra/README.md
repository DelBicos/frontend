# Infraestrutura do site no Azure (Bicep)

`main.bicep` descreve, como código, as storages do Azure que servem o site. Ele foi escrito a partir da configuração real do resource group `rg-delbicos` em 01/12/2026.

| Storage | Endereço | Para quê |
| --- | --- | --- |
| `stdelbicosfer` | `azure.delbicos.com.br` (e `delbicos.com.br` pelo Worker de failover) | Site de produção (branch `main`) e arquivos enviados pelo app |
| `stdelbicosferstag` | `stag.delbicos.com.br` | Site de homologação (branch `stag`) |

A API, o PostgreSQL, o Cosmos DB e o Speech ficam no `infra/` do repositório do backend, e a storage da documentação, no repositório de documentação.

## O que fica de fora, de propósito

- **O "site estático"** (servir `index.html`) não é uma propriedade do Bicep. Ele é ligado por `enable-static-website.sh`, com a CLI.
- **Os arquivos do site:** eles são publicados pelo workflow `deploy-azure-storage-web.yml`.
- **O DNS:** os registros `azure`, `stag` e `asverify.*` ficam na Cloudflare, fora do Azure.

## Como conferir sem mudar nada (what-if)

No Azure Cloud Shell, na pasta do repositório:

```bash
az deployment group what-if -g rg-delbicos -f infra/main.bicep
```

O what-if lista o que um deploy criaria, mudaria ou apagaria, sem aplicar nada. Em 01/12/2026 a única diferença foi `customDomain.useSubDomainName`, que o Azure só usa na hora de ligar o domínio e não devolve na leitura. Qualquer outra diferença quer dizer que alguém mudou a storage pelo portal ou que o arquivo precisa ser atualizado.

## Como aplicar

```bash
az deployment group create -g rg-delbicos -f infra/main.bicep
bash infra/enable-static-website.sh
```

Rode sempre o what-if antes. Para recriar do zero, crie antes os registros `asverify.azure` e `asverify.stag` na Cloudflare, senão o Azure recusa o domínio próprio.
