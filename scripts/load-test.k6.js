import http from 'k6/http';
import { check, sleep } from 'k6';
export const options = { stages: [{ duration: '30s', target: 10 }, { duration: '1m', target: 30 }, { duration: '30s', target: 0 }], thresholds: { http_req_failed: ['rate<0.02'], http_req_duration: ['p(95)<800'] } };
export default function () {
  const base = __ENV.BASE_URL || 'http://localhost:3000';
  const res = http.get(`${base}/api/cars?page=1&limit=10&sort=price_asc`);
  check(res, { 'каталог доступен': r => r.status === 200, 'ответ JSON': r => r.headers['Content-Type'].includes('application/json') });
  sleep(1);
}
