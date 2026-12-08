<p align="center">
  <img src="public/pwa-192.png" alt="Cotaí" width="96" height="96" />
</p>

<h1 align="center">Cotaí</h1>
<p align="center"><strong>Orçamento pronto em 1 minuto.</strong></p>

<p align="center">
  <a href="https://cotai-orcamentos.pages.dev"><strong>Acessar o app →</strong></a>
</p>

<p align="center">
  <img alt="Vue 3" src="https://img.shields.io/badge/Vue-3-42b883?logo=vuedotjs&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" />
  <img alt="Bootstrap 5" src="https://img.shields.io/badge/Bootstrap-5-7952b3?logo=bootstrap&logoColor=white" />
  <img alt="PWA" src="https://img.shields.io/badge/PWA-offline-5a0fc8?logo=pwa&logoColor=white" />
  <img alt="Cloudflare Pages" src="https://img.shields.io/badge/Cloudflare-Pages-f38020?logo=cloudflare&logoColor=white" />
  <img alt="Android" src="https://img.shields.io/badge/Android-Capacitor-3ddc84?logo=android&logoColor=white" />
</p>

<p align="center">
  <img src="docs/lista.png" alt="Lista de orçamentos" width="230" />
  <img src="docs/orcamento.png" alt="Criação de orçamento" width="230" />
  <img src="docs/pdf.png" alt="PDF gerado pelo app" width="300" />
</p>

## Sobre o projeto

O **Cotaí** é um aplicativo gratuito (web e Android) para pequenos negócios e profissionais autônomos (eletricistas, oficinas,
lojas, prestadores de serviço e freelancers) criarem **orçamentos profissionais em PDF** e enviarem para o cliente
pelo **WhatsApp**, tudo pelo celular.

Muitos desses profissionais ainda fazem orçamentos à mão, em mensagens soltas ou em planilhas difíceis de usar no
celular. O resultado parece amador, dá trabalho refazer cálculos e fica difícil acompanhar o que foi aprovado. O Cotaí
resolve isso com um fluxo direto: **cadastrar os itens uma vez, montar o orçamento em poucos toques e enviar um PDF com
a cara da empresa**.

Três princípios guiaram o projeto:

- **Simples de verdade.** Sem cadastro, login ou configuração. Abriu, usou.
- **Privacidade por padrão.** Não existe servidor: todos os dados ficam no próprio aparelho do usuário.
- **Funciona em qualquer lugar.** É um PWA instalável que funciona **offline**, ideal para quem orça na obra, na rua ou
  no balcão. Também é publicado como **app Android** na Google Play, a partir do mesmo código.

## Funcionalidades

**Orçamentos**
- Numeração sequencial automática por ano (`2026-0001`, `2026-0002`...)
- Itens do catálogo ou avulsos, com quantidade decimal (ex.: `2,5 m²`), unidade, valor unitário e subtotal
- Desconto em R$ ou %, frete/acréscimo e total calculado em tempo real
- Data, validade, prazo de entrega, condições de pagamento e observações
- Acompanhamento por status (rascunho, enviado, aprovado e recusado) e duplicação de orçamentos
- Lista com busca, filtro por status e por período, e soma dos valores filtrados

**PDF e envio**
- PDF profissional gerado **no próprio navegador**, com logo, cor da marca, dados da empresa e do cliente, tabela de
  itens, totais, condições, validade e espaço para assinaturas
- Envio do PDF como arquivo pela **Web Share API** (o menu "compartilhar" nativo do celular)
- Botão de WhatsApp com resumo do orçamento já formatado
- O status passa para "Enviado" automaticamente ao compartilhar

**Cadastros**
- Dados da empresa: logo (reduzida automaticamente), cor do PDF, contato e textos padrão
- Clientes com busca, podendo ser cadastrados direto na tela do orçamento
- Catálogo de produtos e serviços para montar orçamentos mais rápido

**Dados e apoio**
- Backup e restauração completos em JSON
- Página de apoio ao projeto com **QR Code Pix** e código copia e cola gerados localmente (só na versão web)

**App Android e Cotaí Pro**
- PDF e backup salvos em `Documentos/Cotai` e enviados pelo menu de compartilhamento nativo do Android
- Botão "voltar" do Android integrado (fecha modais, volta telas e sai do app na lista)
- **Cotaí Pro**, compra única pela Google Play: PDF sem o rodapé "Gerado com Cotaí", modelos de PDF Moderno e
  Minimalista e numeração personalizada (ex.: `ORC-2026-0001`). Os recursos do Pro são ligados e desligados em
  `src/config.js`

## Stack

| Camada | Tecnologia |
|---|---|
| Interface | **Vue 3** (Composition API, `<script setup>`) + **Vite** |
| Estilo | **Bootstrap 5** via Sass (tema customizado, sem jQuery e sem o JS do Bootstrap) + Bootstrap Icons |
| Estado | **Pinia** |
| Rotas | **Vue Router** (com carregamento sob demanda das telas) |
| Persistência | **IndexedDB** com **Dexie** |
| PDF | **jsPDF** + **jspdf-autotable** |
| QR Code | **qrcode** |
| PWA / offline | **vite-plugin-pwa** (Workbox) |
| Hospedagem | **Cloudflare Pages** (site estático, deploy contínuo a partir do GitHub) |
| App Android | **Capacitor** (Filesystem, Share, App, Status Bar, Splash Screen) |
| Compras | **cordova-plugin-purchase** (Google Play Billing), sem servidor |

## Destaques técnicos

- **Arquitetura offline-first e sem backend.** O app é 100% estático. Todos os dados vivem no IndexedDB do navegador,
  com pedido de armazenamento persistente, e o service worker guarda o app para uso sem internet. Em tempo de execução
  o app não faz nenhuma chamada de rede com dados do usuário.
- **Dinheiro em centavos inteiros.** Todos os valores são calculados e armazenados como inteiros, evitando os erros
  clássicos de ponto flutuante (`0,1 + 0,2`). A formatação usa `Intl.NumberFormat` e `Intl.DateTimeFormat` em pt-BR.
- **Pix BR Code implementado do zero.** O payload "copia e cola" segue o padrão EMV do Banco Central, com o checksum
  **CRC16-CCITT** calculado no app e validado contra o exemplo oficial do manual do Pix.
- **CNPJ alfanumérico.** A validação de documentos já suporta o novo formato de CNPJ com letras, vigente desde julho de
  2026, além de CPF e CNPJ numérico, com máscaras que se adaptam ao tipo digitado.
- **Numeração à prova de conflitos.** O número do orçamento é reservado numa transação do banco apenas ao salvar, então
  rascunhos descartados não "queimam" números, e backups importados não geram duplicidade.
- **Histórico preservado.** Cada orçamento guarda uma cópia dos dados do cliente; editar o cadastro depois não altera
  um orçamento já enviado.
- **Carregamento leve.** As bibliotecas de PDF (a parte mais pesada) só são carregadas quando necessárias, e já em
  segundo plano ao abrir um orçamento. Cada tela também é carregada sob demanda, então a abertura do app baixa só o
  necessário.
- **Compartilhamento robusto.** Navegadores exigem um toque recente do usuário para compartilhar arquivos. Se gerar o
  PDF demorar e essa permissão expirar, o app pede um toque de confirmação; sem suporte à Web Share API, o PDF é baixado.
- **Mobile-first.** Navegação inferior no celular e superior no desktop, campos com teclado adequado (numérico,
  telefone, e-mail) e um campo de moeda no estilo dos apps de banco, em que os dígitos preenchem da direita para a esquerda.

## Estrutura

```
src/
├─ views/         # telas: orçamentos, editor, clientes, catálogo, empresa, backup, sobre, privacidade
├─ components/    # editor de itens, totais, seletor de cliente, modais, campos com máscara
├─ stores/        # estado global (Pinia): empresa, clientes, catálogo, orçamentos, interface
├─ composables/   # geração de PDF, compartilhamento, backup, plataforma (web/Android)
├─ billing/       # compra do Pro: Google Play e modo de simulação
├─ utils/         # Pix (BR Code + CRC16), CPF/CNPJ, máscaras, formatação, cálculos, modelos de PDF
├─ db/            # esquema do banco local (Dexie)
├─ native.js      # integração com o Android (barras do sistema, botão voltar, splash)
└─ config.js      # dados configuráveis (Pix, contato, nome do app, recursos do Pro)
android/          # projeto Android gerado pelo Capacitor (versão, assinatura, ícones)
assets/           # imagens de origem do ícone e da splash do Android
store/            # textos da Google Play, plano de capturas e respostas da Segurança dos dados
```

## Rodando localmente (web)

Requisito: **Node.js 20 ou mais recente**.

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # gera a versão de produção em dist/
npm run preview    # testa a pasta dist/ localmente
```

Antes de publicar, ajuste nome, contato, Pix e recursos do Pro em [`src/config.js`](src/config.js).

**Cloudflare Pages:** comando de build `npm run build` e pasta de saída `dist`. O app Android não altera nada no deploy
da web: o service worker continua ativo no navegador e é desligado só dentro do app.

## App Android

O app Android usa o **Capacitor**, que empacota a mesma pasta `dist/` dentro de um app nativo. O código detecta a
plataforma (`usePlatform()`): no Android o Pix some, o Pro aparece e os arquivos usam as APIs nativas.

| Dado | Valor |
|---|---|
| Id do app (`appId`) | `br.com.castilhotech.cotai`: **definitivo, nunca altere** (a Play identifica o app por ele) |
| Produto do Pro | `cotai_pro`, não consumível (compra única) |
| SDK | `minSdk` 26 (Android 8), `targetSdk` 37 |

### Requisitos

- **Node.js 20+**
- **JDK 21** (ou 17), por exemplo o Eclipse Temurin
- **Android Studio** com, em *SDK Manager*:
  - *SDK Platforms*: Android 16 (API 36) ou mais recente
  - *SDK Tools*: Android SDK Build-Tools, Android SDK Platform-Tools e Android SDK Command-line Tools
- Variável de ambiente `ANDROID_HOME` apontando para o SDK (no Windows, normalmente
  `C:\Users\<usuário>\AppData\Local\Android\Sdk`) e a pasta `platform-tools` no `PATH` (para o `adb`)

Dicas para Windows:

- A pasta do projeto tem "ç" no nome. O Android Gradle Plugin reclama de caminhos com acentos, por isso
  `android/gradle.properties` já tem `android.overridePathCheck=true`.
- Antivírus com "verificação HTTPS" (Avast, AVG...) quebra os downloads do Gradle com erro `PKIX`. Para resolver,
  crie `C:\Users\<usuário>\.gradle\gradle.properties` com a linha
  `systemProp.javax.net.ssl.trustStoreType=Windows-ROOT`.

### Scripts

| Comando | O que faz |
|---|---|
| `npm run build:web` | Gera só a versão web (`dist/`), igual ao `npm run build` |
| `npm run build:android` | Gera a web e copia para o projeto Android (`cap sync`) |
| `npm run open:android` | Abre o projeto no Android Studio |
| `npm run release:android` | Gera e assina o **AAB** (para a Play) e o **APK** de release (para testar no celular) |
| `npm run build:android:mock` | Build de teste com a **compra simulada** do Pro (ver abaixo) |
| `npm run dev:mock` | Servidor de desenvolvimento no navegador com a compra simulada |

Saídas do `release:android`:

- `android/app/build/outputs/bundle/release/app-release.aab`: envie este para a Play
- `android/app/build/outputs/apk/release/app-release.apk`: instale este no celular

### Assinatura (keystore)

A Play exige que todo envio seja assinado com a mesma **chave de upload**. Ela fica **fora do projeto** e nunca vai para
o git (`*.jks`, `*.keystore` e `keystore.properties` estão no `.gitignore`).

Configuração inicial, feita uma vez só:

1. Gere a chave (o `keytool` vem com o JDK e vai pedir as senhas no terminal):
   ```bash
   keytool -genkeypair -v -keystore C:/Users/<usuário>/keystores/cotai-upload.jks -alias cotai-upload -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Copie `android/keystore.properties.example` para `android/keystore.properties` e preencha o caminho e as senhas.
   Se preferir não deixar as senhas no arquivo, use as variáveis de ambiente `COTAI_STORE_PASSWORD` e
   `COTAI_KEY_PASSWORD`.
3. **Faça backup** do arquivo `.jks` e das senhas num lugar seguro fora do computador (gerenciador de senhas, pendrive).
   Sem a chave de upload não é possível enviar atualizações. Com a Assinatura de apps do Google Play ela pode ser
   trocada pelo suporte do Google, mas o processo demora.

O build de release **para com erro** se não encontrar a assinatura ou se o build tiver a compra simulada.

### Testando no celular

1. No celular, ative as **opções do desenvolvedor**: *Configurações > Sobre o telefone* e toque 7 vezes em
   *Número da versão*. Depois, em *Configurações > Sistema > Opções do desenvolvedor*, ative a **Depuração USB**.
2. Conecte o cabo USB, aceite a autorização no celular e confira:
   ```bash
   adb devices
   ```
3. Instale o APK de release:
   ```bash
   npm run release:android
   adb install -r android/app/build/outputs/apk/release/app-release.apk
   ```
   Ou, para desenvolver, rode pelo Android Studio (`npm run build:android && npm run open:android` e depois *Run*), que
   instala uma versão de debug.

> **Debug × release:** as duas versões são assinadas com chaves diferentes e uma não instala por cima da outra
> (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`). Para trocar, é preciso `adb uninstall br.com.castilhotech.cotai`, o que
> **apaga os dados do app** no celular. Faça um backup pelo próprio app antes.

**Inspecionar o app:** com uma versão de debug instalada, abra `chrome://inspect` no Chrome do computador para ver o
console e os elementos do app, como num site.

**Testar o Pro sem a Play:** `npm run build:android:mock` gera um build em que a compra é simulada (aparece uma janela
"Aprovar compra / Simular cancelamento" e nada é cobrado). Instale pelo Android Studio. **Nunca publique esse build**:
o `release:android` se recusa a assiná-lo. A compra real só funciona com o app instalado pela Play (teste interno) e
o produto `cotai_pro` ativo no Console.

### Publicando uma nova versão

1. Em [`android/app/build.gradle`](android/app/build.gradle), aumente o **`versionCode`** (número inteiro que **sempre
   sobe**: 1, 2, 3...; a Play recusa um número repetido ou menor) e ajuste o **`versionName`** (o que o usuário vê,
   ex.: `1.0.1`).
2. Gere o release: `npm run release:android`.
3. Teste o APK no celular (`adb install -r ...`, que atualiza sem perder os dados).
4. No Play Console, crie uma nova versão na faixa desejada (teste interno, fechado ou produção), envie o `.aab` e
   escreva as notas da versão.
5. Faça o commit da versão (ex.: `Versão 1.0.1`) e, se quiser, crie uma tag `v1.0.1`.

Se a atualização mexer na web, lembre que o deploy da Cloudflare sai da branch `main`.

### Checklist do Play Console

Os textos prontos estão na pasta [`store/`](store/): ficha da loja, plano de capturas e respostas da Segurança dos
dados.

**1. Conta de desenvolvedor**
- [ ] Criar a conta em [play.google.com/console](https://play.google.com/console) (taxa única de US$ 25), de
      preferência como **Organização**, com um e-mail da empresa. É preciso ter o número **D-U-N-S** da empresa, que é
      gratuito e pode levar até ~30 dias para sair.
- [ ] Concluir a verificação de identidade e de contato.
- [ ] Criar o **perfil de pagamentos** (conta de comerciante) com os dados bancários, para vender o Pro.
- [ ] Contas **pessoais** criadas a partir de nov/2023 precisam de um **teste fechado com pelo menos 12 testadores
      por 14 dias seguidos** antes de liberar a produção. Contas de organização não têm essa exigência.

**2. Criar o app**
- [ ] *Criar app*: nome "Cotaí: Orçamento em PDF", idioma **Português (Brasil)**, tipo **App**, **Gratuito** (o Pro é
      vendido dentro do app). Aceitar as declarações.
- [ ] Manter ativada a **Assinatura de apps do Google Play** (padrão). O Google guarda a chave final e a nossa
      keystore vira a chave de upload.

**3. Conteúdo do app** (*Política > Conteúdo do app*), com as respostas de
[`store/data-safety.md`](store/data-safety.md)
- [ ] Política de privacidade: `https://cotai-orcamentos.pages.dev/privacidade` (precisa estar publicada na `main`)
- [ ] Acesso ao app, anúncios, classificação do conteúdo, público-alvo, recursos financeiros e ID de publicidade
- [ ] Segurança dos dados: **não coleta e não compartilha dados**

**4. Ficha da loja**, com os textos de [`store/listing.md`](store/listing.md) e as imagens de
[`store/screenshots.md`](store/screenshots.md)
- [ ] Nome, descrição curta e descrição completa
- [ ] Ícone 512×512, imagem de destaque 1024×500 e de 2 a 8 capturas de telefone
- [ ] Categoria **Empresas** e e-mail de contato

**5. Teste interno** (*Testar e lançar > Teste > Teste interno*)
- [ ] Criar uma lista de testadores (até 100 e-mails de contas Google)
- [ ] Criar uma versão e enviar o `app-release.aab`
- [ ] Abrir o link de participação no celular, aceitar e instalar o Cotaí **pela Play Store**

**6. Produto Cotaí Pro** (*Monetizar > Produtos > Produtos únicos*). Só fica disponível depois do primeiro AAB enviado.
- [ ] Criar o produto com o id **`cotai_pro`** (igual ao `config.js`; não dá para mudar depois), nome
      "Cotaí Pro", descrição e preço em reais
- [ ] **Ativar** o produto

**7. Testadores de licença** (*Configuração > Teste de licença*)
- [ ] Adicionar os e-mails que vão testar a compra. Para eles, a compra usa um cartão de teste e **não é cobrada**.
- [ ] No celular de teste, comprar o Pro, fechar e abrir o app (deve continuar Pro) e testar "Restaurar compra".
- [ ] Para repetir o teste, reembolsar ou revogar a compra em *Gestão de pedidos*. O Pro some na próxima abertura
      do app com internet.

**8. Teste fechado** (obrigatório para contas pessoais, opcional para organização)
- [ ] Criar a faixa de teste fechado, adicionar os testadores e manter o teste ativo pelo prazo exigido.
- [ ] Pedir o acesso à produção no Painel do Console.

**9. Produção**
- [ ] Mesclar a branch `android` na `main`, para a Cloudflare publicar a política de privacidade atualizada.
- [ ] Em *Produção*, escolher os países (ex.: Brasil), criar a versão com o AAB e enviar para revisão.
- [ ] A primeira revisão costuma levar de alguns dias a uma semana. Se quiser, use a liberação gradual (ex.: 20%).

## Autor

Desenvolvido por **Augusto Castilho**, da **Castilho Tech Soluções Digitais**, empresa de Leopoldina/MG especializada em
software sob medida, automações e consultoria em tecnologia para pequenos e médios negócios.

- Site: [castilhotech.dev.br](https://castilhotech.dev.br)
- E-mail: [contato@castilhotech.dev.br](mailto:contato@castilhotech.dev.br)
- Instagram: [@castilho_tech](https://www.instagram.com/castilho_tech/)
- WhatsApp: [(32) 99966-9302](https://wa.me/5532999669302)

Precisa de um sistema sob medida para o seu negócio? **[Fale comigo no WhatsApp](https://wa.me/5532999669302)**
