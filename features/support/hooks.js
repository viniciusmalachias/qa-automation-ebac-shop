const fs = require('node:fs');
const path = require('node:path');
const { Before, After, AfterAll, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, request } = require('@playwright/test');
const env = require('../../config/env');
const { HomePage } = require('../../pages/HomePage');
const { ProdutoPage } = require('../../pages/ProdutoPage');
const { CarrinhoPage } = require('../../pages/CarrinhoPage');
const { CheckoutPage } = require('../../pages/CheckoutPage');
const { PedidoPage } = require('../../pages/PedidoPage');
const { LoginPage } = require('../../pages/LoginPage');
const { LojaApi } = require('../../services/lojaApi');

// no modo debug (Inspector aberto) o teste fica parado esperando eu clicar, então sem limite de tempo
setDefaultTimeout(process.env.PWDEBUG ? -1 : 90 * 1000);

const pastaVideos = path.join('reports', 'videos');
let navegador;

// Abro o navegador só quando um cenário de front precisa. Assim a suíte de API não abre nada.
async function pegarNavegador() {
  // se o navegador caiu no meio da suíte, abro outro em vez de derrubar os cenários seguintes
  if (!navegador || !navegador.isConnected()) {
    navegador = await chromium.launch({ headless: env.headless });
  }
  return navegador;
}

// Cenários marcados com @requer-credenciais só rodam se houver usuário no .env.
Before({ tags: '@requer-credenciais' }, function () {
  if (!env.temUsuario()) return 'skipped';
});

Before({ tags: '@front' }, async function () {
  const browser = await pegarNavegador();
  this.contexto = await browser.newContext({
    baseURL: env.baseUrl,
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: pastaVideos },
  });
  this.page = await this.contexto.newPage();
  this.home = new HomePage(this.page);
  this.produto = new ProdutoPage(this.page);
  this.carrinho = new CarrinhoPage(this.page);
  this.checkout = new CheckoutPage(this.page);
  this.pedido = new PedidoPage(this.page);
  this.login = new LoginPage(this.page);
});

Before({ tags: '@api' }, async function () {
  this.contextoApi = await request.newContext({ baseURL: env.baseUrl });
  // tudo que a API fizer vai para o relatório como anexo de texto
  this.api = new LojaApi(this.contextoApi, (texto) => this.attach(texto, 'text/plain'));
});

After(async function ({ result, pickle }) {
  if (this.page) {
    // print no fim de todo cenário (passou ou falhou), é a evidência
    const print = await this.page.screenshot({ fullPage: true }).catch(() => null);
    if (print) await this.attach(print, 'image/png');
    const video = this.page.video();
    await this.contexto.close();
    // O vídeo só termina de gravar depois de fechar o contexto.
    // Para o relatório não ficar gigante, anexo o vídeo só quando o cenário falhou
    // ou quando é o fluxo crítico (a compra completa).
    const queroVideo = result.status !== Status.PASSED || pickle.tags.some((t) => t.name === '@critico');
    if (video && queroVideo) {
      const arquivo = await video.path().catch(() => null);
      if (arquivo && fs.existsSync(arquivo)) {
        await this.attach(fs.readFileSync(arquivo), 'video/webm');
      }
    }
  }
  if (this.contextoApi) await this.contextoApi.dispose();
});

AfterAll(async function () {
  if (navegador) await navegador.close();
});
