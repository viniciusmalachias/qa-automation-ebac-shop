const { expect } = require('@playwright/test');

// expect.configure devolve um expect novo (não muda o global),
// por isso todo mundo importa esta versão, que espera até 10 segundos.
module.exports = { expect: expect.configure({ timeout: 10 * 1000 }) };
