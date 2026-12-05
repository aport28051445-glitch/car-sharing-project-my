const { test } = require('node:test');
const request = require('supertest');
const { app, pool } = require('../server');

test('health endpoint answers successfully', async () => {
  const response=await request(app).get('/health').expect(200);
  if(response.body.status!=='ok') throw new Error('Health response must be ok');
});

test('registration validates data on the server', async () => {
  const response=await request(app).post('/api/auth/register').send({name:'A',email:'not-an-email',password:'short'}).expect(400);
  if(response.body.error!=='Проверьте введённые данные' || !response.body.details.length) throw new Error('Validation response must include field errors');
});

test('unknown API route returns a JSON 404', async () => {
  const response=await request(app).get('/api/does-not-exist').expect(404);
  if(response.body.error!=='Маршрут API не найден') throw new Error('Expected a consistent API error');
});
