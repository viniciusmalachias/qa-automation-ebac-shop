// Roda os 2 cenários de performance do k6 e salva um relatório HTML de cada um.
// Precisa do k6 instalado: https://grafana.com/docs/k6/latest/set-up/install-k6/
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const env = require('../config/env');

const teste = spawnSync('k6', ['version'], { shell: true, encoding: 'utf-8' });
if (teste.status !== 0) {
  console.error('\nNão achei o k6 instalado nesta máquina.');
  console.error('Windows: winget install k6   |   Mac: brew install k6   |   Linux: veja a doc do k6\n');
  process.exit(1);
}

fs.mkdirSync('reports/k6', { recursive: true });
let codigoFinal = 0;

for (const cenario of ['vitrine', 'carrinho']) {
  console.log(`\n=== k6: ${cenario} ===\n`);
  const resultado = spawnSync('k6', ['run', '-e', `BASE_URL=${env.baseUrl}`, `performance/k6/${cenario}.js`], {
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      // o próprio k6 monta um dashboard e exporta como HTML no fim
      K6_WEB_DASHBOARD: 'true',
      K6_WEB_DASHBOARD_PORT: '-1',
      K6_WEB_DASHBOARD_EXPORT: `reports/k6/${cenario}.html`,
    },
  });
  if (resultado.status !== 0) codigoFinal = resultado.status || 1;
}

console.log('\nRelatórios do k6 em reports/k6/ (abra os .html no navegador)\n');
process.exit(codigoFinal);
