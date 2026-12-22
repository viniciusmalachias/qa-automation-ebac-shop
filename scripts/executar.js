// uso: node scripts/executar.js front|api|tudo [--tags "@x"] [--name "x"] [--debug] [--sem-abrir]
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const alvo = process.argv[2];
const extras = process.argv.slice(3);
const debug = extras.includes('--debug');
const semAbrir = extras.includes('--sem-abrir') || process.env.ABRIR_RELATORIO === 'false' || !!process.env.CI;
const argsCucumber = extras.filter((a) => a !== '--debug' && a !== '--sem-abrir');
const perfis = alvo === 'tudo' ? ['front', 'api'] : [alvo];

if (!['front', 'api', 'tudo'].includes(alvo)) {
  console.error('Use: node scripts/executar.js front | api | tudo');
  process.exit(1);
}

// chamo direto pelo node, assim --name "com espaço" chega inteiro
const CUCUMBER = path.join('node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');
const ALLURE = path.join('node_modules', 'allure', 'cli.js');

function rodar(args, env = {}) {
  return spawnSync(process.execPath, args, { stdio: 'inherit', env: { ...process.env, ...env } });
}

for (const pasta of ['allure-results', 'allure-report', 'reports/videos']) {
  fs.rmSync(pasta, { recursive: true, force: true });
}

// o debug vale só pros testes, senão o inspector trava a geração do pdf
const envDoTeste = debug ? { PWDEBUG: '1', HEADLESS: 'false' } : {};

let codigoFinal = 0;
for (const perfil of perfis) {
  console.log(`\n=== Rodando a suíte: ${perfil} ===\n`);
  const resultado = rodar([CUCUMBER, '--profile', perfil, ...argsCucumber], envDoTeste);
  if (resultado.status !== 0) codigoFinal = resultado.status || 1;
}

// gera o relatório mesmo se algum teste falhar
console.log('\n=== Gerando o relatório do Allure ===\n');
rodar([ALLURE, 'generate', 'allure-results', '--output', 'allure-report']);
rodar(['scripts/gerar-pdf.js']);

if (!semAbrir) {
  const html = path.resolve('allure-report', 'index.html');
  if (fs.existsSync(html)) {
    if (process.platform === 'win32') {
      spawnSync('cmd', ['/c', `start "" "${html}"`], { stdio: 'ignore', windowsVerbatimArguments: true });
    } else {
      spawnSync(process.platform === 'darwin' ? 'open' : 'xdg-open', [html], { stdio: 'ignore' });
    }
  }
}

console.log('\nRelatório em HTML: allure-report/index.html  (ou rode: npm run report:abrir)');
console.log('Resumo em PDF:     reports/relatorio-cenarios.pdf\n');
process.exit(codigoFinal);
