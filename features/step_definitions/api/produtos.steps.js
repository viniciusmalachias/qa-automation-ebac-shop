const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('../../../utils/expect');

When('listo {int} produtos', async function (quantidade) {
  await this.api.listarProdutos({ per_page: quantidade });
});

When('listo produtos com per_page {string}', async function (valor) {
  await this.api.listarProdutos({ per_page: valor });
});

When('detalho o produto {int}', async function (id) {
  await this.api.detalharProduto(id);
});

Then('a resposta é uma lista com {int} produtos', async function (quantidade) {
  expect(Array.isArray(this.api.ultima.corpo)).toBe(true);
  expect(this.api.ultima.corpo).toHaveLength(quantidade);
});

Then('todos os produtos têm id, nome e preço em {string}', async function (moeda) {
  for (const produto of this.api.ultima.corpo) {
    expect(produto.id, 'id').toBeGreaterThan(0);
    expect(produto.name, 'nome').toBeTruthy();
    expect(produto.prices.currency_code).toBe(moeda);
    expect(Number(produto.prices.price)).toBeGreaterThan(0);
  }
});

Then('o nome do produto é {string}', async function (nome) {
  expect(this.api.ultima.corpo.name).toBe(nome);
});

Then('o produto tem variações de tamanho e cor', async function () {
  const variacoes = this.api.ultima.corpo.variations;
  expect(variacoes.length).toBeGreaterThan(0);
  const nomes = variacoes[0].attributes.map((a) => a.name);
  expect(nomes).toEqual(expect.arrayContaining(['Size', 'Color']));
});
