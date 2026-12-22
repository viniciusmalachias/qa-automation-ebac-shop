const { expect } = require('../utils/expect');
const { erroDeGateway, recarregarSeCaiu, MAX_TENTATIVAS } = require('../utils/gateway');

class ProdutoPage {
  constructor(page) {
    this.page = page;
    this.opcoesEscolhidas = [];
  }

  get botaoAdicionar() {
    return this.page.locator('.single_add_to_cart_button');
  }

  get mensagem() {
    return this.page.locator('.woocommerce-message');
  }

  async abrir(slug) {
    await this.page.goto(`/product/${slug}/`);
    await recarregarSeCaiu(this.page);
    await this.page.waitForLoadState('networkidle');
  }

  async escolherTamanho(tamanho) {
    await this.escolherOpcao(tamanho);
  }

  async escolherCor(cor) {
    await this.escolherOpcao(cor);
  }

  // se clicar antes do js carregar o clique se perde, então confiro se marcou.
  // clicar de novo numa opção marcada desmarca, por isso o if
  async escolherOpcao(valor) {
    if (!this.opcoesEscolhidas.includes(valor)) this.opcoesEscolhidas.push(valor);
    const opcao = this.page.locator(`.variable-item[data-value="${valor}"]`);
    await expect(async () => {
      if ((await opcao.getAttribute('aria-checked')) !== 'true') {
        await opcao.click();
      }
      await expect(opcao).toHaveAttribute('aria-checked', 'true', { timeout: 2000 });
    }).toPass({ timeout: 20000 });
  }

  async precoExibido() {
    return this.page.locator('.summary .price').first().innerText();
  }

  async adicionarAoCarrinho() {
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
      await expect(this.botaoAdicionar).not.toHaveClass(/disabled/);
      const [resposta] = await Promise.all([
        this.page.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/product/')),
        this.botaoAdicionar.click(),
      ]);
      if (!erroDeGateway(resposta.status())) {
        expect(resposta.status(), `a loja respondeu ${resposta.status()} ao adicionar`).toBeLessThan(500);
        return;
      }
      if (tentativa === MAX_TENTATIVAS) {
        throw new Error(`a loja respondeu ${resposta.status()} ao adicionar, ${MAX_TENTATIVAS} vezes seguidas`);
      }
      // goto e não reload, senão reenvia o formulário
      await this.page.goto(this.page.url());
      await recarregarSeCaiu(this.page);
      for (const opcao of this.opcoesEscolhidas) await this.escolherOpcao(opcao);
    }
  }

  async confirmarQueFoiAdicionado(nomeDoProduto) {
    await expect(this.mensagem).toContainText(`${nomeDoProduto}” foi adicionado`);
    await this.page.waitForLoadState('networkidle');
  }

  async irParaOCarrinho() {
    await this.mensagem.getByRole('link', { name: 'Ver carrinho' }).click();
    await expect(this.page).toHaveURL(/\/carrinho\//);
    await recarregarSeCaiu(this.page);
  }

  async confirmarBotaoBloqueado() {
    await expect(this.botaoAdicionar).toHaveClass(/disabled/);
  }
}

module.exports = { ProdutoPage };
