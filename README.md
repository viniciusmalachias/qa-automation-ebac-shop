# EBAC Shop: automação de front end, API e performance

Projeto de automação de testes da loja de treino da EBAC (https://lojaebac.ebaconline.art.br/). O foco é a automação de front end do fluxo de compra pedido no desafio. Como extras, deixei testes de API (positivos e exploratórios) e dois cenários de performance. No fim de cada execução sai um relatório do Allure.

## O que tem aqui

| Parte | Ferramenta | Pasta |
|---|---|---|
| Front end (o desafio) | Playwright + Cucumber (BDD em português) + Page Objects | `features/front`, `pages` |
| Relatório | Allure 3, em HTML, e um resumo em PDF | `allure-report`, `reports` |
| Extra: API | Playwright (cliente HTTP) + Cucumber | `features/api`, `services` |
| Extra: performance | k6 (Grafana), 2 cenários | `performance/k6` |

Tudo em JavaScript. As configurações que mudam de ambiente para ambiente ficam no `.env`, que não vai para o Git.

## Como rodar

Precisa de Node 18 ou mais novo. Para o k6 (opcional) veja a seção de performance.

**1. Instalar tudo, com um comando:**

```bash
npm install
```

Esse comando já baixa o Chromium do Playwright sozinho.

**2. Criar o arquivo de configuração (uma vez só):**

```bash
cp .env.example .env
```

No Windows, dá para copiar o arquivo `.env.example` e renomear a cópia para `.env`. Os valores que vêm nele já funcionam.

**3. Rodar o que você quiser:**

```bash
npm run test:front   # testes de front end (o desafio)
npm run test:login   # só os cenários de login
npm run test:api     # extra: testes de API
npm run test:all     # front e API juntos, em um relatório só
npm run test:perf    # extra: performance com k6
```

Cada comando de teste limpa os resultados anteriores, roda a suíte e gera o relatório no final, mesmo se algum teste falhar.

Para rodar qualquer cenário isolado, dá para filtrar por tag ou por nome: `node scripts/executar.js front --tags @critico` ou `node scripts/executar.js front --name "Quantidade zero"`.

**4. Ver o relatório:**

No fim de cada execução o relatório HTML do Allure abre sozinho no navegador padrão. Para não abrir (num servidor de CI, por exemplo), use `--sem-abrir` no comando ou `ABRIR_RELATORIO=false`. Para abrir de novo depois:

```bash
npm run report:abrir
```

Ou abra o arquivo `allure-report/index.html` direto no navegador (é um arquivo único). O resumo dos cenários em PDF fica em `reports/relatorio-cenarios.pdf`.

**Para acompanhar passo a passo (modo debug):**

```bash
npm run test:front:debug
```

Abre o navegador com o Inspector do Playwright. Lá tem o botão de Play, o botão de executar um passo por vez e a lista de seletores. Use junto com uma tag para não percorrer a suíte toda: `node scripts/executar.js front --debug --tags @login`.

## O arquivo .env

| Variável | Para que serve |
|---|---|
| `BASE_URL` | Endereço da loja. Já vem preenchido |
| `HEADLESS` | `true` roda sem abrir janela. Coloque `false` para ver o navegador funcionando |
| `USUARIO_EMAIL` e `USUARIO_SENHA` | Opcional. Um usuário que já exista na loja. Sem eles, os 2 cenários de login válido aparecem como "ignorados" no relatório |

Não criei conta na loja por conta própria. Se você tiver um usuário, é só preencher.

## Estrutura do projeto

```
features/
  front/                 cenários de front em Gherkin (português)
  api/                   cenários de API em Gherkin
  step_definitions/      o código que executa cada frase dos cenários
  support/               hooks (abrir e fechar navegador, print, vídeo) e o "mundo" do Cucumber
pages/                   uma classe por tela da loja (Page Objects)
services/lojaApi.js      cliente que fala com as APIs da loja
utils/                   funções pequenas (dinheiro, cliente fictício, erro de gateway)
config/env.js            lê o .env
performance/k6/          os 2 cenários do k6
scripts/                 roda a suíte, gera o relatório do Allure e o PDF
cucumber.js              perfis de execução (front e api)
allurerc.mjs             configuração do relatório
```

A ligação entre as peças é simples: o `.feature` descreve o cenário em português, o `step_definitions` traduz cada frase em uma chamada, e as `pages` (ou o `services`) sabem mexer na tela (ou na API). Os seletores ficam só nas pages. Se a loja mudar um botão de lugar, eu corrijo em um arquivo.

## Cenários automatizados

### Front end (21 execuções, o foco do desafio)

| Funcionalidade | Cenários |
|---|---|
| Compra completa | Fluxo dos 7 passos do desafio, da página inicial até "Pedido recebido", conferindo carrinho, total e forma de pagamento |
| Produto | Botão de adicionar bloqueado sem tamanho e cor. Preço da página igual ao do carrinho |
| Carrinho | Aumentar a quantidade (2, 5 e 10) recalcula subtotal e total. Diminuir recalcula. Quantidade zero esvazia o carrinho |
| Checkout | Cada campo obrigatório vazio (6 campos). E-mail inválido. CEP inválido. Sem aceitar os termos |
| Login | 3 tentativas inválidas mostram erro e não entram. Login válido (só roda com usuário no `.env`) |

O fluxo principal cobre cada um dos passos do desafio, nesta ordem: acessar a página inicial, escolher um produto da vitrine, adicionar ao carrinho, acessar o carrinho, alterar a quantidade, seguir para o checkout e finalizar até onde o ambiente deixa (o pedido chega a "Pedido recebido", usando pagamento na entrega).

Nos cálculos eu não escrevo o preço na mão. O teste lê o preço da tela e confere se a conta fecha (preço x quantidade). Se a loja trocar o preço da jaqueta o teste continua valendo, e se o cálculo estiver errado ele quebra.

## Análise de qualidade

### Cenários que considerei mais críticos

1. **Compra completa até o pedido recebido.** É o que faz a loja ganhar dinheiro. Se quebra, o resto não importa.
2. **Cálculo do carrinho ao mudar a quantidade.** Erro aqui é prejuízo ou cliente cobrado a mais. Também é um ponto com risco técnico, porque a tela depende de uma atualização no servidor.
3. **Validação do checkout.** Pedido com endereço, e-mail ou telefone ruim vira problema de entrega e de atendimento.
4. **Escolha de tamanho e cor.** Todos os produtos da vitrine têm variação. Sem essa trava, entra produto sem especificação.
5. **Consistência de preço** entre produto, carrinho e checkout.
6. **Controle de acesso das APIs.** Rotas administrativas abertas seriam o pior caso possível. Por isso virou cenário.

### Riscos que identifiquei no mapeamento

- **Instabilidade do ambiente.** A loja respondeu **502 Bad Gateway** (nginx) algumas vezes ao adicionar ao carrinho, atualizar o carrinho e finalizar o pedido. É o maior risco para a confiança da automação.
- **Atualizar o carrinho duas vezes seguidas, sem pausa, falhava** (sem resposta ou 502). Com uns 4 segundos entre as atualizações funcionou. A automação espera a página assentar antes da próxima ação em vez de usar pausa fixa.
- **Clique perdido antes do JavaScript da página carregar.** Se eu escolho tamanho ou cor rápido demais, o clique não pega e o botão de adicionar continua bloqueado. Resolvi conferindo se a opção ficou marcada e tentando de novo.
- **Link da imagem do produto na vitrine, no desktop (1280px), fica coberto por uma faixa da página.** O clique na imagem é interceptado e o link do título funciona. Pode ser problema de usabilidade, vale conferir com o front.
- **Cart-Token no lugar do Nonce.** Na Store API, com um Cart-Token válido a loja aceita até um Nonce falso. Pelo que vi isso é o desenho da API (o token autentica o carrinho) e não um defeito, mas é um comportamento que quem integra precisa conhecer. A escrita só é barrada quando faltam os dois.
- **A listagem de usuários do WordPress responde sem token** (`/wp-json/wp/v2/users` devolve id e nome). É o comportamento padrão do WordPress, mas expõe o nome de usuário do administrador, e isso ajuda quem quer tentar adivinhar senha. Registrei como cenário de observação, não como defeito confirmado.
- **O login devolve status 200 mesmo com senha errada** e mostra o erro na página. Também é o padrão do WooCommerce. Quem testar o login por API não pode confiar só no status.
- **Tela de carrinho com textos em inglês** ("Price", "Quantity", "Apply Coupon", "Update Cart") no meio de uma loja em português. Não quebra a compra, é inconsistência.
- **Pedido criado de verdade a cada rodada.** Dados fictícios, mas o pedido existe. Não dá para rodar a suíte de front a cada commit sem sujar o ambiente.

### O que decidi testar

O fluxo pedido, as regras de cálculo e validação em volta dele, o controle de acesso básico das APIs e uma linha de base de performance. Escolhi o que custa dinheiro ou impede a venda e que dá para verificar de forma confiável nesse ambiente.

### O que decidi não testar, e por quê

- **Pagamento real (cartão, Pix).** O ambiente só tem transferência, cheque e pagamento na entrega. Não há gateway para exercitar.
- **Carga pesada e stress.** A loja já cai com pouco paralelismo e é um ambiente público. Teste pesado seria agressivo com quem mais usa e sem autorização. Por isso o k6 é leve.
- **Segurança a fundo (injeção, XSS, força bruta).** Não tenho autorização para isso em um ambiente que não é meu. Os cenários de API de acesso são verificações simples, sem tentativa de invasão.
- **Outros navegadores e celular.** Rodei só em Chromium desktop. Em um projeto real eu adicionaria Firefox, WebKit e um viewport mobile. Preferi profundidade em um navegador.
- **Cupom de desconto válido.** Não tenho cupom conhecido.
- **E-mails de pedido e painel administrativo.** Não tenho acesso à caixa de entrada nem ao backoffice.
- **Cadastro de conta.** Criar conta é uma ação que prefiro não fazer sozinho em ambiente alheio.
- **Acessibilidade.** Importante, mas pede uma análise própria. Não quis fazer meia análise.

## Desafio de investigação

**Cenário:** "Às vezes, o cliente paga, mas o pedido não aparece em Meus Pedidos." Sem acesso ao código, só produção, logs básicos e apoio de Produto e Backend.

### Primeira ação

Eu não começaria testando nem teorizando. Começaria **pedindo um caso real e concreto** ao suporte: número do pedido (se o cliente tiver), e-mail, data e hora do pagamento, forma de pagamento e o ID da transação. Também perguntaria se o cliente estava logado ou comprou como visitante.

O motivo é simples: "às vezes" é vago demais para investigar. Com um caso na mão eu sigo o rastro exato daquela compra. Sem ele eu ficaria adivinhando.

### Hipótese inicial

Minha primeira aposta é que **o pedido existe, mas não está ligado à conta do cliente**. Em loja que permite comprar como visitante isso é comum: o cliente paga sem login, ou com um e-mail diferente do da conta, o pedido é criado sem dono, e a tela "Meus Pedidos" só mostra o que pertence à conta. O checkout desta loja, por exemplo, aceita compra sem login.

Minha segunda hipótese, mais grave, é que **o pagamento foi aprovado, mas o pedido não foi criado ou ficou com um status que a listagem não mostra** (pendente, aguardando pagamento). Aqui entra a confirmação do meio de pagamento (callback ou webhook) que chegou atrasada, chegou duas vezes ou não chegou. Tem um indício disso no que vi na automação: a loja respondeu 502 ao finalizar pedido em alguns momentos. Se o servidor cai depois que o pagamento passou e antes de gravar o pedido, o sintoma é esse.

### Como reduzir a incerteza rápido

Eu olharia três lugares, sempre com o caso concreto e nessa ordem:

1. **O provedor de pagamento.** O pagamento foi mesmo capturado? Qual o status e a hora?
2. **O pedido no backend**, com ajuda do time de Backend: existe um pedido para esse e-mail ou transação? Qual o status? Está ligado a algum usuário?
3. **Os logs na hora do pagamento.** Erros 5xx, falha de webhook, timeout, erro na criação do pedido.

Com isso o caso cai em um de três grupos, e cada um aponta para um responsável:

| O que encontro | O que significa |
|---|---|
| Pagamento ok, pedido existe, sem dono ou com outro e-mail | Problema de vínculo com a conta. Ajuste na regra do checkout ou na listagem |
| Pagamento ok, pedido existe com status que a listagem esconde | Problema de filtro ou de status em Meus Pedidos |
| Pagamento ok, pedido não existe | O mais grave: falha na criação do pedido ou no retorno do pagamento. Prioridade máxima |

Depois de entender um caso, eu pediria ao Backend uma **conciliação**: listar os pagamentos aprovados dos últimos 7 dias que não têm pedido correspondente. Isso mostra o tamanho do problema, se é um cliente ou cem, e se há padrão em comum (forma de pagamento, horário, visitante ou logado, navegador).

Em paralelo, eu avisaria o suporte para tratar os clientes afetados na hora (confirmar o pedido manualmente, evitar cobrança em dobro) enquanto a causa não está fechada. E, com a causa identificada, transformaria o cenário em teste automatizado para essa falha não voltar sem ninguém perceber.

## Extras, além do que o desafio pediu

O desafio é de front end. Mesmo assim deixei dois extras, porque o próprio enunciado deixa livre propor cenários adicionais e porque a API ajuda a pensar no desafio de investigação.

### API (25 execuções)

| Assunto | Cenários |
|---|---|
| Produtos | Listar com sucesso (200, 5 itens, moeda BRL). Detalhar produto existente. Produto inexistente (404). `per_page` inválido: 0, 1000 e texto (400) |
| Carrinho | Adicionar, atualizar quantidade e remover item, conferindo o total em cada etapa. Sem Nonce e sem Cart-Token (401). Sem payload (400). JSON quebrado (400). Quantidade inválida: 0, -1, texto e 9999 (400). Produto variável sem variação (400) |
| Acesso | Rotas administrativas sem token (401). Com credencial inválida (401). Criar post sem login (401). Login inválido não cria sessão. Login válido cria sessão (só com `.env`) |

Os testes de API usam as rotas que a própria tela chama (Store API do WooCommerce) e o formulário de login. Levantei isso olhando o que a loja expõe em `/wp-json/`.

### Performance (2 cenários, k6)

1. `vitrine.js`: leitura. Lista produtos e abre o detalhe de um deles.
2. `carrinho.js`: escrita. Cria um carrinho, adiciona a jaqueta, muda a quantidade e remove.

A carga é pequena de propósito (no máximo 3 usuários virtuais) com limites de tempo e de erro configurados no próprio script. A loja é um ambiente de treino e já respondeu 502 com pouco paralelismo, então o objetivo é ter uma linha de base e não derrubar o site.

Linha de base que medi em 21/12/2026, com a carga acima: na vitrine, 95% das respostas abaixo de 849 ms e 0% de erro. No carrinho, 95% abaixo de 542 ms e 0% de erro, com todas as checagens passando (adicionar devolveu 201, atualizar e remover devolveram 200 e o total bateu). Os relatórios HTML dessa rodada estão em `evidencias/k6/`. É uma medida pontual de um ambiente de treino, não um teste de capacidade.

Instalar o k6: `winget install k6` (Windows), `brew install k6` (Mac) ou a documentação oficial para Linux. Depois, `npm run test:perf` roda os dois e salva um relatório HTML de cada um em `reports/k6/`.

## Evidências

Na pasta `evidencias/`: o PDF com os cenários de uma execução completa, o vídeo e o print do fluxo principal, o resumo de resultados e os relatórios do k6 (`k6/`). O relatório do Allure completo é gerado a cada execução com os comandos acima (não versionei porque ele se regenera em segundos).

## O que eu faria com mais tempo

- Rodar em Firefox e WebKit e em viewport de celular.
- Um job de CI manual (sem rodar a cada commit, por causa dos pedidos reais) publicando o relatório.
- Mais cenários de k6 depois de combinar com o dono do ambiente quanta carga ele aguenta.
