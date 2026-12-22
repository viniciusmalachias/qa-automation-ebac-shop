// 502, 503 e 504 são erros do servidor que fica na frente da loja (nginx), não da regra de negócio.
// Na loja de treino eles aparecem de vez em quando, então vale tentar de novo.
// Qualquer outro erro continua quebrando o teste normalmente.
const MAX_TENTATIVAS = 3;

function erroDeGateway(status) {
  return [502, 503, 504].includes(status);
}

module.exports = { MAX_TENTATIVAS, erroDeGateway };
