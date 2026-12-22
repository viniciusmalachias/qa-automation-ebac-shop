const { expect } = require('../utils/expect');
const { MAX_TENTATIVAS } = require('../utils/gateway');

class CheckoutPage {
  constructor(page) {
    this.page = page;
  }

  get erros() {
    return this.page.locator('.woocommerce-error li');
  }

  async preencherCobranca(cliente) {
    await this.semTravar(async () => {
      await this.page.locator('#billing_first_name').fill(cliente.nome);
      await this.page.locator('#billing_last_name').fill(cliente.sobrenome);
      await this.page.locator('#billing_address_1').fill(cliente.endereco);
      await this.page.locator('#billing_city').fill(cliente.cidade);
      await this.page.locator('#billing_state').selectOption({ label: cliente.estado });
      await this.page.locator('#billing_postcode').fill(cliente.cep);
      await this.page.locator('#billing_phone').fill(cliente.telefone);
      await this.page.locator('#billing_email').fill(cliente.email);
    });
  }

  // o checkout recalcula por ajax e cobre o pagamento enquanto isso. se o ajax der erro,
  // a cobertura fica lá pra sempre, aí só recarregando
  async semTravar(acao) {
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
      if (acao) await acao();
      await this.page.waitForLoadState('networkidle');
      const liberou = await expect(this.page.locator('.blockUI.blockOverlay'))
        .toHaveCount(0)
        .then(() => true, () => false);
      if (liberou) return;
      await this.page.reload();
    }
    throw new Error(`o checkout ficou travado no recálculo, ${MAX_TENTATIVAS} vezes seguidas`);
  }

  async pagarNaEntrega() {
    await this.page.locator('#payment_method_cod').check();
  }

  async aceitarTermos() {
    await this.page.locator('#terms').check();
  }

  async finalizarCompra() {
    await this.page.waitForLoadState('networkidle');
    const [resposta] = await Promise.all([
      this.page.waitForResponse((r) => r.url().includes('wc-ajax=checkout')),
      this.page.locator('#place_order').click(),
    ]);
    // aqui não repito, senão posso criar dois pedidos
    expect(resposta.status(), `a loja respondeu ${resposta.status()} ao finalizar`).toBeLessThan(500);
  }

  async resumoDoPedido() {
    return this.page.locator('.woocommerce-checkout-review-order-table').innerText();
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
