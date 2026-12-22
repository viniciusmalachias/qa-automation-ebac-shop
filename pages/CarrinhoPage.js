const { expect } = require('../utils/expect');
const { emNumero } = require('../utils/dinheiro');
const { erroDeGateway, recarregarSeCaiu, MAX_TENTATIVAS } = require('../utils/gateway');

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
    await recarregarSeCaiu(this.page);
  }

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

  async jaEstaCom(quantidade) {
    if (quantidade === 0) return (await this.itens.count()) === 0;
    return (await this.quantidade()) === quantidade;
  }

  async alterarQuantidade(novaQuantidade) {
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
      // o botão nasce habilitado e o js desabilita quando carrega. só preencho depois disso
      await expect(this.botaoAtualizar).toBeDisabled();
      await this.campoQuantidade.fill(String(novaQuantidade));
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
      // às vezes a loja salva e responde erro mesmo assim. se já salvou, não mando de novo
      await this.abrir();
      await expect(this.itens.first().or(this.page.locator('.cart-empty'))).toBeVisible();
      if (await this.jaEstaCom(novaQuantidade)) {
        await this.page.waitForLoadState('networkidle');
        return;
      }
    }
    await expect(this.aviso).toContainText('Carrinho atualizado');
    await this.page.waitForLoadState('networkidle');
  }

  async confirmarCarrinhoVazio() {
    await expect(this.page.locator('.cart-empty')).toContainText('Seu carrinho está vazio');
  }

  async irParaOCheckout() {
    await this.page.getByRole('link', { name: 'Concluir Compra' }).click();
    await expect(this.page).toHaveURL(/\/checkout\//);
    await recarregarSeCaiu(this.page);
  }
}

module.exports = { CarrinhoPage };
