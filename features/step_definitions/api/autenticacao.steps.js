const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('../../../utils/expect');
const env = require('../../../config/env');

When('tento entrar pelo formulário com o usuário {string} e a senha {string}', async function (usuario, senha) {
  await this.api.entrar(usuario, senha);
});

When('entro pelo formulário com o usuário do arquivo .env', async function () {
  await this.api.entrar(env.usuario.email, env.usuario.senha);
});

Then('a página de login mostra uma mensagem de erro', async function () {
  expect(this.api.ultima.texto).toContain('woocommerce-error');
});

Then('nenhum cookie de usuário logado é criado', async function () {
  const cookies = await this.api.cookiesDaSessao();
  expect(cookies.filter((c) => c.startsWith('wordpress_logged_in'))).toHaveLength(0);
});

Then('o cookie de usuário logado é criado', async function () {
  const cookies = await this.api.cookiesDaSessao();
  expect(cookies.filter((c) => c.startsWith('wordpress_logged_in'))).not.toHaveLength(0);
});

Then('o primeiro usuário da lista mostra id e nome', async function () {
  const usuario = this.api.ultima.corpo[0];
  expect(usuario.id).toBeGreaterThan(0);
  expect(usuario.name).toBeTruthy();
});
