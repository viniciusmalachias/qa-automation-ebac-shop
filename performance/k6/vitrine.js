import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'https://lojaebac.ebaconline.art.br';

// carga baixa de propósito, a loja é pública e cai fácil
export const options = {
  stages: [
    { duration: '10s', target: 3 },
    { duration: '30s', target: 3 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<3000'],
    checks: ['rate>0.95'],
  },
};

export default function () {
  const lista = http.get(`${BASE_URL}/wp-json/wc/store/v1/products?per_page=8`, {
    tags: { name: 'listar produtos' },
  });
  check(lista, {
    'lista: status 200': (r) => r.status === 200,
    'lista: veio produto': (r) => r.json().length > 0,
  });

  const detalhe = http.get(`${BASE_URL}/wp-json/wc/store/v1/products/4104`, {
    tags: { name: 'detalhar produto' },
  });
  check(detalhe, {
    'detalhe: status 200': (r) => r.status === 200,
    'detalhe: nome certo': (r) => r.json().name === 'Ingrid Running Jacket',
  });

  sleep(1);
}
