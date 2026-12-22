const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('../../../utils/expect');
const { criarCliente } = require('../../../utils/cliente');

function slugDe(nome) {
  return nome.toLowerCase().replace(/\s+/g, '-');
}

Given('que estou na página inicial da loja', async function () {
  await this.home.abrir();
});

Given('que abro a página do produto {string}', async function (nome) {
  this.dados.produto = nome;
  await this.produto.abrir(slugDe(nome));
  this.dados.precoNaPagina = await this.produto.precoExibido();
});

Given('que tenho o produto {string} no tamanho {string} e cor {string} no carrinho', async function (nome, tamanho, cor) {
  this.dados.produto = nome;
  await this.produto.abrir(slugDe(nome));
  await this.produto.escolherTamanho(tamanho);
  await this.produto.escolherCor(cor);
  await this.produto.adicionarAoCarrinho();
  await this.produto.confirmarQueFoiAdicionado(nome);
  await this.carrinho.abrir();
  this.dados.precoUnitario = await this.carrinho.precoUnitario();
});

When('escolho o produto {string} na vitrine', async function (nome) {
  this.dados.produto = nome;
  await this.home.escolherProduto(nome);
});

When('adiciono ao carrinho o tamanho {string} na cor {string}', async function (tamanho, cor) {
  await this.produto.escolherTamanho(tamanho);
  await this.produto.escolherCor(cor);
  await this.produto.adicionarAoCarrinho();
  await this.produto.confirmarQueFoiAdicionado(this.dados.produto);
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
  // uso poll porque o valor é atualizado na tela depois da resposta do servidor
  await expect.poll(() => this.carrinho.subtotal()).toBe(esperado);
  await expect.poll(() => this.carrinho.total()).toBe(esperado);
});

Then('o carrinho está vazio', async function () {
  await this.carrinho.confirmarCarrinhoVazio();
  await this.carrinho.confirmarItensNoCarrinho(0);
});

Then('o preço unitário do carrinho é igual ao preço da página do produto', async function () {
  // o texto da página pode vir com mais coisa, então comparo só o número
  const daPagina = Number(this.dados.precoNaPagina.replace(/[^\d,]/g, '').replace(',', '.'));
  expect(this.dados.precoUnitario).toBe(daPagina);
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

Then('a forma de pagamento do pedido é {string}', async function (forma) {
  expect(await this.pedido.formaDePagamento()).toBe(forma);
});
