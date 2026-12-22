const { expect } = require('../utils/expect');
const { recarregarSeCaiu } = require('../utils/gateway');

class LoginPage {
  constructor(page) {
    this.page = page;
  }

  async abrir() {
    await this.page.goto('/minha-conta/');
    await recarregarSeCaiu(this.page);
    await expect(this.page.locator('#username')).toBeVisible();
  }

  async entrar(email, senha) {
    await this.page.locator('#username').fill(email);
    await this.page.locator('#password').fill(senha);
    await this.page.locator('[name="login"]').click();
  }

  async confirmarMensagemDeErro(trecho) {
    await expect(this.page.locator('.woocommerce-error')).toContainText(trecho);
  }

  async confirmarQueContinuaNoLogin() {
    await expect(this.page.locator('#username')).toBeVisible();
  }

  async confirmarAreaLogada() {
    await expect(this.page.locator('.woocommerce-MyAccount-navigation')).toBeVisible();
  }
}

module.exports = { LoginPage };
