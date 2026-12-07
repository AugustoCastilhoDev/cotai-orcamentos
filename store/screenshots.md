# Plano de imagens da loja

## O que o Play Console pede

| Item | Tamanho | Obrigatório |
|---|---|---|
| Ícone do app | 512 × 512 px, PNG 32 bits, até 1 MB | Sim |
| Imagem de destaque (feature graphic) | 1024 × 500 px, PNG ou JPG, sem transparência | Sim |
| Capturas de telefone | 2 a 8 imagens; cada lado entre 320 e 3840 px; o lado maior até 2× o menor | Sim (mínimo 2) |
| Capturas de tablet 7" e 10" | mesmas regras | Não (o app é pensado para telefone) |

**Importante:** a tela do moto g84 é 1080 × 2400 (proporção 2,22), acima do limite de 2:1. As capturas precisam ser
recortadas ou montadas numa moldura de **1080 × 1920** (9:16), que é o formato recomendado. Com pelo menos 4 capturas
de 1080 px de largura, o app também pode aparecer em destaques e recomendações da Play.

- **Ícone:** pode usar `public/pwa-512.png` (o Google aplica a máscara arredondada sozinho; não desenhe sombra nem
  borda arredondada).
- **Imagem de destaque:** fundo azul da marca (#0F52BA), ícone do Cotaí, o slogan "Orçamento pronto em 1 minuto" e um
  celular mostrando um PDF. Evite texto pequeno: ela aparece reduzida.

## Preparação dos dados de exemplo

Use uma empresa fictícia e convincente para as capturas (nada de dados reais de clientes):

- **Empresa:** "Silva Elétrica e Manutenção", MEI, com logo simples e cor azul.
- **Clientes:** 3 a 4 nomes fictícios (ex.: "Mariana Costa", "Padaria Pão Quente", "Condomínio Jardim das Flores").
- **Catálogo:** 6 a 8 itens reais do ramo (instalação de tomada, troca de disjuntor, quadro de distribuição, visita
  técnica, fio 2,5 mm por metro...).
- **Orçamentos:** 5 ou 6, com status variados (aprovado, enviado, rascunho, recusado) e valores realistas.

## Sequência das capturas (com legenda sugerida)

As legendas vão numa faixa no topo de cada imagem, em fonte grande, sobre o azul da marca.

| # | Tela | Legenda |
|---|---|---|
| 1 | Lista de orçamentos com status coloridos e o total filtrado | **Seus orçamentos organizados em um só lugar** |
| 2 | Editor do orçamento com itens, desconto e total | **Monte um orçamento em poucos toques** |
| 3 | PDF gerado (modelo Clássico) com logo e cor da marca | **PDF profissional com a sua marca** |
| 4 | Menu de compartilhamento do Android com o WhatsApp | **Envie pelo WhatsApp na hora** |
| 5 | Catálogo de produtos e serviços | **Cadastre seus serviços uma vez e reutilize** |
| 6 | Tela da empresa (logo, cor, dados) | **Seu logo, suas cores, seus dados** |
| 7 | PDF no modelo Moderno, com a tela do Pro ao lado | **Cotaí Pro: modelos extras e PDF sem rodapé** |
| 8 | Página de privacidade ou tela de backup | **Sem cadastro. Seus dados ficam no seu celular** |

As capturas 1 a 4 contam a história principal e são as que mais aparecem; capriche nelas.

## Como capturar

1. Instale a versão de release no celular e cadastre os dados de exemplo acima.
2. Ative o "modo demonstração" da barra de status, para hora fixa e bateria cheia (opcional):
   ```
   adb shell settings put global sysui_demo_allowed 1
   adb shell am broadcast -a com.android.systemui.demo -e command clock -e hhmm 0900
   adb shell am broadcast -a com.android.systemui.demo -e command battery -e level 100 -e plugged false
   ```
3. Capture cada tela pelo PC:
   ```
   adb exec-out screencap -p > captura-1.png
   ```
4. Monte as imagens finais em 1080 × 1920 (captura reduzida dentro da moldura, com a legenda no topo).
5. Salve os arquivos finais em `store/screenshots/` e envie no Play Console.

> Não mostre preços do Pro nas capturas (o preço pode mudar) e não use logos ou marcas de terceiros, além do próprio
> WhatsApp na tela de compartilhamento do sistema.
