const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const pastaResultados = 'allure-results';

function lerResultados() {
  if (!fs.existsSync(pastaResultados)) return [];
  return fs
    .readdirSync(pastaResultados)
    .filter((nome) => nome.endsWith('-result.json'))
    .map((nome) => JSON.parse(fs.readFileSync(path.join(pastaResultados, nome), 'utf-8')));
}

function rotulo(teste, nome) {
  return (teste.labels || []).find((l) => l.name === nome)?.value || '';
}

function escapar(texto) {
  return String(texto ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

const NOMES = { passed: 'Passou', failed: 'Falhou', broken: 'Quebrou', skipped: 'Ignorado' };
const CORES = { passed: '#1e7e34', failed: '#c82333', broken: '#d39e00', skipped: '#6c757d' };

(async () => {
  // quando um cenário repete, fica só a última tentativa
  const ultimas = new Map();
  for (const t of lerResultados().sort((a, b) => a.start - b.start)) {
    const chave = t.historyId || t.uuid;
    ultimas.set(chave, { ...t, tentativas: (ultimas.get(chave)?.tentativas || 0) + 1 });
  }
  const testes = [...ultimas.values()].sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
  const contagem = {};
  for (const t of testes) contagem[t.status] = (contagem[t.status] || 0) + 1;

  const linhas = testes
    .map(
      (t) => `<tr>
        <td>${escapar(rotulo(t, 'epic'))}</td>
        <td>${escapar(rotulo(t, 'feature'))}</td>
        <td>${escapar(t.name)}</td>
        <td style="color:${CORES[t.status] || '#000'};font-weight:bold">${NOMES[t.status] || t.status}${t.tentativas > 1 ? ` (${t.tentativas}ª tentativa)` : ''}</td>
        <td>${((t.stop - t.start) / 1000).toFixed(1)} s</td>
      </tr>`,
    )
    .join('');

  const resumo = Object.entries(contagem)
    .map(([status, n]) => `${NOMES[status] || status}: ${n}`)
    .join(' &nbsp;|&nbsp; ');

  const html = `<html><head><meta charset="utf-8"><style>
    body{font-family:Arial,sans-serif;font-size:11px;margin:0}
    h1{font-size:18px;margin-bottom:4px}
    table{border-collapse:collapse;width:100%;margin-top:12px}
    th,td{border:1px solid #ccc;padding:5px 6px;text-align:left;vertical-align:top}
    th{background:#f0f0f0}
  </style></head><body>
    <h1>EBAC Shop: cenários executados</h1>
    <div>Gerado em ${new Date().toLocaleString('pt-BR')} &nbsp;|&nbsp; Total: ${testes.length} &nbsp;|&nbsp; ${resumo}</div>
    <table><tr><th>Suíte</th><th>Funcionalidade</th><th>Cenário</th><th>Resultado</th><th>Tempo</th></tr>${linhas}</table>
  </body></html>`;

  fs.mkdirSync('reports', { recursive: true });
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  await pagina.setContent(html);
  await pagina.pdf({ path: 'reports/relatorio-cenarios.pdf', format: 'A4', landscape: true, margin: { top: '15mm', bottom: '15mm', left: '10mm', right: '10mm' } });
  await navegador.close();
  console.log(`PDF gerado, ${testes.length} no total.`);
})();
