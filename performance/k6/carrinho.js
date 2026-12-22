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
    http_req_failed: ['rate<0.10'],
    http_req_duration: ['p(95)<4000'],
    checks: ['rate>0.90'],
  },
};

// pego a variação com mais estoque antes de começar
export function setup() {
  const [melhor] = http
    .get(`${LOJA}/products?type=variation&parent=4104&per_page=100`)
    .json()
    .filter((v) => v.is_in_stock)
    .sort((a, b) => b.add_to_cart.maximum - a.add_to_cart.maximum);
  const [, tamanho, cor] = /Size: (\w+), Color: (\w+)/.exec(melhor.variation);
  return { tamanho, cor };
}

export default function ({ tamanho, cor }) {
  const novo = http.get(`${LOJA}/cart`, { tags: { name: 'criar carrinho' } });
  const headers = {
    'Content-Type': 'application/json',
    Nonce: novo.headers['Nonce'],
    'Cart-Token': novo.headers['Cart-Token'],
  };
  check(novo, { 'carrinho: status 200': (r) => r.status === 200 });

  const adicionar = http.post(
    `${LOJA}/cart/add-item`,
    JSON.stringify({
      id: 4104,
      quantity: 2,
      variation: [
        { attribute: 'size', value: tamanho },
        { attribute: 'color', value: cor },
      ],
    }),
    { headers, tags: { name: 'adicionar item' } },
  );
  if (!check(adicionar, { 'adicionar: status 201': (r) => r.status === 201 })) return;

  const item = adicionar.json().items[0];
  const atualizar = http.post(`${LOJA}/cart/update-item`, JSON.stringify({ key: item.key, quantity: 3 }), {
    headers,
    tags: { name: 'atualizar item' },
  });
  check(atualizar, {
    'atualizar: status 200': (r) => r.status === 200,
    'atualizar: total bate': (r) => Number(r.json().totals.total_price) === Number(item.prices.price) * 3,
  });

  const remover = http.post(`${LOJA}/cart/remove-item`, JSON.stringify({ key: item.key }), {
    headers,
    tags: { name: 'remover item' },
  });
  check(remover, {
    'remover: status 200': (r) => r.status === 200,
    'remover: carrinho vazio': (r) => r.json().items.length === 0,
  });

  sleep(2);
}
