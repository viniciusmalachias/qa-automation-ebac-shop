// Roda a suíte escolhida e, no fim, gera o relatório do Allure e o PDF dos cenários.
//   node scripts/executar.js front   -> só o front end
//   node scripts/executar.js api     -> só a API
//   node scripts/executar.js tudo    -> front e API juntos
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');

const alvo = process.argv[2];
const perfis = alvo === 'tudo' ? ['front', 'api'] : [alvo];

if (!['front', 'api', 'tudo'].includes(alvo)) {
  console.error('Use: node scripts/executar.js front | api | tudo');
  process.exit(1);
}

function rodar(comando, args) {
  return spawnSync(comando, args, { stdio: 'inherit', shell: true });
}

// começo cada execução do zero para o relatório não misturar rodadas
for (const pasta of ['allure-results', 'allure-report', 'reports/videos']) {
  fs.rmSync(pasta, { recursive: true, force: true });
}

let codigoFinal = 0;
for (const perfil of perfis) {
  console.log(`\n=== Rodando a suíte: ${perfil} ===\n`);
  const resultado = rodar('npx', ['cucumber-js', '--profile', perfil]);
  if (resultado.status !== 0) codigoFinal = resultado.status || 1;
}

// o relatório sai mesmo quando algum teste falha, porque é aí que ele mais ajuda
console.log('\n=== Gerando o relatório do Allure ===\n');
rodar('npx', ['allure', 'generate', 'allure-results', '--output', 'allure-report']);
rodar('node', ['scripts/gerar-pdf.js']);

console.log('\nRelatório em HTML: allure-report/index.html  (ou rode: npm run report:abrir)');
console.log('Resumo em PDF:     reports/relatorio-cenarios.pdf\n');
process.exit(codigoFinal);
