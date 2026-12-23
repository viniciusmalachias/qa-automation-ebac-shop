const allure = 'allure-cucumberjs/reporter:reports/allure-saida.txt';

const base = {
  require: ['features/support/**/*.js', 'features/step_definitions/**/*.js'],
  format: ['summary', allure],
  // a loja dá 502 do nada, então cenário que falha roda mais uma vez
  retry: 1,
  formatOptions: {
    resultsDir: 'allure-results',
    labels: [
      { name: 'epic', pattern: [/@epic:.*/] },
      { name: 'feature', pattern: [/@feature:.*/] },
      { name: 'severity', pattern: [/@severity:.*/] },
    ],
  },
};

module.exports = {
  default: { ...base, paths: ['features/**/*.feature'] },
  front: { ...base, paths: ['features/front/**/*.feature'] },
  // api não tem tela, então mostro cada chamada no terminal
  api: { ...base, format: ['pretty', allure], paths: ['features/api/**/*.feature'] },
};
