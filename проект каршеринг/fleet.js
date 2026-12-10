import { randomUUID } from 'node:crypto';
const models=[
 [
  "Toyota",
  "Camry",
  "camry",
  "Бизнес",
  "5",
  "18000",
  "Седан для деловых поездок по Алматы."
 ],
 [
  "Hyundai",
  "Tucson",
  "tucson",
  "Кроссовер",
  "5",
  "22000",
  "Кроссовер для семейных поездок."
 ],
 [
  "Kia",
  "K5",
  "k5",
  "Комфорт",
  "5",
  "16000",
  "Просторный седан для города и трассы."
 ],
 [
  "Toyota",
  "Land Cruiser Prado",
  "prado",
  "Внедорожник",
  "7",
  "45000",
  "Внедорожник для большой компании."
 ],
 [
  "Chevrolet",
  "Cobalt",
  "cobalt",
  "Эконом",
  "5",
  "9000",
  "Практичный городской седан."
 ],
 [
  "BMW",
  "3 серии",
  "bmw-3",
  "Премиум",
  "5",
  "32000",
  "Спортивный седан для дальних маршрутов."
 ],
 [
  "Mazda",
  "CX-5",
  "mazda-cx5",
  "Кроссовер",
  "5",
  "24000",
  "Пятиместный кроссовер с удобной высокой посадкой."
 ],
 [
  "Honda",
  "Civic",
  "honda-civic",
  "Комфорт",
  "5",
  "16500",
  "Компактный седан для ежедневных поездок."
 ],
 [
  "Volkswagen",
  "Golf",
  "vw-golf",
  "Комфорт",
  "5",
  "15000",
  "Городской хэтчбек для узких улиц и парковок."
 ],
 [
  "Mercedes-Benz",
  "E-Class",
  "mercedes-e",
  "Бизнес",
  "5",
  "38000",
  "Представительский седан для деловых встреч."
 ],
 [
  "Audi",
  "A6",
  "audi-a6",
  "Бизнес",
  "5",
  "36000",
  "Комфортный седан для междугородних маршрутов."
 ],
 [
  "Nissan",
  "Qashqai",
  "nissan-qashqai",
  "Кроссовер",
  "5",
  "21000",
  "Удобный кроссовер для поездок с багажом."
 ],
 [
  "Subaru",
  "Forester",
  "subaru-forester",
  "Кроссовер",
  "5",
  "27000",
  "Просторная машина для поездок за город."
 ],
 [
  "Lexus",
  "RX 350",
  "lexus-rx",
  "Премиум",
  "5",
  "42000",
  "Кроссовер с просторным задним рядом."
 ],
 [
  "Renault",
  "Duster",
  "renault-duster",
  "Внедорожник",
  "5",
  "17500",
  "Компактный внедорожник для загородных дорог."
 ],
 [
  "Skoda",
  "Octavia",
  "skoda-octavia",
  "Комфорт",
  "5",
  "17000",
  "Лифтбек с вместительным багажником."
 ],
 [
  "Mitsubishi",
  "Outlander",
  "mitsubishi-outlander",
  "Кроссовер",
  "7",
  "29000",
  "Семиместный кроссовер для семейного выезда."
 ],
 [
  "Suzuki",
  "Jimny",
  "suzuki-jimny",
  "Внедорожник",
  "4",
  "20500",
  "Короткий трёхдверный внедорожник."
 ],
 [
  "Tesla",
  "Model 3",
  "tesla-model3",
  "Премиум",
  "5",
  "34500",
  "Электрический седан для тихих поездок."
 ],
 [
  "Ford",
  "Mustang GT",
  "ford-mustang",
  "Премиум",
  "4",
  "48000",
  "Двухдверное спортивное купе."
 ],
 [
  "Kia",
  "Carnival",
  "kia-carnival",
  "Минивэн",
  "8",
  "33500",
  "Восьмиместный минивэн для большой компании."
 ]
];
export function syncFleet(db){
 const find=db.prepare('SELECT id FROM cars WHERE brand=? AND model=?');
 const image=db.prepare('UPDATE cars SET image=? WHERE id=?');
 const add=db.prepare('INSERT INTO cars(id,brand,model,category,transmission,seats,price,image,description,active) VALUES(?,?,?,?,?,?,?,?,?,1)');
 db.exec('BEGIN IMMEDIATE');try{for(const [brand,model,slug,category,seats,price,description] of models){const src='/images/fleet/'+slug+'.png';const found=find.get(brand,model);if(found)image.run(src,found.id);else add.run(randomUUID(),brand,model,category,brand==='Chevrolet'?'Механика':'Автомат',Number(seats),Number(price),src,description)}db.exec('COMMIT')}catch(err){db.exec('ROLLBACK');throw err}}
