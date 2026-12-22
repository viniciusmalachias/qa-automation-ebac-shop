const { Given, When, Then } = require('@cucumber/cucumber');
const env = require('../../../config/env');

Given('que acesso a tela de login', async function () {
  await this.login.abrir();
});

When('tento entrar com o e-mail {string} e a senha {string}', async function (email, senha) {
  await this.login.entrar(email, senha);
});

When('entro com o usuário do arquivo .env', async function () {
  await this.login.entrar(env.usuario.email, env.usuario.senha);
});

Then('vejo uma mensagem de erro no login', async function () {
  await this.login.confirmarMensagemDeErro();
});

Then('continuo na tela de login', async function () {
  await this.login.confirmarQueContinuaNoLogin();
});

Then('vejo a área da minha conta', async function () {
  await this.login.confirmarAreaLogada();
});
