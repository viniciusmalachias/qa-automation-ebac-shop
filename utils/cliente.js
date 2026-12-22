// Dados 100% fictícios, só para preencher o checkout.
// O e-mail muda a cada execução para não misturar um pedido com outro.
function criarCliente(sobrescrever = {}) {
  return {
    nome: 'Teste',
    sobrenome: 'Automacao',
    endereco: 'Praca da Se, 100',
    cidade: 'Sao Paulo',
    estado: 'São Paulo',
    cep: '01001-000',
    telefone: '11999999999',
    email: `qa.teste.${Date.now()}@example.com`,
    ...sobrescrever,
  };
}

module.exports = { criarCliente };
