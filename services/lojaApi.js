// Cliente simples para falar com as APIs da loja.
// Ele só faz a chamada e guarda a última resposta. Quem confere o resultado são os steps.
const { erroDeGateway, MAX_TENTATIVAS } = require('../utils/gateway');

class LojaApi {
  constructor(contexto, registrar) {
    this.contexto = contexto;
    this.registrar = registrar;
    this.ultima = null;
    this.nonce = null;
    this.cartToken = null;
  }

  async chamar(metodo, caminho, { headers = {}, data, params } = {}) {
    // Texto vai como bytes crus. Se eu passasse a string direto, o Playwright "consertava"
    // um JSON quebrado embrulhando ele em aspas, e eu não conseguiria testar o JSON inválido.
    const corpo_ = typeof data === 'string' ? Buffer.from(data) : data;
    let resposta;
    // Só repito chamadas de leitura (GET): repetir um POST poderia duplicar item ou pedido.
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
      resposta = await this.contexto.fetch(caminho, { method: metodo, headers, data: corpo_, params });
      if (metodo !== 'GET' || !erroDeGateway(resposta.status())) break;
    }
    const texto = await resposta.text();
    let corpo = null;
    try {
      corpo = JSON.parse(texto);
    } catch {
      corpo = null; // nem toda resposta é JSON (o login, por exemplo, devolve HTML)
    }
    this.ultima = { status: resposta.status(), corpo, texto, headers: resposta.headers() };
    this.registrar(
      `${metodo} ${caminho}\nstatus: ${resposta.status()}\n\n${texto.slice(0, 1500)}`,
    );
    return this.ultima;
  }

  // ---------- Store API (produtos e carrinho) ----------

  listarProdutos(params) {
    return this.chamar('GET', '/wp-json/wc/store/v1/products', { params });
  }

  detalharProduto(id) {
    return this.chamar('GET', `/wp-json/wc/store/v1/products/${id}`);
  }

  // O carrinho novo devolve nos headers o Nonce e o Cart-Token, que os próximos POSTs usam.
  async criarCarrinho() {
    const r = await this.chamar('GET', '/wp-json/wc/store/v1/cart');
    this.nonce = r.headers['nonce'];
    this.cartToken = r.headers['cart-token'];
    return r;
  }

  headersDoCarrinho() {
    return { 'Content-Type': 'application/json', Nonce: this.nonce, 'Cart-Token': this.cartToken };
  }

  adicionarItem(corpo) {
    return this.chamar('POST', '/wp-json/wc/store/v1/cart/add-item', {
      headers: this.headersDoCarrinho(),
      data: corpo,
    });
  }

  atualizarItem(corpo) {
    return this.chamar('POST', '/wp-json/wc/store/v1/cart/update-item', {
      headers: this.headersDoCarrinho(),
      data: corpo,
    });
  }

  removerItem(corpo) {
    return this.chamar('POST', '/wp-json/wc/store/v1/cart/remove-item', {
      headers: this.headersDoCarrinho(),
      data: corpo,
    });
  }

  // ---------- Login (formulário do WooCommerce) ----------

  // O login da loja não é uma API JSON: é um formulário que precisa de um nonce que vem na página.
  async entrar(usuario, senha) {
    const pagina = await this.chamar('GET', '/minha-conta/');
    const nonce = /name="woocommerce-login-nonce" value="([^"]+)"/.exec(pagina.texto)?.[1];
    return this.chamar('POST', '/minha-conta/', {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      data: new URLSearchParams({
        username: usuario,
        password: senha,
        login: 'Login',
        'woocommerce-login-nonce': nonce || '',
        _wp_http_referer: '/minha-conta/',
      }).toString(),
    });
  }

  async cookiesDaSessao() {
    const estado = await this.contexto.storageState();
    return estado.cookies.map((c) => c.name);
  }
}

module.exports = { LojaApi };
