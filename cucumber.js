// Configuração do Cucumber. Cada "profile" é uma suíte que eu chamo pelo nome:
//   npx cucumber-js --profile front
//   npx cucumber-js --profile api
const base = {
  require: ['features/support/**/*.js', 'features/step_definitions/**/*.js'],
  format: ['summary', 'allure-cucumberjs/reporter:reports/allure-saida.txt'],
  formatOptions: {
    resultsDir: 'allure-results',
    // transforma as tags do .feature em etiquetas do Allure (agrupam o relatório)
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
  api: { ...base, paths: ['features/api/**/*.feature'] },
};
