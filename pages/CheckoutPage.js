const { expect } = require('../utils/expect');
const { emNumero } = require('../utils/dinheiro');

class CheckoutPage {
  constructor(page) {
    this.page = page;
  }

  get erros() {
    return this.page.locator('.woocommerce-error li');
  }

  async preencherCobranca(cliente) {
    await this.page.locator('#billing_first_name').fill(cliente.nome);
    await this.page.locator('#billing_last_name').fill(cliente.sobrenome);
    await this.page.locator('#billing_address_1').fill(cliente.endereco);
    await this.page.locator('#billing_city').fill(cliente.cidade);
    await this.page.locator('#billing_state').selectOption({ label: cliente.estado });
    await this.page.locator('#billing_postcode').fill(cliente.cep);
    await this.page.locator('#billing_phone').fill(cliente.telefone);
    await this.page.locator('#billing_email').fill(cliente.email);
  }

  async pagarNaEntrega() {
    await this.page.locator('#payment_method_cod').check();
  }

  async aceitarTermos() {
    await this.page.locator('#terms').check();
  }

  async finalizarCompra() {
    // O checkout recalcula o pedido por ajax quando preencho os campos, então espero ele ficar quieto.
    await this.page.waitForLoadState('networkidle');
    const [resposta] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('wc-ajax=checkout')),
      this.page.locator('#place_order').click(),
    ]);
    // Aqui não tento de novo sozinho: reenviar poderia criar dois pedidos.
    expect(resposta.status(), `a loja respondeu ${resposta.status()} ao finalizar`).toBeLessThan(500);
  }

  async resumoDoPedido() {
    return this.page.locator('.woocommerce-checkout-review-order-table').innerText();
  }

  async totalDoPedido() {
    return emNumero(await this.page.locator('.order-total').innerText());
  }

  async confirmarErro(trecho) {
    await expect(this.erros.filter({ hasText: trecho })).toHaveCount(1);
  }

  async confirmarAvisoDeTermos() {
    await expect(this.page.locator('.woocommerce-error')).toContainText('termos');
  }

  async confirmarQueNaoFinalizou() {
    await expect(this.page).toHaveURL(/\/checkout\/$/);
  }
}

module.exports = { CheckoutPage };
