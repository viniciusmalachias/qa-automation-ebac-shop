const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('../../../utils/expect');
const { criarCliente } = require('../../../utils/cliente');
const { emNumero } = require('../../../utils/dinheiro');
const { idDoProduto } = require('../../../services/estoque');

function slugDe(nome) {
  return nome.toLowerCase().replace(/\s+/g, '-');
}

async function colocarNoCarrinho(mundo) {
  const id = await idDoProduto(mundo.page.request, mundo.dados.produto);
  const { tamanho, cor } = await mundo.escolherVariacao(mundo.page.request, id);
  await mundo.produto.escolherTamanho(tamanho);
  await mundo.produto.escolherCor(cor);
  await mundo.produto.adicionarAoCarrinho();
  await mundo.produto.confirmarQueFoiAdicionado(mundo.dados.produto);
}

Given('que estou na página inicial da loja', async function () {
  await this.home.abrir();
});

Given('que abro a página do produto {string}', async function (nome) {
  this.dados.produto = nome;
  await this.produto.abrir(slugDe(nome));
  this.dados.precoNaPagina = await this.produto.precoExibido();
});

Given('que tenho o produto {string} no carrinho', async function (nome) {
  this.dados.produto = nome;
  await this.produto.abrir(slugDe(nome));
  await colocarNoCarrinho(this);
  await this.carrinho.abrir();
  this.dados.precoUnitario = await this.carrinho.precoUnitario();
});

When('escolho o produto {string} na vitrine', async function (nome) {
  this.dados.produto = nome;
  await this.home.escolherProduto(nome);
});

When('adiciono ao carrinho um tamanho e cor que tenham estoque', async function () {
  await colocarNoCarrinho(this);
});

When('acesso a tela de carrinho', async function () {
  await this.produto.irParaOCarrinho();
  this.dados.precoUnitario = await this.carrinho.precoUnitario();
});

When('altero a quantidade do item para {int}', async function (quantidade) {
  if (this.dados.precoUnitario === undefined) {
    this.dados.precoUnitario = await this.carrinho.precoUnitario();
  }
  await this.carrinho.alterarQuantidade(quantidade);
});

When('sigo para o checkout', async function () {
  await this.carrinho.irParaOCheckout();
  await this.checkout.semTravar();
  const resumo = await this.checkout.resumoDoPedido();
  expect(resumo).toContain(this.dados.produto);
});

When('finalizo a compra com pagamento na entrega', async function () {
  await this.checkout.preencherCobranca(criarCliente());
  await this.checkout.pagarNaEntrega();
  await this.checkout.aceitarTermos();
  await this.checkout.finalizarCompra();
});

Then('o carrinho mostra {int} item {string}', async function (quantidade, nome) {
  await this.carrinho.confirmarItensNoCarrinho(quantidade);
  expect(await this.carrinho.nomeDoItem()).toContain(nome);
});

Then('o subtotal e o total do carrinho são o preço unitário vezes {int}', async function (quantidade) {
  const esperado = this.dados.precoUnitario * quantidade;
  expect(await this.carrinho.quantidade()).toBe(quantidade);
  await expect.poll(() => this.carrinho.subtotal()).toBe(esperado);
  await expect.poll(() => this.carrinho.total()).toBe(esperado);
});

Then('o carrinho está vazio', async function () {
  await this.carrinho.confirmarCarrinhoVazio();
  await this.carrinho.confirmarItensNoCarrinho(0);
});

Then('o preço unitário do carrinho é igual ao preço da página do produto', async function () {
  expect(this.dados.precoUnitario).toBe(emNumero(this.dados.precoNaPagina));
});

Then('o botão de adicionar ao carrinho está bloqueado', async function () {
  await this.produto.confirmarBotaoBloqueado();
});

Then('vejo o pedido recebido', async function () {
  await this.pedido.confirmarPedidoRecebido();
  expect(await this.pedido.numeroDoPedido()).toMatch(/^\d+$/);
});

Then('o total do pedido é o preço unitário vezes {int}', async function (quantidade) {
  expect(await this.pedido.total()).toBe(this.dados.precoUnitario * quantidade);
});

Then('o pedido lista o produto no tamanho e cor escolhidos, com {int} unidades', async function (quantidade) {
  const { tamanho, cor } = this.dados.variacao;
  const item = await this.pedido.item();
  expect(item).toContain(`${this.dados.produto} - ${tamanho}, ${cor}`);
  expect(item).toMatch(new RegExp(`×\\s*${quantidade}`));
});

Then('a forma de pagamento do pedido é {string}', async function (forma) {
  expect(await this.pedido.formaDePagamento()).toBe(forma);
});
