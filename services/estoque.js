const { erroDeGateway, MAX_TENTATIVAS } = require('../utils/gateway');

async function consultar(contexto, params) {
  let resposta;
  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    resposta = await contexto.get('/wp-json/wc/store/v1/products', { params });
    if (!erroDeGateway(resposta.status())) break;
  }
  if (!resposta.ok()) throw new Error(`a loja respondeu ${resposta.status()} ao consultar o estoque`);
  return resposta.json();
}

async function idDoProduto(contexto, nome) {
  const lista = await consultar(contexto, { search: nome });
  const produto = lista.find((p) => p.name === nome);
  if (!produto) throw new Error(`não achei o produto ${nome} na loja`);
  return produto.id;
}

// a loja é compartilhada e o estoque acaba, então pego a variação com mais unidades
async function variacaoComEstoque(contexto, idProduto) {
  const lista = await consultar(contexto, { type: 'variation', parent: idProduto, per_page: 100 });
  const [melhor] = lista
    .filter((v) => v.is_in_stock)
    .sort((a, b) => b.add_to_cart.maximum - a.add_to_cart.maximum);
  if (!melhor) throw new Error(`o produto ${idProduto} está sem estoque`);

  // vem assim: "Size: M, Color: Red"
  const [, tamanho, cor] = /Size: (\w+), Color: (\w+)/.exec(melhor.variation);
  return { id: melhor.id, tamanho, cor, estoque: melhor.add_to_cart.maximum };
}

module.exports = { idDoProduto, variacaoComEstoque };
