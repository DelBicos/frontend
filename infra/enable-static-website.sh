#!/usr/bin/env bash
# Liga o "site estático" nas storages do site. O Bicep não tem essa opção:
# ela é uma configuração do serviço de blobs, feita pela CLI.
# Uso (Azure Cloud Shell): bash infra/enable-static-website.sh
set -euo pipefail

RG="${RG:-rg-delbicos}"

for account in stdelbicosfer stdelbicosferstag; do
  echo "Site estático em $account"
  az storage blob service-properties update \
    --account-name "$account" --auth-mode key \
    --account-key "$(az storage account keys list -g "$RG" -n "$account" --query '[0].value' -o tsv)" \
    --static-website --index-document index.html --404-document index.html -o none
done
