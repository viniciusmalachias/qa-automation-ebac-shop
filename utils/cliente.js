function criarCliente(sobrescrever = {}) {
  // dados fictícios. o e-mail muda pra não misturar pedidos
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
