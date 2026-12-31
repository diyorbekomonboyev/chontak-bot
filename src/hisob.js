// Balans: holat.b (boshlang'ich) + hamma yozuvlar yig'indisi. s - so'm, u - sent
export const YIGINDI = p => `COALESCE((SELECT SUM(CASE t WHEN 'kirim' THEN s ELSE -s END) FROM yozuv WHERE odam=?1 AND o=0 AND p='${p}'), 0)`;
export const balansOl = (env, odam) => env.DB.prepare(`SELECT COALESCE((SELECT b FROM holat WHERE odam=?1), 0) + ${YIGINDI('')} s, COALESCE((SELECT bu FROM holat WHERE odam=?1), 0) + ${YIGINDI('usd')} u`).bind(odam).first();
export const pulYoz = (m, b) => m.pul(b.s) + (b.u ? ` ${m.va} ${m.pul(b.u, 'usd')}` : '');
