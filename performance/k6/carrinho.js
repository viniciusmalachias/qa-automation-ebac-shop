// Cenário 2: carrinho pela API.
// Cada usuário virtual cria um carrinho, adiciona a jaqueta, muda a quantidade e remove.
// É o caminho que mexe com escrita no servidor, por isso a carga é ainda menor.
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'https://lojaebac.ebaconline.art.br';
const LOJA = `${BASE_URL}/wp-json/wc/store/v1`;

export const options = {
  stages: [
    { duration: '10s', target: 2 },
    { duration: '30s', target: 2 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.10'], // aceito um pouco mais de erro: a loja devolve 502 de vez em quando
    http_req_duration: ['p(95)<4000'],
    checks: ['rate>0.90'],
  },
};

export default function () {
  // 1. carrinho novo: dele saem o Nonce e o Cart-Token
  const novo = http.get(`${LOJA}/cart`, { tags: { name: 'criar carrinho' } });
  const headers = {
    'Content-Type': 'application/json',
    Nonce: novo.headers['Nonce'],
    'Cart-Token': novo.headers['Cart-Token'],
  };
  check(novo, { 'carrinho: status 200': (r) => r.status === 200 });

  // 2. adiciona 2 jaquetas M vermelha
  const adicionar = http.post(
    `${LOJA}/cart/add-item`,
    JSON.stringify({
      id: 4104,
      quantity: 2,
      variation: [
        { attribute: 'size', value: 'M' },
        { attribute: 'color', value: 'Red' },
      ],
    }),
    { headers, tags: { name: 'adicionar item' } },
  );
  const adicionou = check(adicionar, {
    'adicionar: status 201': (r) => r.status === 201,
  });
  if (!adicionou) return;

  // 3. muda para 3 unidades e confere o total (84,00 x 3 = 25200 centavos)
  const chave = adicionar.json().items[0].key;
  const atualizar = http.post(`${LOJA}/cart/update-item`, JSON.stringify({ key: chave, quantity: 3 }), {
    headers,
    tags: { name: 'atualizar item' },
  });
  check(atualizar, {
    'atualizar: status 200': (r) => r.status === 200,
    'atualizar: total bate': (r) => r.json().totals.total_price === '25200',
  });

  // 4. remove e deixa o carrinho vazio
  const remover = http.post(`${LOJA}/cart/remove-item`, JSON.stringify({ key: chave }), {
    headers,
    tags: { name: 'remover item' },
  });
  check(remover, {
    'remover: status 200': (r) => r.status === 200,
    'remover: carrinho vazio': (r) => r.json().items.length === 0,
  });

  sleep(2);
}
