const { setWorldConstructor, World } = require('@cucumber/cucumber');

// O "mundo" é o objeto que cada cenário recebe como `this` nos steps.
// Aqui guardo as páginas, o cliente de API e os dados que um step passa para o próximo.
class MeuMundo extends World {
  constructor(opcoes) {
    super(opcoes);
    this.dados = {};
  }
}

setWorldConstructor(MeuMundo);
