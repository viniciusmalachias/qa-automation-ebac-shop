const { expect } = require('../utils/expect');
const { erroDeGateway, MAX_TENTATIVAS } = require('../utils/gateway');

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
    await this.page.waitForLoadState('networkidle');
  }

  async escolherTamanho(tamanho) {
    await this.escolherOpcao(tamanho);
  }

  async escolherCor(cor) {
    await this.escolherOpcao(cor);
  }

  // Se eu clico antes do script da página carregar, o clique se perde e o botão de
  // adicionar continua bloqueado. Por isso confiro se a opção ficou marcada e, se não
  // ficou, tento de novo. Só clico quando ainda não está marcada, porque clicar numa
  // opção que já está marcada desmarca.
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
      // o botão só perde a classe "disabled" depois que a variação é escolhida
      await expect(this.botaoAdicionar).not.toHaveClass(/disabled/);
      const [resposta] = await Promise.all([
        // o POST que interessa é o da página do produto (a página dispara outros ao carregar)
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
      // a página virou uma tela de erro: recarrego e escolho tamanho e cor de novo
      await this.page.reload();
      for (const opcao of this.opcoesEscolhidas) await this.escolherOpcao(opcao);
    }
  }

  async confirmarQueFoiAdicionado(nomeDoProduto) {
    await expect(this.mensagem).toContainText(`${nomeDoProduto}” foi adicionado`);
    // deixo o carrinho gravar no servidor antes de mudar de página
    await this.page.waitForLoadState('networkidle');
  }

  async irParaOCarrinho() {
    await this.mensagem.getByRole('link', { name: 'Ver carrinho' }).click();
    await expect(this.page).toHaveURL(/\/carrinho\//);
  }

  async confirmarBotaoBloqueado() {
    await expect(this.botaoAdicionar).toHaveClass(/disabled/);
  }
}

module.exports = { ProdutoPage };
