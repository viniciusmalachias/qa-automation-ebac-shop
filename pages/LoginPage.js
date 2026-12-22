const { expect } = require('../utils/expect');

class LoginPage {
  constructor(page) {
    this.page = page;
  }

  async abrir() {
    await this.page.goto('/minha-conta/');
    await expect(this.page.locator('#username')).toBeVisible();
  }

  async entrar(email, senha) {
    await this.page.locator('#username').fill(email);
    await this.page.locator('#password').fill(senha);
    await this.page.locator('[name="login"]').click();
  }

  async confirmarMensagemDeErro() {
    await expect(this.page.locator('.woocommerce-error')).toBeVisible();
  }

  async mensagemDeErro() {
    return this.page.locator('.woocommerce-error').innerText();
  }

  async confirmarQueContinuaNoLogin() {
    await expect(this.page.locator('#username')).toBeVisible();
  }

  async confirmarAreaLogada() {
    await expect(this.page.locator('.woocommerce-MyAccount-navigation')).toBeVisible();
  }
}

module.exports = { LoginPage };
