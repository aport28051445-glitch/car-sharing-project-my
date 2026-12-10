import http from 'k6/http';
import { check, sleep } from 'k6';
export const options={vus:15,duration:'30s',thresholds:{http_req_failed:['rate<0.01'],http_req_duration:['p(95)<500']}};
export default function(){const r=http.get(`${__ENV.BASE_URL||'http://localhost:3000'}/api/cars`);check(r,{'каталог отвечает':x=>x.status===200,'получен список машин':x=>JSON.parse(x.body).items.length>0});sleep(.4)}
