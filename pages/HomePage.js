const { expect } = require('../utils/expect');
const { recarregarSeCaiu } = require('../utils/gateway');

class HomePage {
  constructor(page) {
    this.page = page;
  }

  async abrir() {
    await this.page.goto('/');
    await recarregarSeCaiu(this.page);
    await this.page.waitForLoadState('networkidle');
    await expect(this.page).toHaveTitle(/EBAC/);
    await expect(this.page.getByRole('heading', { name: 'Produtos em destaque' })).toBeVisible();
  }

  async escolherProduto(nome) {
    // o link da imagem fica coberto por outra faixa, por isso clico no título
    await this.page.locator('h3.name a').filter({ hasText: nome }).first().click();
    await expect(this.page).toHaveURL(/\/product\//);
    await recarregarSeCaiu(this.page);
  }
}

module.exports = { HomePage };
