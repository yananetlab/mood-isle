(function (root, factory) {
  const core = factory();
  if (typeof module === 'object' && module.exports) module.exports = core;
  else root.MoodIsle = core;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const EMOTIONS = [
    { id: 'excited', name: '兴奋', color: '#FF7F50', score: 3 },
    { id: 'happy', name: '开心', color: '#FFC94D', score: 2 },
    { id: 'calm', name: '平静', color: '#7ECBBF', score: 1 },
    { id: 'tired', name: '疲惫', color: '#9E9E9E', score: -1 },
    { id: 'anxious', name: '焦虑', color: '#9B8EC4', score: -2 },
    { id: 'sad', name: '难过', color: '#5B7FBD', score: -3 },
    { id: 'angry', name: '愤怒', color: '#E05555', score: -3 }
  ];
  const REGIONS = { head: '头部', shoulders: '颈肩', chest: '胸口', abdomen: '腹部', leftArm: '左手臂', rightArm: '右手臂', leftLeg: '左腿', rightLeg: '右腿' };
  const EVENTS = ['工作', '学习', '运动', '美食', '家人', '朋友', '休息', '其他'];
  const STORAGE_KEY = 'mood-isle.records.v1';
  const emotion = id => EMOTIONS.find(item => item.id === id);
  const pad = n => String(n).padStart(2, '0');
  function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function lastDays(now = new Date(), count = 7) {
    return Array.from({ length: count }, (_, index) => {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
      day.setDate(day.getDate() - count + 1 + index);
      return dateKey(day);
    });
  }
  function blend(ids) {
    const colors = ids.map(emotion).filter(Boolean).map(e => e.color);
    if (!colors.length) return '#dce5d4';
    return '#' + [1, 3, 5].map(offset => {
      const channel = Math.round(colors.reduce((sum, hex) => sum + parseInt(hex.slice(offset, offset + 2), 16), 0) / colors.length);
      return channel.toString(16).padStart(2, '0');
    }).join('');
  }
  function summarize(records, key) {
    const daily = records.filter(record => record.date === key && emotion(record.emotion));
    return { date: key, records: daily, count: daily.length, color: blend(daily.map(record => record.emotion)), score: daily.length ? daily.reduce((sum, record) => sum + emotion(record.emotion).score, 0) / daily.length : null };
  }
  function week(records, now = new Date()) { return lastDays(now).map(key => summarize(records, key)); }
  function isDateKey(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + 'T12:00:00');
    return !Number.isNaN(parsed.getTime()) && dateKey(parsed) === value;
  }
  function sanitize(records) {
    if (!Array.isArray(records)) return [];
    const seen = new Set();
    return records.filter(record => {
      if (!record || typeof record !== 'object' || typeof record.id !== 'string' || !record.id || seen.has(record.id) || !emotion(record.emotion) || !isDateKey(record.date) || !Number.isFinite(Date.parse(record.createdAt))) return false;
      seen.add(record.id);
      return true;
    }).map(record => ({ id: record.id, date: record.date, createdAt: record.createdAt, emotion: record.emotion, event: EVENTS.includes(record.event) ? record.event : '', note: typeof record.note === 'string' ? record.note.slice(0, 80) : '', regions: Array.isArray(record.regions) ? [...new Set(record.regions.filter(id => Object.hasOwn(REGIONS, id)))] : [] }));
  }
  function createDemo(now = new Date()) {
    const days = lastDays(now);
    const samples = [
      [0, 9, 'tired', '工作', '有一点累，也允许自己慢下来。', ['shoulders']],
      [0, 19, 'calm', '休息', '散步的时候，风刚刚好。', ['chest']],
      [1, 15, 'anxious', '学习', '事情很多，先做眼前的一件。', ['abdomen', 'shoulders']],
      [2, 12, 'happy', '美食', '吃到了想念很久的那家面。', ['abdomen']],
      [2, 18, 'excited', '朋友', '收到了一个意料之外的好消息。', ['chest', 'leftArm']],
      [3, 10, 'sad', '工作', '没有关系，今天也可以不那么有精神。', ['chest']],
      [3, 20, 'calm', '休息', '留了一点时间，什么都不做。', []],
      [4, 17, 'calm', '运动', '舒展身体，也舒展一下心情。', ['leftLeg', 'rightLeg']],
      [5, 11, 'happy', '家人', '听见熟悉的声音，心里变得很暖。', ['chest']],
      [5, 19, 'excited', '朋友', '一起笑了好久。', ['head']],
      [6, 9, 'anxious', '工作', '待办有点多，先轻轻呼一口气。', ['shoulders', 'abdomen']],
      [6, 11, 'calm', '休息', '在忙碌的间隙，给自己泡了一杯茶。', ['chest']]
    ];
    const todaySamples = samples.filter(sample => sample[0] === 6);
    return samples.map((sample, index) => {
      const [day, hour, state, event, note, regions] = sample;
      let created = new Date(days[day] + `T${pad(hour)}:00:00`);
      if (day === 6) {
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const fraction = (todaySamples.indexOf(sample) + 1) / (todaySamples.length + 1);
        created = new Date(start.getTime() + Math.floor((now.getTime() - start.getTime()) * fraction));
      }
      return { id: 'demo-' + index, date: days[day], createdAt: created.toISOString(), emotion: state, event, note, regions: [...regions] };
    });
  }
  return { EMOTIONS, REGIONS, EVENTS, STORAGE_KEY, emotion, dateKey, lastDays, blend, summarize, week, sanitize, createDemo };
});
