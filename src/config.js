/**
 * Configuração do Cotaí.
 * Edite este arquivo antes de publicar (veja o README.md).
 */
export default {
  appName: 'Cotaí',
  slug: 'cotai',
  slogan: 'Orçamento pronto em 1 minuto',

  // Empresa responsável pelo app (rodapé, página Sobre e Privacidade)
  publisher: {
    name: 'Castilho Tech Soluções Digitais',
    legalName: 'Castilho Tech Soluções Digitais LTDA',
    cnpj: '68.552.491/0001-17',
    city: 'Leopoldina - MG',
    // Link do nome da empresa no rodapé. Vazio = abre a página "Sobre" do próprio app.
    url: 'https://castilhotech.dev.br',
    // E-mail de contato da empresa (Sobre, Privacidade e ficha da Google Play). Deixe '' para não exibir.
    email: 'contato@castilhotech.dev.br',
    // WhatsApp de contato (DDI + DDD + número, só dígitos)
    whatsapp: '5532999669302',
    whatsappMessage: 'Olá! Vim pelo Cotaí e gostaria de falar sobre um sistema sob medida.',
    // Instagram (usuário sem @). Deixe '' para não exibir.
    instagram: 'castilho_tech'
  },

  // Cotaí Pro: compra única pela Google Play (só no app Android; na web não aparece)
  pro: {
    // Id do produto "não consumível" cadastrado no Play Console (não alterar depois de publicado)
    productId: 'cotai_pro',
    // Preço exibido no modo de simulação (VITE_BILLING_MOCK=true). O preço real vem da loja.
    mockPrice: 'R$ 19,90',
    // Recursos que fazem parte do Pro. false = o recurso some do app (para todos).
    features: {
      // Remove o rodapé "Gerado com Cotaí" do PDF
      removeFooter: true,
      // Modelos extras de layout do PDF (Moderno e Minimalista)
      extraTemplates: true,
      // Prefixo e numeração personalizados dos orçamentos
      customNumbering: true
    }
  },

  // Apoio ao projeto via Pix (QR Code estático, gerado no próprio aparelho)
  pix: {
    // Chave Pix: e-mail, CPF/CNPJ (só números), telefone no formato +5532999998888
    // ou chave aleatória (EVP). Deixe vazio ('') para esconder o botão "Apoie este projeto".
    key: '+5532999669302',
    // Nome do recebedor (até 25 caracteres; acentos são removidos automaticamente)
    name: 'Augusto Corrêa Castilho',
    // Cidade do recebedor (até 15 caracteres; acentos são removidos automaticamente)
    city: 'LEOPOLDINA',
    // Mensagem opcional que aparece para quem paga (deixe '' para não usar)
    description: 'Apoio Cotai'
  }
}
