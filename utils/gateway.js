// 502/503/504 vêm do nginx da loja, não da regra de negócio
const MAX_TENTATIVAS = 3;

function erroDeGateway(status) {
  return [502, 503, 504].includes(status);
}

async function recarregarSeCaiu(page) {
  await page.waitForLoadState('domcontentloaded');
  for (let tentativa = 1; tentativa < MAX_TENTATIVAS; tentativa++) {
    if (!/^50[234] /.test(await page.title())) return;
    await page.reload();
  }
}

module.exports = { MAX_TENTATIVAS, erroDeGateway, recarregarSeCaiu };
