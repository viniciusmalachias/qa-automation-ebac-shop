// Roda a suíte escolhida e, no fim, gera o relatório do Allure e o PDF dos cenários.
//   node scripts/executar.js front   -> só o front end
//   node scripts/executar.js api     -> só a API
//   node scripts/executar.js tudo    -> front e API juntos
// Argumentos extras vão direto para o cucumber-js, por exemplo:
//   node scripts/executar.js front --tags @login
// Opções minhas (não vão para o cucumber):
//   --debug         abre o navegador com o Inspector do Playwright (botão Play e passo a passo)
//   --sem-abrir     não abre o relatório HTML no fim (também vale ABRIR_RELATORIO=false)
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

// Chamo os programas direto pelo Node, sem passar pelo shell. Assim um filtro com espaço,
// como --name "campo obrigatório", chega inteiro no Cucumber.
const CUCUMBER = path.join('node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');
const ALLURE = path.join('node_modules', 'allure', 'cli.js');

function rodar(args, env = {}) {
  return spawnSync(process.execPath, args, { stdio: 'inherit', env: { ...process.env, ...env } });
}

// começo cada execução do zero para o relatório não misturar rodadas
for (const pasta of ['allure-results', 'allure-report', 'reports/videos']) {
  fs.rmSync(pasta, { recursive: true, force: true });
}

// o Inspector só aparece com navegador visível, e só vale para os testes (não para o gerador do PDF)
const envDoTeste = debug ? { PWDEBUG: '1', HEADLESS: 'false' } : {};

let codigoFinal = 0;
for (const perfil of perfis) {
  console.log(`\n=== Rodando a suíte: ${perfil} ===\n`);
  const resultado = rodar([CUCUMBER, '--profile', perfil, ...argsCucumber], envDoTeste);
  if (resultado.status !== 0) codigoFinal = resultado.status || 1;
}

// o relatório sai mesmo quando algum teste falha, porque é aí que ele mais ajuda
console.log('\n=== Gerando o relatório do Allure ===\n');
rodar([ALLURE, 'generate', 'allure-results', '--output', 'allure-report']);
rodar(['scripts/gerar-pdf.js']);

// abre o HTML no navegador padrão (é um arquivo único, funciona direto do disco)
if (!semAbrir) {
  const html = path.resolve('allure-report', 'index.html');
  if (fs.existsSync(html)) {
    if (process.platform === 'win32') {
      // as aspas vazias são o título da janela que o "start" espera antes do caminho
      spawnSync('cmd', ['/c', `start "" "${html}"`], { stdio: 'ignore', windowsVerbatimArguments: true });
    } else {
      spawnSync(process.platform === 'darwin' ? 'open' : 'xdg-open', [html], { stdio: 'ignore' });
    }
  }
}

console.log('\nRelatório em HTML: allure-report/index.html  (ou rode: npm run report:abrir)');
console.log('Resumo em PDF:     reports/relatorio-cenarios.pdf\n');
process.exit(codigoFinal);
