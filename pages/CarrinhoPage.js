const { expect } = require('../utils/expect');
const { emNumero } = require('../utils/dinheiro');
const { erroDeGateway, MAX_TENTATIVAS } = require('../utils/gateway');

class CarrinhoPage {
  constructor(page) {
    this.page = page;
  }

  get itens() {
    return this.page.locator('tr.cart_item');
  }

  get campoQuantidade() {
    return this.page.locator('input.qty');
  }

  get botaoAtualizar() {
    return this.page.locator('[name=update_cart]');
  }

  get aviso() {
    return this.page.locator('.woocommerce-message');
  }

  async abrir() {
    await this.page.goto('/carrinho/');
  }

  // Asserção que espera a tabela aparecer (um count() solto lê antes da hora).
  async confirmarItensNoCarrinho(quantidade) {
    await expect(this.itens).toHaveCount(quantidade);
  }

  async nomeDoItem() {
    return this.itens.first().locator('.product-name').innerText();
  }

  async precoUnitario() {
    return emNumero(await this.itens.first().locator('td.product-price').innerText());
  }

  async subtotal() {
    return emNumero(await this.page.locator('.cart-subtotal td').innerText());
  }

  async total() {
    return emNumero(await this.page.locator('.order-total td').innerText());
  }

  async quantidade() {
    return Number(await this.campoQuantidade.inputValue());
  }

  async alterarQuantidade(novaQuantidade) {
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
      // O script do carrinho desabilita o botão quando termina de carregar. Se eu preencho
      // antes disso, ele desabilita depois e o clique nunca acontece.
      await expect(this.botaoAtualizar).toBeDisabled();
      await this.campoQuantidade.fill(String(novaQuantidade));
      // Espero a resposta do servidor. Senão um aviso de uma atualização anterior,
      // ainda na tela, faria o teste seguir antes da hora.
      const [resposta] = await Promise.all([
        this.page.waitForResponse((r) => r.url().includes('/carrinho/') && r.request().method() === 'POST'),
        this.botaoAtualizar.click(),
      ]);
      if (!erroDeGateway(resposta.status())) {
        expect(resposta.status(), `a loja respondeu ${resposta.status()} ao atualizar`).toBeLessThan(500);
        break;
      }
      if (tentativa === MAX_TENTATIVAS) {
        throw new Error(`a loja respondeu ${resposta.status()} ao atualizar, ${MAX_TENTATIVAS} vezes seguidas`);
      }
      await this.page.reload();
    }
    await expect(this.aviso).toContainText('Carrinho atualizado');
    // A loja engasga se receber outra ação de carrinho colada nessa (já vi 502),
    // então espero a página assentar antes de seguir.
    await this.page.waitForLoadState('networkidle');
  }

  async confirmarCarrinhoVazio() {
    await expect(this.page.locator('.cart-empty')).toContainText('Seu carrinho está vazio');
  }

  async irParaOCheckout() {
    await this.page.getByRole('link', { name: 'Concluir Compra' }).click();
    await expect(this.page).toHaveURL(/\/checkout\//);
  }
}

module.exports = { CarrinhoPage };
