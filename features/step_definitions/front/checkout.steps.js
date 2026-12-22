const { Given, When, Then } = require('@cucumber/cucumber');
const { criarCliente } = require('../../../utils/cliente');

// nome do campo que aparece no .feature -> nome da propriedade no cliente
const CAMPOS = { 'e-mail': 'email', CEP: 'cep' };

Given('estou na tela de checkout', async function () {
  await this.carrinho.irParaOCheckout();
});

When('tento finalizar a compra sem preencher nenhum dado', async function () {
  await this.checkout.pagarNaEntrega();
  await this.checkout.aceitarTermos();
  await this.checkout.finalizarCompra();
});

When('preencho os dados de cobrança', async function () {
  await this.checkout.preencherCobranca(criarCliente());
});

When('preencho os dados de cobrança, mas com o campo {string} valendo {string}', async function (campo, valor) {
  const propriedade = CAMPOS[campo];
  if (!propriedade) throw new Error(`campo desconhecido no cenário: ${campo}`);
  await this.checkout.preencherCobranca(criarCliente({ [propriedade]: valor }));
});

When('escolho pagar na entrega', async function () {
  await this.checkout.pagarNaEntrega();
});

When('aceito os termos', async function () {
  await this.checkout.aceitarTermos();
});

When('tento finalizar a compra', async function () {
  await this.checkout.finalizarCompra();
});

Then('vejo a mensagem de campo obrigatório para {string}', async function (campo) {
  // o campo vem entre aspas na mensagem da loja: O campo "Nome" do endereço...
  await this.checkout.confirmarErro(`"${campo}"`);
});

Then('vejo a mensagem {string}', async function (mensagem) {
  await this.checkout.confirmarErro(mensagem);
});

Then('vejo o aviso para aceitar os termos', async function () {
  await this.checkout.confirmarAvisoDeTermos();
});

Then('continuo na tela de checkout', async function () {
  await this.checkout.confirmarQueNaoFinalizou();
});
