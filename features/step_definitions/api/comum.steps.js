const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('../../../utils/expect');

function montarCorpo(mundo, corpo) {
  return corpo.replace('ID_DA_VARIACAO', String(mundo.dados.variacao?.id));
}

When('faço uma requisição GET para {string}', async function (caminho) {
  await this.api.chamar('GET', caminho);
});

When('faço uma requisição GET para {string} com o header Authorization {string}', async function (caminho, authorization) {
  await this.api.chamar('GET', caminho, { headers: { Authorization: authorization } });
});

When('envio POST para {string} sem nonce e sem token com o corpo:', async function (caminho, corpo) {
  await this.api.chamar('POST', caminho, {
    headers: { 'Content-Type': 'application/json' },
    data: montarCorpo(this, corpo),
  });
});

When('envio POST para {string} com nonce e token e o corpo:', async function (caminho, corpo) {
  await this.api.chamar('POST', caminho, { headers: this.api.headersDoCarrinho(), data: montarCorpo(this, corpo) });
});

When('envio POST para {string} com nonce e token e sem corpo', async function (caminho) {
  await this.api.chamar('POST', caminho, { headers: this.api.headersDoCarrinho() });
});

Then('o status da resposta é {int}', async function (status) {
  expect(this.api.ultima.status).toBe(status);
});

Then('o código de erro da resposta é {string}', async function (codigo) {
  expect(this.api.ultima.corpo.code).toBe(codigo);
});
