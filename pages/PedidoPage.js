const { expect } = require('../utils/expect');
const { emNumero } = require('../utils/dinheiro');

class PedidoPage {
  constructor(page) {
    this.page = page;
  }

  async confirmarPedidoRecebido() {
    await expect(this.page).toHaveURL(/order-received/);
    await expect(this.page.locator('.woocommerce-thankyou-order-received')).toContainText('Seu pedido foi recebido');
  }

  async numeroDoPedido() {
    return this.page.locator('.woocommerce-order-overview__order strong').innerText();
  }

  async total() {
    return emNumero(await this.page.locator('.woocommerce-order-overview__total strong').innerText());
  }

  async formaDePagamento() {
    return this.page.locator('.woocommerce-order-overview__payment-method strong').innerText();
  }
}

module.exports = { PedidoPage };
