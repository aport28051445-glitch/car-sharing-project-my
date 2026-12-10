import test from 'node:test';import assert from 'node:assert/strict';import {validDay,rentalDays} from '../rental.js';
test('календарные даты учитывают високосный год',()=>{assert.equal(validDay('2028-02-29'),true);for(const s of ['2027-02-29','2026-02-31',null,''])assert.equal(validDay(s),false)});
test('оба дня аренды входят в стоимость',()=>{assert.equal(rentalDays('2026-12-31','2027-01-01'),2);assert.equal(rentalDays('2026-12-31','2026-12-31'),1)});
