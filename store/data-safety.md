# Segurança dos dados e outras declarações do Play Console

Respostas sugeridas para **Política > Conteúdo do app**. Confira cada uma antes de enviar: quem responde pelas
declarações é a conta de desenvolvedor.

## Por que a resposta é "não coleta dados"

Para o Google, "coletar" é **enviar dados para fora do aparelho** (para o seu servidor ou o de terceiros). No Cotaí:

- Orçamentos, clientes, catálogo e dados da empresa ficam só no banco local do aparelho. Dados processados apenas no
  aparelho **não** precisam ser declarados.
- PDFs e backups só saem do aparelho quando a pessoa escolhe compartilhar, e ela escolhe o destino. Compartilhamento
  iniciado pelo usuário não conta como coleta.
- A compra do Cotaí Pro é feita pela **Google Play Billing**. O pagamento é processado pelo Google; o app só pergunta
  à Play se o Pro foi comprado e guarda "comprado / não comprado" no aparelho. Não há servidor nosso nem validação de
  recibos em servidor.
- O app não tem anúncios, analytics, relatórios de falha nem SDKs de terceiros que enviem dados.

## Formulário "Segurança dos dados"

| Pergunta | Resposta |
|---|---|
| O app coleta ou compartilha algum dos tipos de dados do usuário exigidos? | **Não** |

Com "Não", o formulário pula as perguntas de criptografia e exclusão de dados e vai direto para o resumo, que mostra
na loja: **"Nenhum dado coletado"** e **"Nenhum dado compartilhado com terceiros"**.

> Se no futuro entrar algo como Firebase, Crashlytics, analytics, anúncios, login ou backup na nuvem, este
> formulário **precisa** ser refeito antes de publicar a versão.

## Outras declarações

| Seção | Resposta sugerida |
|---|---|
| Política de privacidade | https://cotai-orcamentos.pages.dev/privacidade |
| Acesso ao app | **Todas as funcionalidades estão disponíveis sem acesso especial** (não há login) |
| Anúncios | **Não**, o app não contém anúncios |
| Classificação do conteúdo | Categoria **"Utilitário, produtividade, comunicação ou outro"**; responda **Não** a violência, sexo, linguagem, drogas, apostas e conteúdo gerado por usuários compartilhado com outras pessoas. Resultado esperado: **Livre** (L / PEGI 3) |
| Público-alvo e conteúdo | Faixa etária **18 anos ou mais** (ferramenta para profissionais); o app **não** é voltado para crianças |
| App de notícias | **Não** |
| Apps governamentais | **Não** |
| Recursos financeiros | **Meu app não oferece nenhum recurso financeiro** (o Cotaí só gera documentos de orçamento; não faz pagamentos, empréstimos nem transações) |
| Saúde | **Não** |
| ID de publicidade | **Não**, o app não usa o ID de publicidade |
| Rastreamento de contatos / COVID | **Não** |

## Permissões que o app pede (para conferência)

| Permissão | Por quê |
|---|---|
| `INTERNET` | Padrão do Capacitor; usada só para a Google Play Billing (o app funciona offline) |
| `com.android.vending.BILLING` | Compra do Cotaí Pro pela Google Play |
| `ACCESS_NETWORK_STATE` | Adicionada pela biblioteca da Google Play Billing para saber se há conexão |
| `READ/WRITE_EXTERNAL_STORAGE` (só Android 10 ou anterior) | Salvar o PDF e o backup em Documentos/Cotai em aparelhos antigos |

Nenhuma dessas permissões exige declaração especial no Play Console.
