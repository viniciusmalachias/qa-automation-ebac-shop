# EBAC Shop: automação de front end

Esse é o meu projeto para o desafio técnico de QA da EBAC. A proposta era automatizar o fluxo de compra da loja de treino (https://lojaebac.ebaconline.art.br/), então o foco aqui é o front end. Deixei também uns testes de API e dois cenários de performance como extra. O enunciado dá liberdade para propor mais coisa, e a API acabou me ajudando a pensar na pergunta de investigação.

Quando uma execução termina, o relatório do Allure abre sozinho e eu também gero um resumo dos cenários em PDF.

## Stack

- Playwright para controlar o navegador (e como cliente HTTP nos testes de API)
- Cucumber, com os cenários escritos em português no formato Dado, Quando, Então
- Page Objects, uma classe para cada tela da loja
- Allure 3 para o relatório, em HTML e em PDF
- dotenv para as configurações que mudam de ambiente, num `.env` que não vai para o Git
- k6 (Grafana) para a parte de performance

Tudo em JavaScript.

## Como rodar

Precisa do Git e do Node 22.18 ou mais novo, na linha 22 ou 24 (eu uso o 24). O Cucumber e o Allure não rodam em versões anteriores.

Baixar o projeto e entrar na pasta:

```bash
git clone https://github.com/viniciusmalachias/qa-automation-ebac-shop.git
cd qa-automation-ebac-shop
```

Instalar as dependências, com um comando só (ele baixa o Chromium do Playwright junto):

```bash
npm install
```

Criar o arquivo de configuração, uma vez só. Os valores que vêm nele já funcionam:

```bash
cp .env.example .env
```

No Windows, se o `cp` não existir, é só copiar o `.env.example` e renomear a cópia para `.env`.

No Linux, se o Chromium não abrir por falta de biblioteca do sistema, rode uma vez `npx playwright install --with-deps chromium`.

Agora é escolher o que rodar:

```bash
npm run test:front   # front end, que é o desafio
npm run test:login   # só os cenários de login
npm run test:api     # extra: API, mostrando cada chamada no terminal
npm run test:all     # front e API juntos, num relatório só
npm run test:perf    # extra: performance com k6
```

Cada comando limpa o resultado anterior, roda os testes e gera o relatório no final, mesmo quando algum teste falha. É justamente nesse caso que o relatório mais ajuda.

A loja é instável, então um cenário que falha roda mais uma vez antes de ser dado como falha. Quando isso acontece, o PDF marca "2ª tentativa" e o Allure mostra as duas. Se for o fluxo de compra, a repetição pode gerar um segundo pedido de teste.

Dá para rodar um cenário só, filtrando por tag ou por nome:

```bash
node scripts/executar.js front --tags "@critico"
node scripts/executar.js front --name "Quantidade zero"
```

### Relatório

O relatório HTML abre sozinho no navegador quando a execução acaba. Se você não quiser isso (num servidor de CI, por exemplo), use `--sem-abrir` no comando ou a variável `ABRIR_RELATORIO=false`. Para abrir de novo depois:

```bash
npm run report:abrir
```

Também dá para abrir o `allure-report/index.html` direto, é um arquivo único. O PDF fica em `reports/relatorio-cenarios.pdf`.

### Acompanhando passo a passo

```bash
npm run test:front:debug
```

Abre o navegador junto com o Inspector do Playwright. Lá tem o botão de Play, o de executar um passo por vez e a lista de seletores. Vale combinar com uma tag para não percorrer tudo, por exemplo `node scripts/executar.js front --debug --tags "@login"`.

### O arquivo .env

- `BASE_URL`: o endereço da loja. Já vem preenchido.
- `HEADLESS`: `true` roda sem abrir a janela, `false` mostra o navegador trabalhando. O `.env.example` já vem com `false`; em máquina sem tela (um servidor Linux, por exemplo), use `true`.
- `USUARIO_EMAIL` e `USUARIO_SENHA`: opcionais, um usuário que já exista na loja. Sem eles os 2 cenários de login válido aparecem como "ignorados" no relatório. Eu não criei conta na loja por conta própria, então se você tiver uma é só preencher.

## Como o projeto está organizado

```
features/
  front/                 cenários de front em Gherkin
  api/                   cenários de API em Gherkin
  step_definitions/      o código que executa cada frase dos cenários
  support/               hooks (abrir e fechar navegador, print, vídeo) e o "mundo" do Cucumber
pages/                   uma classe por tela da loja
services/                cliente das APIs da loja e consulta de estoque
utils/                   funções pequenas (dinheiro, cliente fictício, erro de gateway)
config/env.js            lê o .env
performance/k6/          os 2 cenários do k6
scripts/                 roda os testes, gera o relatório do Allure e o PDF
cucumber.js              perfis de execução (front e api)
allurerc.mjs             configuração do relatório
```

O caminho de um cenário é simples. O `.feature` descreve o que acontece em português. O `step_definitions` transforma cada frase em uma chamada. As `pages` sabem mexer na tela, e o `services` faz esse papel na API. Os seletores ficam só nas pages, então se a loja mudar um botão de lugar eu ajusto em um arquivo só.

## O que automatizei no front

O cenário principal faz os 7 passos do desafio na ordem: abre a página inicial, escolhe um produto da vitrine, adiciona ao carrinho, abre o carrinho, muda a quantidade, segue para o checkout e finaliza. Eu consigo ir até "Pedido recebido" usando pagamento na entrega, que é a única forma que a loja deixa fechar sem gateway.

Contando ele, são 21 execuções de front:

- Compra completa: o fluxo acima, conferindo carrinho, total, forma de pagamento e o item que ficou no pedido (produto, tamanho, cor e quantidade).
- Produto: o botão de adicionar fica bloqueado sem tamanho e cor, e o preço da página é o mesmo do carrinho.
- Carrinho: aumentar a quantidade (2, 5 e 10) recalcula subtotal e total, diminuir também, e quantidade zero esvazia o carrinho.
- Checkout: cada campo obrigatório vazio (6 campos), e-mail inválido, CEP inválido e tentativa sem aceitar os termos.
- Login: 3 tentativas inválidas mostram a mensagem certa para cada caso e não entram. O login válido só roda se houver usuário no `.env`.

Nas contas eu não escrevo o preço no teste. Ele lê o valor que está na tela e confere se a conta fecha (preço x quantidade). Se a loja mudar o preço da jaqueta o teste continua valendo, e se o cálculo da loja estiver errado ele quebra.

Tamanho e cor também não são fixos. Eu começava sempre com a M vermelha, até que depois de várias rodadas ela ficou com 1 unidade e o teste não conseguia mais pedir 3. Agora, antes de escolher, ele consulta o estoque e pega a variação que tem mais. A escolhida fica registrada no relatório.

## Análise de qualidade

### O que considerei mais crítico

1. A compra completa até o pedido recebido. É o que faz a loja ganhar dinheiro. Se isso quebra, o resto perde importância.
2. O cálculo do carrinho quando muda a quantidade. Erro aqui é prejuízo ou cliente cobrado a mais. Também tem risco técnico, porque a tela depende de uma atualização no servidor.
3. A validação do checkout. Pedido com endereço, e-mail ou telefone ruim vira problema de entrega e de atendimento.
4. A escolha de tamanho e cor. Todos os produtos da vitrine têm variação. Sem essa trava entra produto sem especificação.
5. A consistência do preço entre produto, carrinho e checkout.
6. O controle de acesso das APIs. Rota administrativa aberta seria o pior caso possível, por isso virou cenário.

### Riscos que apareceram no mapeamento

- Instabilidade do ambiente. A loja devolveu 502 Bad Gateway (nginx) algumas vezes ao adicionar ao carrinho, atualizar o carrinho e finalizar o pedido. Para mim é o maior risco para a confiança da automação. Quando o erro aparece ao abrir uma página ou mexer no carrinho, o teste tenta de novo, no máximo 3 vezes. No botão de finalizar pedido ele não repete o clique, para não criar dois pedidos. Se mesmo assim o cenário cair, ele roda mais uma vez do começo.
- No checkout, se o recálculo do pedido falhar, a área de pagamento fica travada girando, sem mensagem nenhuma. O cliente só sai disso se recarregar a página, e numa loja de verdade isso tende a virar venda perdida. Confirmei simulando o erro 502 nessa chamada (print em `evidencias/checkout-travado.png`). O teste percebe, recarrega e preenche de novo.
- Atualizar o carrinho duas vezes seguidas, sem pausa, falhava (sem resposta ou 502). Com uns 4 segundos entre as atualizações funcionou. Em vez de uma pausa fixa, a automação espera a página assentar antes da próxima ação.
- Clique perdido antes do JavaScript da página carregar. Se eu escolho tamanho ou cor rápido demais, o clique não pega e o botão de adicionar continua bloqueado. Resolvi conferindo se a opção ficou marcada e tentando de novo se não ficou. No carrinho acontece parecido: se eu preencho a quantidade antes do script carregar, o botão de atualizar fica desabilitado. Ali eu espero o script terminar antes de preencher.
- O link da imagem do produto na vitrine fica coberto por uma faixa da página no desktop (1280px). O clique na imagem é interceptado e o link do título funciona. Pode ser um problema de usabilidade, vale conversar com o front.
- Cart-Token no lugar do Nonce. Na Store API, com um Cart-Token válido a loja aceita até um Nonce falso. Pelo que vi isso é o desenho da API (o token autentica o carrinho) e não um defeito, mas quem integra precisa saber. A escrita só é barrada quando faltam os dois.
- A listagem de usuários do WordPress responde sem token (`/wp-json/wp/v2/users` devolve id e nome). É o comportamento padrão do WordPress, mas expõe o nome do usuário do administrador, o que ajuda quem quer adivinhar senha. Registrei como observação e não como defeito confirmado.
- O login devolve status 200 mesmo com senha errada e mostra o erro dentro da página. Também é o padrão do WooCommerce. Quem testar login por API não pode confiar só no status.
- A tela de carrinho tem textos em inglês ("Price", "Quantity", "Apply Coupon", "Update Cart") no meio de uma loja em português. Não quebra a compra, mas é uma inconsistência.
- O estoque é compartilhado e acaba. Cada compra de teste consome unidades, e uma variação fixa no teste vira falha falsa depois de um tempo.
- Cada rodada cria um pedido de verdade. Os dados são fictícios, mas o pedido existe. Por isso não dá para rodar a suíte de front a cada commit sem sujar o ambiente.

### O que decidi testar

O fluxo pedido, as regras de cálculo e de validação em volta dele, o controle de acesso básico das APIs e uma linha de base de performance. Escolhi o que custa dinheiro ou impede a venda e que dá para verificar de forma confiável nesse ambiente.

### O que decidi não testar, e por quê

- Pagamento real (cartão, Pix). O ambiente só tem transferência, cheque e pagamento na entrega. Não existe gateway para exercitar.
- Carga pesada e stress. A loja já cai com pouco paralelismo e é um ambiente público. Um teste pesado seria agressivo com quem usa e sem autorização. Por isso o k6 é leve.
- Segurança a fundo (injeção, XSS, força bruta). Não tenho autorização para isso num ambiente que não é meu. Os cenários de acesso na API são verificações simples, sem tentativa de invasão.
- Outros navegadores e celular. Rodei só em Chromium desktop. Num projeto real eu adicionaria Firefox, WebKit e um viewport mobile, mas preferi aprofundar em um navegador.
- Cupom de desconto válido. Não conheço nenhum cupom da loja.
- E-mails de pedido e painel administrativo. Não tenho acesso à caixa de entrada nem ao backoffice.
- Cadastro de conta. Criar conta é uma ação que prefiro não fazer sozinho num ambiente que não é meu.
- Acessibilidade. É importante, mas pede uma análise própria e eu não quis fazer meia análise.

## Desafio de investigação

Cenário: "Às vezes, o cliente paga, mas o pedido não aparece em Meus Pedidos." Sem acesso ao código, só com produção, logs básicos e o apoio de Produto e Backend.

### Minha primeira ação

Eu não começaria testando nem teorizando. Começaria pedindo um caso real ao suporte: número do pedido (se o cliente tiver), e-mail, data e hora do pagamento, forma de pagamento e o ID da transação. Também perguntaria se o cliente estava logado ou se comprou como visitante.

O motivo é que "às vezes" é vago demais para investigar. Com um caso na mão eu sigo o rastro exato daquela compra. Sem ele eu ficaria adivinhando.

### Hipótese inicial

Minha primeira aposta é que o pedido existe, mas não está ligado à conta do cliente. Em loja que aceita compra como visitante isso é comum: o cliente paga sem login, ou com um e-mail diferente do da conta, o pedido nasce sem dono, e a tela "Meus Pedidos" só mostra o que pertence à conta. O checkout desta loja, por exemplo, aceita compra sem login.

A segunda hipótese, mais grave, é que o pagamento foi aprovado, mas o pedido não foi criado, ou ficou com um status que a listagem não mostra (pendente, aguardando pagamento). Aqui entra a confirmação do meio de pagamento (callback ou webhook) que pode ter chegado atrasada, chegado duas vezes ou não ter chegado. Tem até um indício na minha automação: a loja respondeu 502 ao finalizar o pedido em alguns momentos. Se o servidor cai depois que o pagamento passou e antes de gravar o pedido, o sintoma é exatamente esse.

### Como eu reduziria a incerteza rápido

Olharia três lugares, sempre com o caso concreto e nessa ordem:

1. O provedor de pagamento. O pagamento foi mesmo capturado? Qual o status e a hora?
2. O pedido no backend, com ajuda do time de Backend. Existe um pedido para esse e-mail ou transação? Em que status? Está ligado a algum usuário?
3. Os logs na hora do pagamento. Erros 5xx, falha de webhook, timeout, erro na criação do pedido.

Com o time de Produto eu confirmaria qual é a regra esperada: compra como visitante deve aparecer em Meus Pedidos quando o e-mail é o mesmo? Quais status a tela precisa listar? Sem isso eu posso chamar de defeito o que é regra, ou o contrário.

Com isso o caso cai em um de três grupos, e cada um aponta para um responsável:

| O que eu encontro | O que significa |
|---|---|
| Pagamento ok, pedido existe, sem dono ou com outro e-mail | Problema de vínculo com a conta. Ajuste na regra do checkout ou na listagem |
| Pagamento ok, pedido existe com status que a listagem esconde | Problema de filtro ou de status em Meus Pedidos |
| Pagamento ok, pedido não existe | O mais grave: falha na criação do pedido ou no retorno do pagamento. Prioridade máxima |

Depois de entender um caso, eu pediria ao Backend uma conciliação: listar os pagamentos aprovados dos últimos 7 dias que não têm pedido correspondente. Isso mostra o tamanho do problema (é um cliente ou cem?) e se existe padrão em comum, como forma de pagamento, horário, visitante ou logado, navegador.

Em paralelo eu avisaria o suporte para tratar os clientes afetados na hora (confirmar o pedido manualmente, evitar cobrança em dobro) enquanto a causa não está fechada. E, com a causa identificada, transformaria o cenário num teste automatizado para essa falha não voltar sem ninguém perceber.

## Extras: API e performance

O desafio é de front end, então esses dois são complemento.

### API (25 execuções)

Usei as rotas que a própria tela chama (a Store API do WooCommerce) e o formulário de login. Descobri quais eram olhando o que a loja expõe em `/wp-json/`.

- Produtos: listar com sucesso (200, 5 itens, moeda BRL), detalhar um produto que existe, produto inexistente (404) e `per_page` inválido, com 0, 1000 e texto (400).
- Carrinho: adicionar, atualizar a quantidade e remover, conferindo o total a cada etapa. Também os exploratórios: sem Nonce e sem Cart-Token (401), sem payload (400), JSON quebrado (400), quantidade inválida com 0, -1, texto e 9999 (400), e produto variável sem escolher a variação (400).
- Acesso: rotas administrativas sem token (401) e com credencial inválida (401), criar post sem estar logado (401), login inválido que não cria sessão e login válido que cria (esse só roda com usuário no `.env`).

### Performance (2 cenários, k6)

1. `vitrine.js`: leitura. Lista os produtos e abre o detalhe de um deles.
2. `carrinho.js`: escrita. Cria um carrinho, adiciona a jaqueta (na variação com mais estoque), muda a quantidade e remove.

A carga é pequena de propósito, no máximo 3 usuários virtuais, com limites de tempo e de erro definidos no próprio script. A loja é um ambiente de treino e já respondeu 502 com pouco paralelismo, então a ideia é ter uma linha de base e não derrubar o site.

Na minha medição de 22/12/2026, com essa carga, a vitrine teve 95% das respostas em até cerca de 1 segundo e 0% de erro. No carrinho foram 95% abaixo de 586 ms e 0% de erro, com todas as checagens passando (adicionar devolveu 201, atualizar e remover devolveram 200 e o total bateu). Os relatórios HTML dessa rodada estão em `evidencias/k6/`. É uma medida pontual de um ambiente de treino, não um teste de capacidade.

Para instalar o k6: `winget install k6` no Windows, `brew install k6` no Mac, ou a documentação oficial no Linux. No Windows, abra um terminal novo depois de instalar, senão o comando não é encontrado. Depois o `npm run test:perf` roda os dois e salva um relatório HTML de cada um em `reports/k6/`.

## Evidências

Na pasta `evidencias/` estão o PDF com os cenários de uma execução completa, o vídeo e o print do fluxo principal, o print do checkout travado, o resumo dos resultados e os relatórios do k6 (`k6/`). O relatório completo do Allure é gerado a cada execução com os comandos acima. Não versionei esse porque ele se regenera em segundos.

## O que eu faria com mais tempo

- Rodar também em Firefox e WebKit, e num viewport de celular.
- Montar um job de CI manual, sem rodar a cada commit por causa dos pedidos reais, publicando o relatório.
- Escrever mais cenários de k6, mas só depois de combinar com o dono do ambiente quanta carga ele aguenta.
