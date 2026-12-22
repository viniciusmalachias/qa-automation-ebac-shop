const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('../../../utils/expect');

Given('que tenho um carrinho novo na API', async function () {
  const r = await this.api.criarCarrinho();
  expect(r.status).toBe(200);
  expect(this.api.nonce, 'Nonce').toBeTruthy();
  expect(this.api.cartToken, 'Cart-Token').toBeTruthy();
});

Given('uma variação com estoque do produto {int}', async function (id) {
  this.dados.idProduto = id;
  await this.escolherVariacao(this.contextoApi, id);
});

When('adiciono {int} unidades dessa variação', async function (quantidade) {
  const { tamanho, cor } = this.dados.variacao;
  await this.api.adicionarItem({
    id: this.dados.idProduto,
    quantity: quantidade,
    variation: [
      { attribute: 'size', value: tamanho },
      { attribute: 'color', value: cor },
    ],
  });
  if (this.api.ultima.corpo?.items?.length) {
    this.dados.chaveDoItem = this.api.ultima.corpo.items[0].key;
    this.dados.precoUnitario = Number(this.api.ultima.corpo.items[0].prices.price);
  }
});

When('atualizo a quantidade do item para {int}', async function (quantidade) {
  await this.api.atualizarItem({ key: this.dados.chaveDoItem, quantity: quantidade });
});

When('removo o item do carrinho', async function () {
  await this.api.removerItem({ key: this.dados.chaveDoItem });
});

Then('o carrinho tem {int} item com {int} unidades', async function (itens, unidades) {
  const carrinho = this.api.ultima.corpo;
  expect(carrinho.items).toHaveLength(itens);
  expect(carrinho.items[0].quantity).toBe(unidades);
});

Then('o total do carrinho é o preço unitário vezes {int}', async function (quantidade) {
  // a api devolve em centavos e como texto
  const total = Number(this.api.ultima.corpo.totals.total_price);
  expect(total).toBe(this.dados.precoUnitario * quantidade);
});

Then('o carrinho da API está vazio', async function () {
  expect(this.api.ultima.corpo.items).toHaveLength(0);
});
