import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
let child, base, dataDir, token, adminToken, carId, bookingId;
async function call(path,method='GET',body,auth){const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(auth?{Authorization:`Bearer ${auth}`}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json()}}
before(async()=>{dataDir=tmpdir();const port=31000+Math.floor(Math.random()*20000);base=`http://127.0.0.1:${port}`;child=spawn(process.execPath,['server.js'],{cwd:new URL('..',import.meta.url),env:{...process.env,NODE_ENV:'test',PORT:String(port),DATA_DIR:dataDir,ADMIN_EMAIL:'admin@test.kz',ADMIN_PASSWORD:'SecureAdminPass1'},stdio:'ignore'});for(let i=0;i<60;i++){try{if((await fetch(base+'/api/health')).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}const a=await call('/api/auth/login','POST',{email:'admin@test.kz',password:'SecureAdminPass1'});assert.equal(a.status,200);adminToken=a.data.token;const u=await call('/api/auth/register','POST',{name:'Тестовый пользователь',email:`user${Date.now()}@test.kz`,password:'SafePassword123'});assert.equal(u.status,201);token=u.data.token;});
after(async()=>{if(child){child.kill();await once(child,'close')}});
test('поиск и фильтр возвращают автомобили и страницу результатов',async()=>{const r=await call('/api/cars?search=Toyota&sort=price-asc');assert.equal(r.status,200);assert.ok(r.data.total>=1);assert.ok(r.data.items.every(x=>x.brand==='Toyota'));carId=r.data.items[0].id});
test('пользователь может создать заявку, а перекрывающаяся бронь отклоняется',async()=>{const day=new Date(Date.now()+5*864e5).toISOString().slice(0,10);const b=await call('/api/bookings','POST',{carId,startDate:day,endDate:day},token);assert.equal(b.status,201);bookingId=b.data.booking.id;const conflict=await call('/api/bookings','POST',{carId,startDate:day,endDate:day},token);assert.equal(conflict.status,409)});
test('управление бронированием и каталогом доступно только администратору',async()=>{assert.equal((await call(`/api/bookings/${bookingId}`,'PATCH',{status:'confirmed'},token)).status,403);assert.equal((await call(`/api/bookings/${bookingId}`,'PATCH',{status:'confirmed'},adminToken)).status,200);const created=await call('/api/admin/cars','POST',{brand:'Test',model:'City',price:5000},adminToken);assert.equal(created.status,201)});
test('вход с неверным паролем и бронь без входа отклоняются',async()=>{assert.equal((await call('/api/auth/login','POST',{email:'admin@test.kz',password:'wrong'})).status,401);const day=new Date(Date.now()+7*864e5).toISOString().slice(0,10);assert.equal((await call('/api/bookings','POST',{carId,startDate:day,endDate:day})).status,401)});

test('занятая машина исключается из поиска, отмена освобождает даты',async()=>{const day=new Date(Date.now()+5*864e5).toISOString().slice(0,10);const path='/api/cars?from='+day+'&to='+day;assert.ok(!(await call(path)).data.items.some(c=>c.id===carId));assert.equal((await call('/api/bookings/'+bookingId,'PATCH',{status:'cancelled'},token)).status,200);assert.ok((await call(path)).data.items.some(c=>c.id===carId))});
