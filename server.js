const express = require('express');
const path = require('node:path');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');

const app = express();
let pool;
const PORT = Number(process.env.PORT || 3000);
const SECRET = process.env.JWT_SECRET || 'development-only-change-this-secret';
if (process.env.NODE_ENV === 'production' && SECRET === 'development-only-change-this-secret') throw new Error('Set JWT_SECRET before starting in production');
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  fontSrc: ["'self'", 'https://fonts.gstatic.com'], imgSrc: ["'self'", 'data:', 'blob:'], connectSrc: ["'self'"],
  objectSrc: ["'none'"], baseUri: ["'self'"], formAction: ["'self'"]
} } }));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));
app.use((req, res, next) => { req.started = Date.now(); res.on('finish', () => console.log(JSON.stringify({ level: 'info', method: req.method, path: req.path, status: res.statusCode, duration_ms: Date.now() - req.started }))); next(); });

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const sign = user => jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: '12h' });
async function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  try { const payload = jwt.verify(token, SECRET); const { rows } = await pool.query('SELECT id,name,email,role FROM users WHERE id=$1', [payload.sub]); if (!rows[0]) return res.status(401).json({ error: 'Сессия завершена' }); req.user = rows[0]; next(); }
  catch { res.status(401).json({ error: 'Войдите в аккаунт' }); }
}
const admin = (req, res, next) => req.user?.role === 'admin' ? next() : res.status(403).json({ error: 'Доступ только для администратора' });
const carInput = z.object({ name:z.string().trim().min(2).max(120), category:z.string().trim().min(2).max(40), year:z.number().int().min(1950).max(2035), mileage:z.number().int().min(0).max(2000000), price:z.number().positive().max(1000000000), rent_price:z.number().positive().max(10000000), fuel:z.string().trim().max(30) });

app.get('/health', (req,res)=>res.json({ status:'ok', time:new Date().toISOString() }));
app.get('/metrics', asyncRoute(async(req,res)=>{ const {rows}=await pool.query('SELECT (SELECT count(*) FROM users)::int users, (SELECT count(*) FROM cars)::int cars, (SELECT count(*) FROM orders)::int orders'); res.type('text/plain').send(`# HELP tyaga_records Stored application records\n# TYPE tyaga_records gauge\ntyaga_users ${rows[0].users}\ntyaga_cars ${rows[0].cars}\ntyaga_orders ${rows[0].orders}\n`); }));
app.post('/api/auth/register', asyncRoute(async(req,res)=>{
  const data=z.object({name:z.string().trim().min(2).max(80),email:z.string().trim().email().max(254),password:z.string().min(8).max(72)}).parse(req.body);
  const password_hash=await bcrypt.hash(data.password,12);
  try { const {rows}=await pool.query('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email,role',[data.name,data.email.toLowerCase(),password_hash]); res.status(201).json({user:rows[0],token:sign(rows[0])}); }
  catch(e){if(e.code==='23505')return res.status(409).json({error:'Эта почта уже зарегистрирована'});throw e;}
}));
app.post('/api/auth/login', asyncRoute(async(req,res)=>{
  const data=z.object({email:z.string().email(),password:z.string().min(1).max(72)}).parse(req.body);
  const {rows}=await pool.query('SELECT id,name,email,role,password_hash FROM users WHERE email=$1',[data.email.toLowerCase()]);
  if(!rows[0] || !await bcrypt.compare(data.password,rows[0].password_hash))return res.status(401).json({error:'Неверная почта или пароль'});
  const {password_hash,...user}=rows[0];res.json({user,token:sign(user)});
}));
app.get('/api/me',auth,(req,res)=>res.json({user:req.user}));
app.get('/api/cars',asyncRoute(async(req,res)=>{
  const page=Math.max(1,Number(req.query.page)||1), limit=Math.min(50,Math.max(1,Number(req.query.limit)||10)), offset=(page-1)*limit;
  const q=String(req.query.q||'').slice(0,100), category=String(req.query.category||'').slice(0,40), fuel=String(req.query.fuel||'').slice(0,30);
  const sortMap={price_asc:'price ASC',price_desc:'price DESC',year:'year DESC',mileage:'mileage ASC',newest:'created_at DESC'};
  const sort=sortMap[req.query.sort]||sortMap.newest;
  const values=[`%${q}%`,category||null,fuel||null];
  const where='WHERE name ILIKE $1 AND ($2::text IS NULL OR category=$2) AND ($3::text IS NULL OR fuel=$3)';
  const count=await pool.query(`SELECT count(*)::int total FROM cars ${where}`,values);
  const rows=await pool.query(`SELECT id,name,category,year,mileage,price,rent_price,fuel FROM cars ${where} ORDER BY ${sort} LIMIT $4 OFFSET $5`,[...values,limit,offset]);
  res.json({items:rows.rows,page,limit,total:count.rows[0].total,pages:Math.ceil(count.rows[0].total/limit)});
}));
app.post('/api/cars',auth,admin,asyncRoute(async(req,res)=>{const c=carInput.parse(req.body);const {rows}=await pool.query('INSERT INTO cars(name,category,year,mileage,price,rent_price,fuel) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',[c.name,c.category,c.year,c.mileage,c.price,c.rent_price,c.fuel]);res.status(201).json(rows[0]);}));
app.patch('/api/cars/:id',auth,admin,asyncRoute(async(req,res)=>{const c=carInput.partial().parse(req.body);const keys=Object.keys(c);if(!keys.length)return res.status(400).json({error:'Нет полей для изменения'});const sets=keys.map((k,i)=>`${k}=$${i+1}`).join(',');const {rows}=await pool.query(`UPDATE cars SET ${sets},updated_at=now() WHERE id=$${keys.length+1} RETURNING *`,[...keys.map(k=>c[k]),req.params.id]);if(!rows[0])return res.status(404).json({error:'Автомобиль не найден'});res.json(rows[0]);}));
app.delete('/api/cars/:id',auth,admin,asyncRoute(async(req,res)=>{const result=await pool.query('DELETE FROM cars WHERE id=$1',[req.params.id]);if(!result.rowCount)return res.status(404).json({error:'Автомобиль не найден'});res.status(204).end();}));
app.post('/api/orders',auth,asyncRoute(async(req,res)=>{const data=z.object({type:z.enum(['purchase','rent','service','parts','test-drive','sale']),description:z.string().trim().min(3).max(500),car_id:z.number().int().positive().optional()}).parse(req.body);const {rows}=await pool.query('INSERT INTO orders(user_id,type,description,car_id) VALUES($1,$2,$3,$4) RETURNING id,type,description,status,created_at',[req.user.id,data.type,data.description,data.car_id||null]);res.status(201).json(rows[0]);}));
app.get('/api/orders',auth,asyncRoute(async(req,res)=>{const {rows}=await pool.query(req.user.role==='admin'?'SELECT o.*,u.email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC LIMIT 100':'SELECT id,type,description,status,created_at FROM orders WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100',req.user.role==='admin'?[]:[req.user.id]);res.json({items:rows});}));
app.patch('/api/orders/:id',auth,admin,asyncRoute(async(req,res)=>{const {status}=z.object({status:z.enum(['new','processing','done','cancelled'])}).parse(req.body);const {rows}=await pool.query('UPDATE orders SET status=$1 WHERE id=$2 RETURNING *',[status,req.params.id]);if(!rows[0])return res.status(404).json({error:'Заявка не найдена'});res.json(rows[0]);}));
app.use('/api',(_req,res)=>res.status(404).json({error:'Маршрут API не найден'}));
app.use(express.static(path.join(__dirname,'public')));
app.get('*',(_req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.use((err,req,res,_next)=>{if(err instanceof z.ZodError)return res.status(400).json({error:'Проверьте введённые данные',details:err.issues.map(x=>({field:x.path.join('.'),message:x.message}))});console.error(JSON.stringify({level:'error',message:err.message,path:req.path}));res.status(500).json({error:'Внутренняя ошибка сервера'});});

async function start(){
 if(process.env.DATABASE_URL) pool=new Pool({connectionString:process.env.DATABASE_URL});
 else {const {PGlite}=await import('@electric-sql/pglite');pool=new PGlite(path.join(__dirname,'data'));console.log(JSON.stringify({level:'info',message:'Используется встроенная локальная база PostgreSQL'}));}
 for(const statement of [
  `CREATE TABLE IF NOT EXISTS users(id SERIAL PRIMARY KEY,name VARCHAR(80) NOT NULL,email VARCHAR(254) UNIQUE NOT NULL,password_hash TEXT NOT NULL,role VARCHAR(20) NOT NULL DEFAULT 'user',created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS cars(id SERIAL PRIMARY KEY,name VARCHAR(120) NOT NULL,category VARCHAR(40) NOT NULL,year INT NOT NULL,mileage INT NOT NULL,price BIGINT NOT NULL,rent_price INT NOT NULL,fuel VARCHAR(30) NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT now(),updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS orders(id SERIAL PRIMARY KEY,user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,type VARCHAR(30) NOT NULL,description VARCHAR(500) NOT NULL,car_id INT REFERENCES cars(id) ON DELETE SET NULL,status VARCHAR(20) NOT NULL DEFAULT 'new',created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS cars_name_idx ON cars USING gin(to_tsvector('simple',name))`,
  `CREATE INDEX IF NOT EXISTS orders_user_created_idx ON orders(user_id,created_at DESC)`
 ]) await pool.query(statement);
 await pool.query(`INSERT INTO cars(name,category,year,mileage,price,rent_price,fuel) SELECT * FROM (VALUES ('Toyota Camry 70','Седан',2021,48000,13900000,38000,'бензин'),('Hyundai Tucson','SUV',2022,31000,14600000,42000,'бензин'),('Tesla Model 3','Электро',2022,27000,16800000,55000,'электро'),('Kia Sportage','SUV',2023,12000,15200000,40000,'бензин'),('Volkswagen Golf 8','Хэтчбек',2021,29000,11800000,32000,'бензин')) AS seed(name,category,year,mileage,price,rent_price,fuel) WHERE NOT EXISTS (SELECT 1 FROM cars)`);
 app.listen(PORT,()=>console.log(JSON.stringify({level:'info',message:'ТЯГА API запущен',port:PORT})));}
if(require.main===module)start().catch(e=>{console.error(e);process.exit(1)});
module.exports={app,pool};
