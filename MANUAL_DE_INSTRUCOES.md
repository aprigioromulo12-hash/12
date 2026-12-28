# Manual de Instruções — NOCT • Fênix Azul (00_48)

Este pacote contém **tudo em um só lugar**: interface web Fênix Azul, servidor Node/Express, sistema de Chave Key real (`FNX-...`), Voz Neural natural (24kHz), chat com memória, busca web verificada, terminal autônomo de 5 fases, suporte GGUF local, wrapper Android (`noct-android/`), workflow do APK (`.github/workflows/build-apk.yml`) e o instalador para Termux (`instalar_termux.sh`).

---

## 1. O que vem neste pacote

- `src/` — Interface completa Fênix Azul, modais, áudio/TTS, leitor GGUF e testes.
- `public/images/` — Papel de parede e emblema oficial Fênix Azul.
- `server.ts` — Servidor Express com rotas protegidas por Chave Key, IA online, Voz Neural e exportação do pacote.
- `noct-android/` — Estrutura Android WebView + workflow GitHub Actions para compilar o APK.
- `instalar_termux.sh` — Script automático para preparar e rodar tudo no Termux.
- `.env.example` — Modelo de variáveis de ambiente (sem senhas reais).
- `MANUAL_DE_INSTRUCOES.md` — Este manual.

---

## 2. Como rodar no Termux (Android)

1. Extraia o arquivo `NOCT-FENIX-AZUL-COMPLETO.zip` no celular:
   ```bash
   pkg update -y && pkg install -y unzip nodejs-lts git
   unzip NOCT-FENIX-AZUL-COMPLETO.zip -d noct-fenix-azul
   cd noct-fenix-azul
   ```
2. Rode o instalador automático:
   ```bash
   chmod +x instalar_termux.sh
   ./instalar_termux.sh
   ```
3. Configure suas variáveis no arquivo `.env` (criado a partir do `.env.example`):
   ```bash
   nano .env
   ```
   Preencha:
   - `GEMINI_API_KEY` — sua chave Gemini (opcional se quiser usar apenas GGUF local).
   - `OWNER_PIN` — sua senha de dono (ex: 4 a 32 caracteres). Se deixar vazio, o app pede para você definir no 1º acesso pela tela Fênix.
   - `NOCT_ACCESS_KEYS` — opcional; chaves extras separadas por vírgula.
4. Inicie o servidor local:
   ```bash
   npm run dev
   ```
5. Abra no navegador do celular:
   ```
   http://localhost:3000
   ```

---

## 3. Como subir para o GitHub e baixar de volta

> **Importante:** nunca envie os arquivos `.env` ou a pasta `.noct_data/` para o GitHub. O arquivo `.gitignore` já bloqueia os dois automaticamente.

### Subir (primeiro envio)
```bash
cd noct-fenix-azul
git init
git add .
git commit -m "NOCT Fenix Azul completo"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git push -u origin main
```

### Baixar de volta em qualquer aparelho ou Termux
```bash
git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
cd SEU_REPOSITORIO
chmod +x instalar_termux.sh
./instalar_termux.sh
```

---

## 4. Como gerar o APK Android pelo GitHub Actions

1. Suba o conteúdo da pasta `noct-android/` (ou o projeto inteiro) para o seu repositório no GitHub.
2. O arquivo de automação está em `noct-android/.github/workflows/build-apk.yml`.
3. Se quiser que o GitHub Actions rode automaticamente na raiz do repositório, copie o workflow para `.github/workflows/build-apk.yml` (mantendo o diretório de trabalho apontando para `noct-android`).
4. Na aba **Actions** do GitHub, clique no build e baixe o artefato `app-debug.apk`.

---

## 5. Como funciona o acesso por Chave Key Fênix

1. **1º acesso (quando `OWNER_PIN` não está no `.env`):**
   - Digite sua senha de dono no 1º campo e repita a **mesma senha** no 2º campo para confirmar.
   - Toque em **DEFINIR SENHA & GERAR CHAVE KEY**.
   - **Copie e guarde** a chave `FNX-...` exibida (ela aparece uma única vez).
   - Toque em **ENTRAR NO NÚCLEO**.
2. **Próximos acessos:**
   - Digite apenas sua chave `FNX-...` no único campo exibido e toque em **ENTRAR**.
3. **Painel Chave (Dono):**
   - Dentro do chat, toque no ícone de **Chave** no topo.
   - Confirme sua **senha de dono** + uma **Chave Key real ativa**.
   - Você poderá ver o status da conexão em nuvem, gerar novas chaves `FNX-...` e revogar chaves antigas.

---

## 6. Como usar Voz Neural, Missões e GGUF Local

- **Voz Neural natural (24kHz):** clique no ícone de alto-falante em qualquer resposta ou ative no menu do topo. Em **Configurações**, alterne entre **NOCT RJ**, **LUNA MG** e **RESENHA NE** (com ajuste de ritmo e botão de parar).
- **Terminal Autônomo (5 fases no chat):** ative o botão **AUTÔNOMO** acima do campo de mensagem ou envie `/auto seu objetivo`.
- **Memória viva:** prefixe mensagens com `anota:` ou `lembra:` para fixar fatos automaticamente; abra **Memória** no menu para exportar/importar JSON.
- **GGUF Local (offline no Termux / PC):** rode `llama-server` ou `Ollama` localmente (ex: `http://127.0.0.1:8080`), abra **Configurações → GGUF Local**, teste a conexão ou inspecione o cabeçalho de um arquivo `.gguf`.

---

## 7. Checklist rápido de segurança

- Mantenha `.env` e `.noct_data/` sempre privados (fora do GitHub).
- Defina um `OWNER_PIN` forte ou configure logo no 1º acesso antes de compartilhar o link do app.
- Revogue qualquer chave `FNX-...` que não estiver mais usando pelo painel **Chave**.
