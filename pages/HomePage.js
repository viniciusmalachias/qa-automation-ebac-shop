const { expect } = require('../utils/expect');

class HomePage {
  constructor(page) {
    this.page = page;
  }

  async abrir() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
    await expect(this.page).toHaveTitle(/EBAC/);
    await expect(this.page.getByRole('heading', { name: 'Produtos em destaque' })).toBeVisible();
  }

  async escolherProduto(nome) {
    // O produto aparece mais de uma vez na vitrine. O link da imagem fica coberto
    // por outra faixa da página, então clico no link do título (h3.name).
    await this.page.locator('h3.name a').filter({ hasText: nome }).first().click();
    await expect(this.page).toHaveURL(/\/product\//);
  }
}

module.exports = { HomePage };
