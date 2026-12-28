#!/usr/bin/env bash
set -euo pipefail

echo "============================================"
echo "  NOCT - FENIX AZUL (00_48) | Setup Termux  "
echo "============================================"

if ! command -v node >/dev/null 2>&1; then
  echo "[!] Node.js nao encontrado. Instalando via pkg (se estiver no Termux)..."
  if command -v pkg >/dev/null 2>&1; then
    pkg update -y && pkg install -y nodejs-lts git unzip
  else
    echo "Instale o Node.js 20+ manualmente e rode este script novamente."
    exit 1
  fi
fi

echo "[1/3] Instalando dependencias..."
npm install

if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo "[2/3] Arquivo .env criado a partir do .env.example."
  echo "      Edite o .env (nano .env) para definir GEMINI_API_KEY e OWNER_PIN."
else
  echo "[2/3] Arquivo .env ja existe."
fi

echo "[3/3] Pronto! Para iniciar o servidor local, rode:"
echo "      npm run dev"
echo "      Depois abra http://localhost:3000 no navegador."
