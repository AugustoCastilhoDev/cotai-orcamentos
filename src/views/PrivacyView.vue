<script setup>
import config from '@/config'

const p = config.publisher
</script>

<template>
  <section class="mx-auto" style="max-width: 680px">
    <h1 class="page-title mb-3">Privacidade</h1>
    <div class="card">
      <div class="card-body">
        <p class="lead fs-6 fw-semibold">
          <i class="bi bi-shield-check text-success"></i>
          O {{ config.appName }} não coleta, não envia e não armazena seus dados em servidores.
        </p>

        <h2 class="h6 fw-bold mt-4">Onde ficam os dados</h2>
        <p>
          Tudo o que você cadastra (dados da empresa, clientes, catálogo e orçamentos) é salvo apenas no banco de dados
          local deste aparelho: no navegador, na versão web, ou no próprio aplicativo, na versão Android. Os PDFs são
          gerados no próprio aparelho.
        </p>

        <h2 class="h6 fw-bold mt-4">O que não fazemos</h2>
        <ul>
          <li>Não há cadastro, login ou conta.</li>
          <li>Não usamos cookies de rastreamento, analytics ou anúncios.</li>
          <li>O app não faz chamadas de rede com seus dados. Depois de aberto pela primeira vez, ele funciona offline.</li>
        </ul>

        <h2 class="h6 fw-bold mt-4">Compras pela Google Play (app Android)</h2>
        <p>
          No app Android, o recurso opcional <strong>{{ config.appName }} Pro</strong> é uma compra única feita pela
          Google Play. O pagamento é processado pelo Google, de acordo com a
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Política de Privacidade do Google</a>.
          Nós não recebemos seus dados de pagamento, nome ou e-mail.
        </p>
        <p>
          Para saber se o Pro já foi comprado, o app consulta a Google Play no próprio aparelho e guarda apenas essa
          informação (comprado ou não) localmente. Nenhum dado de compra é enviado para servidores nossos. Reembolsos e
          o histórico de compras ficam na sua conta Google Play.
        </p>

        <h2 class="h6 fw-bold mt-4">Quando algo sai do aparelho</h2>
        <p>
          Somente quando <strong>você</strong> decide: ao compartilhar um PDF, abrir o WhatsApp ou exportar um backup.
          Nesses casos, o conteúdo vai para o aplicativo ou local que você escolher.
        </p>

        <h2 class="h6 fw-bold mt-4">Cuidados</h2>
        <p>
          Se você limpar os dados do navegador, desinstalar o app ou trocar de aparelho, as informações serão perdidas.
          Faça backups regularmente na tela <RouterLink to="/backup">Backup</RouterLink>.
        </p>

        <h2 class="h6 fw-bold mt-4">Responsável</h2>
        <p>
          O {{ config.appName }} é desenvolvido e mantido pela <strong>{{ p.legalName }}</strong>,
          CNPJ {{ p.cnpj }}, {{ p.city.replace(' - ', '/') }}. Dúvidas sobre privacidade:
          <template v-if="p.email">
            escreva para <a :href="`mailto:${p.email}`">{{ p.email }}</a> ou
          </template>
          <a :href="`https://wa.me/${p.whatsapp}`" target="_blank" rel="noopener">fale conosco pelo WhatsApp</a>.
        </p>
        <p class="small text-secondary mb-0">Última atualização: dezembro de 2026.</p>
      </div>
    </div>
  </section>
</template>
