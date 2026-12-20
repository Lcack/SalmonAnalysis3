const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

async function loadApp() {
    const root = path.join(__dirname, '..');
    const context = vm.createContext({
        window: { addEventListener() {} },
        document: { addEventListener() {} },
        fetch: async file => ({ ok: true, json: () => JSON.parse(fs.readFileSync(path.join(root, file))) })
    });
    for (const file of ['schedule.js', 'app.js']) {
        vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
    }
    await context.loadAllData();
    context.data = vm.runInContext('AppData', context);
    return context;
}

test('东八区时间统一转换，冬夏两季时间戳都不受运行环境影响', async () => {
    const app = await loadApp();
    for (const month of ['01', '07']) {
        const date = app.parseTimeString(`2026/${month}/01 08:00`);
        assert.equal(date.toISOString(), `2026-${month}-01T00:00:00.000Z`);
    }
    const row = app.data.bigRuns[0];
    assert.equal(app.nextEvent([row], +row.endTime - 1), row);
    assert.equal(app.nextEvent([row], +row.endTime), null);
});

test('同一时间的两种模式均可预测，同模式重复记录只显示一次', async () => {
    const app = await loadApp();
    const team = app.data.eggstraWorks[0];
    const regular = app.data.schedules.find(s => s.Start_time === team.Start_time);
    const list = app.forecastShifts([regular, regular], [team, team], +team.startTime);
    assert.equal(list.length, 2);
    assert.equal(list[0].mode, 'Coop');
    assert.equal(list[1].mode, 'CoopTeamContest');
    assert.notEqual(list[0].key, list[1].key);
    assert.equal(app.forecastShifts([regular], [team], Math.max(+regular.endTime, +team.endTime)).length, 0);
});

test('同一时刻的三类首页倒计时一致，预测栏可以选择同时开始的团队打工', async () => {
    const app = await loadApp();
    const elements = {};
    app.document.getElementById = id => elements[id] ??= { style: {} };
    app.setInterval = () => 1;
    app.clearInterval = () => {};
    const now = Date.parse('2026-07-01T00:00:00Z');
    app.Date = class extends Date {
        constructor(...args) { super(...(args.length ? args : [now])); }
        static now() { return now; }
    };
    const row = app.parseShift({
        ...app.data.schedules[0], Start_time: '2026/07/01 08:00', End_time: '2026/07/01 09:00'
    });
    app.data.schedules = [row];
    app.data.bigRuns = [{ ...row, isBigRun: true }];
    app.data.eggstraWorks = [row];
    app.renderHome();
    const text = elements['countdown-timer'].textContent;
    assert.match(text, /1home.hours0home.minutes0home.seconds/);
    assert.equal(elements['bigrun-countdown'].textContent, text);
    assert.equal(elements['teamcontest-countdown'].textContent, text);
    const hour = String(new Date(now).getHours()).padStart(2, '0');
    for (const id of ['current-schedule', 'bigrun-schedule', 'teamcontest-schedule']) {
        assert.ok(elements[id].innerHTML.includes(' ' + hour + ':00</span>'));
    }
    assert.equal(app.getCoopSelectedShift().mode, 'Coop');
    app.renderCoopForecast = () => {};
    app.document.querySelectorAll = () => [];
    app.onCoopShiftChange(app.buildCoopShifts().find(x => x.mode === 'CoopTeamContest').key);
    assert.equal(app.getCoopSelectedShift().mode, 'CoopTeamContest');
});

test('历史编成均能解析四个槽位，缺失或随机武器不计算总分', async () => {
    const app = await loadApp();
    for (const row of [...app.data.schedules, ...app.data.bigRuns, ...app.data.eggstraWorks]) {
        const weapons = app.getWeaponsForSchedule(row);
        assert.equal(weapons.length, 4);
        assert.ok(weapons.every(Boolean), '未知武器，场次 #' + row.no);
    }
    const byNo = no => app.getWeaponsForSchedule(app.data.schedules.find(x => x.no === no));
    assert.equal(byNo('11')[1].name_zh, '雨刷刮水刀');
    assert.equal(byNo('292')[3].name_zh, '桶装旋转枪');
    assert.ok(Number.isFinite(app.calculateScheduleRating(byNo('11'))));
    const three = byNo('11').slice(0, 3);
    assert.equal(app.calculateScheduleRating(three), null);
    assert.equal(app.calculateScheduleRating([...three, null]), null);
    assert.equal(app.calculateScheduleRating([...three, app.data.weaponNameMap.get('Random')]), null);
});
