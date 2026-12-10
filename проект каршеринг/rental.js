export function rentalDays(start,end){return 1+(Date.parse(end)-Date.parse(start))/86400000}
export function validDay(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s}
