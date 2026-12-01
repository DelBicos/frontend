<p align="center">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/DelBicos_git.png">
      <source media="(prefers-color-scheme: light)" srcset="assets/DelBicos_LogoH.png">
      <img alt="Shows a black logo in light color mode and a white one in dark color mode." src="assets/DelBicos_git.png">
    </picture>
</p>

<p align="center">
  <a href="#-about">About</a> |
  <a href="#-apresentação">Apresentação</a> |
  <a href="#-ambientes">Ambientes</a> |
  <a href="#-novidades-de-28-a-3011">Novidades</a> |
  <a href="#-prototype">Prototype</a> |
  <a href="#️-tecnologies">Tecnologies</a> |
  <a href="#-team">Team</a> |
  <a href="#-project-structure">Project Structure</a> |
  <a href="#️-installation">Installation</a> |
  <a href="https://github.com/DelBicos/backend">Backend</a> |
  <a href="https://github.com/DelBicos/docs">Docs</a> |
  <a href="https://docs.delbicos.com.br">Guia de uso</a>
</p>

# 💻 About

DelBicos (Delivery de Bicos) conecta clientes e trabalhadores informais da mesma vizinhança. O produto é um aplicativo [Expo](https://expo.dev) (React Native) para Android, iOS e web. A API fica no repositório [DelBicos/backend](https://github.com/DelBicos/backend).

Profissionais informais, de diversas vertentes, têm muita dificuldade para adquirir clientes na sua região de atuação, muitas vezes tendo que se deslocar por longas distâncias para chegar aos seus clientes, quando não o inverso. Enquanto que na outra ponta, clientes que se mudaram há pouco tempo para a região encontram muita dificuldade e insegurança ao procurar por profissionais confiáveis para realizar tarefas em suas residências.

Ao solucionar esse problema, notaria-se também os seguintes benefícios para a sociedade:

- A diminuição do translado entre cliente e profissional, que causaria a redução da emissão de gases do efeito estufa nesta atividade;
- O aumento de demanda para profissionais de diversas comunidades, contribuindo com a redução da desigualdade social;
- A integração de indivíduos no ciclo de consumo de serviços locais, levando à melhora na qualidade de vida;
- O acompanhamento das atividades e avaliações, levando a melhor confiabilidade e segurança.

> Os dois grupos destacados no problema descrito, compõem o público-alvo deste projeto.

> > 📌 **Status:** $\color{Apricot}{Em\ desenvolvimento}$

🔗 **Repositório de documentação:** [DelBicos Docs](https://github.com/DelBicos/docs)

<br>

## 🎬 Apresentação

A aplicação está no ar em [delbicos.com.br](https://delbicos.com.br), e o guia de uso para clientes e profissionais fica em [docs.delbicos.com.br](https://docs.delbicos.com.br). Abaixo, o vídeo de pitch e os fluxos principais da navegação.

<image src="assets/delbicos_pitch_HD.gif" alt="Vídeo PITCH do projeto DelBicos" width="80%">
<p>Vídeo PITCH do projeto DelBicos
<p>
<image src="assets/nav-busca.gif" alt="Início e busca por categoria, serviço e dia" width="80%">
<p>Início e busca por categoria, serviço e dia
<p>
<image src="assets/nav-login.gif" alt="Login com e-mail e senha" width="80%">
<p>Login com e-mail e senha
<p>
<image src="assets/nav-agendamento.gif" alt="Perfil do profissional, agendamento e pagamento" width="80%">
<p>Perfil do profissional, agendamento e pagamento
<p>
<image src="assets/nav-area-cliente.gif" alt="Área do cliente: agendamentos e perfil" width="80%">
<p>Área do cliente: agendamentos e perfil
<p>
<image src="assets/nav-painel-profissional.gif" alt="Painel do profissional" width="80%">
<p>Painel do profissional
<p>
<image src="assets/nav-temas.gif" alt="Temas claro, escuro e alto contraste" width="80%">
<p>Temas claro, escuro e alto contraste
<p>
<image src="assets/nav-assistente.gif" alt="Assistente (chatbot)" width="80%">
<p>Assistente (chatbot)

<br>

## 🌐 Ambientes

| Ambiente | Branch | Endereço |
| --- | --- | --- |
| Produção | `main` | [delbicos.com.br](https://delbicos.com.br): Azure, com a Vercel como reserva automática |
| Homologação | `stag` | [stag.delbicos.com.br](https://stag.delbicos.com.br): Azure, com API e banco próprios |
| Guia de uso | `main` do DelBicos/docs | [docs.delbicos.com.br](https://docs.delbicos.com.br) |

Abra a PR para a `stag` e confira na homologação; a produção só recebe a PR de release da `stag` para a `main`. A Cloudflare atende todos os endereços e, no site principal, um Worker serve o Azure e cai para a Vercel se o Azure falhar, sem mudar o endereço. O diagrama completo está no [README do DelBicos/docs](https://github.com/DelBicos/docs#-ambientes-e-infraestrutura). Domínio, API e chaves vêm das variáveis `EXPO_PUBLIC_*`, nunca do código.

As storages do Azure que servem o site (`stdelbicosfer` na produção e `stdelbicosferstag` na homologação) estão descritas como código, em Bicep, na pasta [`infra/`](infra/). O [`infra/README.md`](infra/README.md) explica o que o arquivo cobre, o que fica de fora (o site estático, os arquivos publicados e o DNS) e como conferir com o `what-if` antes de aplicar.

<br>

## 🆕 Novidades de 28 a 30/11

- **Assistente em janela flutuante:** a corujinha abre uma janela pequena no canto, como os chats do LinkedIn, com as cores e os balões do chat entre usuários. O áudio é gravado pelo próprio botão de enviar.
- **Assistente para todos:** aparece em todas as páginas, também para quem não entrou na conta (modo visitante, sem voz). No primeiro acesso do dia, a corujinha pulsa e se apresenta num balão.
- **Respostas com a documentação:** o assistente responde dúvidas de uso com o link da página de [docs.delbicos.com.br](https://docs.delbicos.com.br), e os links nas mensagens são clicáveis.
- **Central de Ajuda:** no fim do FAQ, a seção "Não encontrou o que precisava?" leva à documentação oficial ou abre a conversa com o assistente.
- **Rodapé em todas as páginas:** o aviso de direitos do Quem Somos virou o componente `SiteFooter`.
- **Stripe só no pagamento:** o Stripe.js carrega só no checkout e na tela de status do pagamento, e o assistente de modo de teste do Stripe não cobre mais a corujinha.
- **Qualidade:** a cobertura mínima de testes subiu para 85%, e cada deploy no Azure espera o anterior terminar.

<br>

## 🎨 Prototype

O protótipo do DelBicos no Figma serve como uma demonstração visual interativa das funcionalidades centrais do sistema. Ele apresenta a página inicial, a navegação para pesquisa de profissionais, os fluxos de cadastro e login de usuários, além das interações de agendamento de serviços e pagamentos. Embora a página do administrador esteja desenvolvida, as áreas dedicadas aos perfis de cliente e profissional ainda estão em fase de finalização.

🔗 👉 [![Figma](https://img.shields.io/badge/Figma-F24E1E?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/proto/1xZfYHmDwbr9aaqoh5ddxN/DelBicosV2?node-id=1364-969&t=tZpzceJg13szkrPk-1)

<br>

## 🛠️ Tecnologies

![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white) ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white) ![Javascript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) ![Git](https://img.shields.io/badge/GIT-E44C30?style=for-the-badge&logo=git&logoColor=white) ![Typescript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white) ![Swift](https://img.shields.io/badge/swift-F54A2A?style=for-the-badge&logo=swift&logoColor=white) ![Objective-C](https://img.shields.io/badge/OBJECTIVE--C-%233A95E3.svg?style=for-the-badge&logo=apple&logoColor=white) ![Java](https://img.shields.io/badge/java-%23ED8B00.svg?style=for-the-badge&logo=openjdk&logoColor=white) ![Kotlin](https://img.shields.io/badge/Kotlin-0095D5?&style=for-the-badge&logo=kotlin&logoColor=white) ![Express](https://img.shields.io/badge/Express%20js-000000?style=for-the-badge&logo=express&logoColor=white) ![MaterialUI](https://img.shields.io/badge/Material%20UI-007FFF?style=for-the-badge&logo=mui&logoColor=white) ![Node](https://img.shields.io/badge/Node%20js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white) ![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=Postman&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) ![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) ![Zustand](https://img.shields.io/badge/Zustand-007ACC?style=for-the-badge&logo=React&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white) ![Figma](https://img.shields.io/badge/Figma-F24E1E?style=for-the-badge&logo=figma&logoColor=white) ![Penpot](https://img.shields.io/badge/Penpot-000000?style=for-the-badge&logo=penpot&logoColor=white) ![Gimp](https://img.shields.io/badge/gimp-5C5543?style=for-the-badge&logo=gimp&logoColor=white) ![Inkscape](https://img.shields.io/badge/Inkscape-000000?style=for-the-badge&logo=Inkscape&logoColor=white) ![Vscode](https://img.shields.io/badge/Vscode-007ACC?style=for-the-badge&logo=visual-studio-code&logoColor=white) ![Android](https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white) ![iOS](https://img.shields.io/badge/iOS-000000?style=for-the-badge&logo=ios&logoColor=white) ![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white) ![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white) ![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white) ![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

<br>

## 👥 Team

|                        Nome                        | Função                                 |
| :------------------------------------------------: | -------------------------------------- |
|  [Fernando Chibli](https://github.com/fershibli)   | _CTO e Desenvolvedor FullStack_        |
| [Douglas Wenzel](https://github.com/douglaswenzel) | _Scrum Master e Desenvolvedor FullStack_ |
|   [Isabel Maito](https://github.com/isabelmaito)   | _Designer e Desenvolvedora FullStack_  |

<br>

## 📝 Project Structure

```
frontend
├── src
│  ├── api             # Legado (auth, chatbot, pagamentos). Chamadas novas vão para as stores
│  ├── assets          # Imagens e fontes
│  ├── components
│  │  ├── features     # Componentes com regra de negócio (agenda, gestão do agendamento...)
│  │  ├── layout       # Cabeçalho, navegação inferior, container de página
│  │  └── ui           # Peças reutilizáveis (botão, campos, selo de verificado...)
│  ├── config          # Variáveis de ambiente do app
│  ├── hooks           # Hooks reutilizáveis (voz, sockets de chat e localização, sessão do chatbot)
│  ├── lib             # Integrações de plataforma (HTTP, Stripe, upload, logger) e regras espelhadas do servidor
│  ├── utils           # Funções puras (erros, formatação, estilos só-web, nomes de ícones)
│  ├── screens         # Telas e navegação (public / private: admin, chat, chatbot, client, professional, tickets)
│  ├── stores          # Estado global (Zustand) e único lugar que fala com a API
│  └── theme           # Cores e temas (claro, escuro, alto contraste)
├── patches            # Correções de dependências aplicadas no npm install (patch-package)
├── docs               # Guias e relatórios
├── public             # Configuração do site estático
├── infra              # Bicep das storages do site no Azure (produção e homologação)
├── nginx              # Templates do contêiner de produção
├── scripts            # Scripts do Android (Gradle) e de sincronização das regras
├── app.json           # Configuração do Expo (plugins, permissões)
└── .agents/rules      # Regras de arquitetura do projeto (fonte do CLAUDE.md e AGENTS.md)
```

> As pastas `ios/` e `android/` são **geradas** (`expo prebuild`) e não são versionadas.
> `npm run ios` / `npm run android` criam a pasta sozinhos; a fonte de verdade é o `app.json`.

## ⚙️ Installation

```bash
git clone https://github.com/DelBicos/frontend.git
cd frontend
npm install          # também aplica os patches de patch-package
cp .env.example .env # se existir; veja src/config/varEnvs.ts para as variáveis
```

Qualidade antes de abrir um PR:

```bash
npx tsc --noEmit     # tipos
npm run lint         # ESLint + Prettier
npm test             # Jest
```

## 📚 Documentação

- **Guia de uso** (clientes e profissionais): [docs.delbicos.com.br](https://docs.delbicos.com.br), com o código em [DelBicos/docs](https://github.com/DelBicos/docs).
- **Guias técnicos e relatórios** em [docs/](docs/): contribuição, requisitos (RF03, RF04), inventário do chatbot e relatório do frontend.

## Running the Project

To run the project, use the following command:

```
npm start
```

This will start the development server.

### Running on Android Emulator

To run the project on an Android emulator, ensure you have the Android SDK and an emulator set up. Use the Android scripts below:

Basic Android run (with Metro, stable cross-platform):

```
pnpm android
```

Stable cross-platform run (same flow as `pnpm android`):

```
pnpm android:stable
```

Assemble debug APK with Gradle wrapper (without Expo `--configure-on-demand`):

```
pnpm android:assemble:debug
```

Assemble release APK with Gradle wrapper:

```
pnpm android:assemble:release
```

Install debug build on emulator/device with Gradle wrapper:

```
pnpm android:install
```

Deep clean (remove previous build folders + `gradlew clean`):

```
pnpm android:clean
```

Clean rebuild using Expo cache flag:

```
pnpm android:clean:cache
```

Install/open app without starting Metro:

```
pnpm android:no-bundler
```

Local release build:

```
pnpm android:release
```

JVM/Gradle diagnostics (useful for onboarding and troubleshooting):

```
pnpm android:jvm
```

If you prefer npm, replace `pnpm` with `npm run`.

Expo direct Android flow (kept as fallback):

```
pnpm android:expo
```

Current script mappings in package.json:

```
android -> npm run android:stable
android:expo -> expo run:android
android:stable -> npm run android:install && npm run start
android:assemble:debug -> node scripts/android/gradlew-runner.mjs app:assembleDebug -x lint -x test --build-cache -PreactNativeDevServerPort=8081
android:assemble:release -> node scripts/android/gradlew-runner.mjs app:assembleRelease -x lint -x test --build-cache -PreactNativeDevServerPort=8081
android:deploy:debug -> npm run set:dev && npm run android:assemble:debug && npm run cp:android:debug
android:deploy:release -> npm run set:prod && npm run android:assemble:release && npm run cp:android:release
android:install -> node scripts/android/gradlew-runner.mjs app:installDebug -x lint -x test --build-cache -PreactNativeDevServerPort=8081
android:clean -> node scripts/android/clean.mjs
android:clean:cache -> expo run:android --no-build-cache
android:no-bundler -> expo run:android --no-bundler
android:release -> expo run:android --variant release
android:jvm -> node scripts/android/jvm-info.mjs
```

Android troubleshooting notes:

- If you get `No matching variant ... No variants exist` on Windows, prefer `pnpm android:stable` or `pnpm android:install` instead of `pnpm android`.
- Run `pnpm android:jvm` and confirm Java is available (recommended JDK 17).
- Run `pnpm android:clean` before retrying a failed Android build.

### Running on iOS Simulator

To run the project on an iOS simulator, ensure you have Xcode installed. Use the iOS scripts below:

Basic iOS run (with Metro):

```
pnpm ios
```

Clean rebuild (when build cache is inconsistent):

```
pnpm ios:clean
```

Install/open app without starting Metro:

```
pnpm ios:no-bundler
```

Local release build:

```
pnpm ios:release
```

If you prefer npm, replace `pnpm` with `npm run`.

Current script mappings in package.json:

```
ios -> expo run:ios
ios:clean -> expo run:ios --no-build-cache
ios:no-bundler -> expo run:ios --no-bundler
ios:release -> expo run:ios --configuration Release
```

### Running on Web

To run the project on a web browser, use the following command:

```
npm run web
```

## Linting and Formatting

To ensure code quality and consistency, this project uses ESLint and Prettier. You can run the following commands to lint and format your code:

### Linting

To check for linting errors, run:

```
npm run lint
```

### Fixing Linting Errors

To automatically fix linting errors, run:

```
npm run lint --fix
```

### Formatting

To check for formatting issues, run:

```
npm run format:check
```

### Fixing Formatting Issues

To automatically fix formatting issues, run:

```
npm run format:fix
```

## Recommended VS Code Extensions

To enhance your development experience with ESLint and Prettier, consider installing the following extensions:

- **ESLint**: Integrates ESLint into your editor for real-time linting.
- **Prettier - Code formatter**: Automatically formats your code according to Prettier's rules.

By installing these extensions, you can maintain code quality and consistency throughout your project.
