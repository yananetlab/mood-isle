const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const now = new Date(2026, 11, 3, 0, 5);
test('本地自然日跨月份，最近7天包含今天', () => {
  assert.deepEqual(C.lastDays(now), ['2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03']);
  assert.equal(C.dateKey(now), '2026-12-03');
});
test('单色保持原色，多次记录等权混合且不受顺序影响', () => {
  assert.equal(C.blend(['calm']), '#7ecbbf');
  assert.equal(C.blend(['happy', 'sad']), '#ada485');
  assert.equal(C.blend(['happy', 'sad']), C.blend(['sad', 'happy']));
  assert.equal(C.blend(['happy', 'happy']), '#ffc94d');
});
test('缺少记录的自然日保持空值，不补零', () => {
  const data = C.week([{ date: '2026-12-01', emotion: 'happy' }, { date: '2026-12-03', emotion: 'sad' }], now);
  assert.equal(data[4].score, 2);
  assert.equal(data[5].score, null);
  assert.equal(data[6].score, -3);
});
test('同日多条记录使用一致的混色和均值', () => {
  const data = C.summarize([{ date: '2026-12-03', emotion: 'happy' }, { date: '2026-12-03', emotion: 'sad' }], '2026-12-03');
  assert.equal(data.count, 2);
  assert.equal(data.score, -.5);
  assert.equal(data.color, '#ada485');
});
test('午夜演示数据属于当天且不产生未来记录', () => {
  const demo = C.createDemo(now);
  assert.equal(new Set(demo.map(record => record.date)).size, 7);
  assert.equal(demo.filter(record => record.date === C.dateKey(now)).length, 2);
  assert.ok(demo.every(record => new Date(record.createdAt) <= now));
});
test('存储校验排除重复、无效日期、未知情绪和部位', () => {
  const valid = { id: 'one', date: '2026-12-03', createdAt: now.toISOString(), emotion: 'happy', event: '不存在', note: 'x'.repeat(100), regions: ['head', 'head', 'bad'] };
  const result = C.sanitize([valid, valid, { ...valid, id: 'bad-date', date: '2026-02-31' }, { ...valid, id: 'bad-emotion', emotion: 'unknown' }, null]);
  assert.equal(result.length, 1);
  assert.equal(result[0].note.length, 80);
  assert.equal(result[0].event, '');
  assert.deepEqual(result[0].regions, ['head']);
  assert.deepEqual(C.sanitize({}), []);
});
test('演示重置生成独立数组，不复用已修改的记录', () => {
  const first = C.createDemo(now);
  first[0].regions.push('head');
  first.pop();
  const second = C.createDemo(now);
  assert.equal(second.length, 12);
  assert.deepEqual(second[0].regions, ['shoulders']);
});
