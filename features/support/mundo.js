const { setWorldConstructor, World } = require('@cucumber/cucumber');
const { variacaoComEstoque } = require('../../services/estoque');

class MeuMundo extends World {
  constructor(opcoes) {
    super(opcoes);
    this.dados = {};
  }

  async escolherVariacao(contexto, idProduto) {
    const variacao = await variacaoComEstoque(contexto, idProduto);
    this.dados.variacao = variacao;
    await this.attach(`variação usada: ${variacao.tamanho} / ${variacao.cor} (estoque ${variacao.estoque})`, 'text/plain');
    return variacao;
  }
}

setWorldConstructor(MeuMundo);
