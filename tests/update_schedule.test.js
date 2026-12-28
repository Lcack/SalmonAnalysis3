const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const files = ['coop_schedule', 'history_bigrun', 'history_EggstraWork', 'stage_data', 'boss_data', 'weapon_data'];
const node = {
    startTime: '2030-01-01T00:00:00Z',
    endTime: '2030-01-02T16:00:00Z',
    setting: {
        coopStage: { name: 'Sockeye Station' },
        weapons: ['Bloblobber', 'Octobrush', 'Wellstring V', 'Random'].map(name => ({ name }))
    }
};
const groups = { regularSchedules: { nodes: [node] }, bigRunSchedules: { nodes: [] } };

// 真实运行命令行入口，但只允许读取副本和模拟响应。
function fixture(t) {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'salmon-update-'));
    t.after(() => {
        const offline = path.join(cwd, 'offline');
        if (fs.existsSync(offline)) {
            for (const name of fs.readdirSync(offline)) fs.unlinkSync(path.join(offline, name));
            fs.rmdirSync(offline);
        }
        const data = path.join(cwd, 'data');
        for (const name of fs.readdirSync(data)) fs.unlinkSync(path.join(data, name));
        fs.rmdirSync(data);
        for (const name of fs.readdirSync(cwd)) fs.unlinkSync(path.join(cwd, name));
        fs.rmdirSync(cwd);
    });
    fs.mkdirSync(path.join(cwd, 'data'));
    const file = name => path.join(cwd, 'data', name + '.json');
    fs.copyFileSync(path.join(root, 'update_schedule.js'), path.join(cwd, 'update_schedule.js'));
    fs.copyFileSync(path.join(root, 'build_offline.js'), path.join(cwd, 'build_offline.js'));
    for (const name of files) fs.copyFileSync(path.join(root, 'data', name + '.json'), file(name));
    const snapshot = () => fs.readdirSync(path.join(cwd, 'data')).map(name => [
        name, fs.readFileSync(path.join(cwd, 'data', name), 'utf8')
    ]);
    function run(api = groups, mock = '') {
        const response = JSON.stringify({ data: { coopGroupingSchedule: api } });
        fs.writeFileSync(path.join(cwd, 'mock.cjs'), `
            global.fetch = async () => Response.json(${response});
            ${mock}
        `);
        const result = spawnSync(process.execPath, ['--require', './mock.cjs', 'update_schedule.js'], {
            cwd, encoding: 'utf8', env: { ...process.env, TZ: 'UTC' }
        });
        if (result.error) throw result.error;
        return result;
    }
    function expectFailure(pattern, api, mock) {
        const before = snapshot();
        const result = run(api, mock);
        assert.equal(result.status, 1);
        assert.match(result.stderr, /汇总：更新失败！原因：/);
        assert.match(result.stderr, pattern);
        assert.doesNotMatch(result.stdout, /成功更新/);
        assert.deepEqual(snapshot(), before);
    }
    return { cwd, file, run, expectFailure, snapshot };
}

test('缺失、空白、损坏、结构错误的主表均在请求前停止', t => {
    const { file, expectFailure } = fixture(t);
    const main = file('coop_schedule');
    fs.unlinkSync(main);
    expectFailure(/无法读取 coop_schedule.json/);
    for (const content of [' ', '{', 'null', '{}', '{"schedule":[]}', '{"schedule":[{}]}']) {
        fs.writeFileSync(main, content);
        expectFailure(/coop_schedule.json/, groups, 'global.fetch = () => process.exit(99)');
    }
});

test('历史表或武器字典损坏时不覆盖任何数据', t => {
    const { file, expectFailure } = fixture(t);
    fs.writeFileSync(file('weapon_data'), '{}');
    expectFailure(/weapon_data.json/);
    fs.writeFileSync(file('history_bigrun'), '{');
    expectFailure(/history_bigrun.json/);
});

test('网络、HTTP、JSON 及 API 字段错误都返回具体原因', t => {
    const { expectFailure } = fixture(t);
    expectFailure(/ENOTFOUND/, groups, "global.fetch = async () => { throw new Error('fetch failed', { cause: new Error('ENOTFOUND') }); }");
    expectFailure(/超时/, groups, "global.fetch = async () => { throw new DOMException('timeout', 'TimeoutError'); }");
    expectFailure(/HTTP 503/, groups, 'global.fetch = async () => new Response(null, { status: 503 })');
    expectFailure(/JSON 响应失败/, groups, "global.fetch = async () => new Response('invalid')");
    expectFailure(/coopGroupingSchedule/, null);
    expectFailure(/regularSchedules.nodes/, {});
    expectFailure(/团队打工.*起止时间/, { ...groups, teamContestSchedules: { nodes: [{}] } });
    const unknown = structuredClone(groups);
    unknown.regularSchedules.nodes[0].setting.weapons[0].name = '未收录';
    expectFailure(/武器字典未收录/, unknown);
});

test('替换主表失败时保留原文件并清理临时文件', t => {
    const { expectFailure } = fixture(t);
    expectFailure(/写入 coop_schedule.json 失败.*EACCES/, groups,
        "require('node:fs').renameSync = () => { throw new Error('EACCES'); }");
});

test('成功邮件的换行、中文状态与统计一致，重复运行不写入', t => {
    const { cwd, file, run, snapshot } = fixture(t);
    const { schedule } = JSON.parse(fs.readFileSync(file('coop_schedule')));
    const latest = flag => schedule.filter(x => x.Is_Big_Run === flag).map(x => x.Start_time).sort().at(-1);
    const result = run();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trimEnd(), `正在加载本地字典数据...
读取到本地共 ${schedule.length} 条数据。最新序号 ${Math.max(...schedule.map(x => +x.no))}。最新常规场次 ${latest('false')}，最新 Big Run ${latest('true')}。

正在请求 splatoon3.ink 数据...
常规场次：新增 1 条。
大型跑：API 中无数据，跳过。
团队打工：API 中无数据，跳过。
汇总：成功更新！常规 +1，Big Run +0，Team Contest +0。coop_schedule 总计: ${schedule.length + 1}`);
    const updated = JSON.parse(fs.readFileSync(file('coop_schedule'))).schedule;
    assert.deepEqual(updated.slice(0, -1), schedule);
    assert.equal(updated.at(-1).Start_time, '2030/01/01 08:00');
    const offlineData = {};
    require('node:vm').runInNewContext(
        fs.readFileSync(path.join(cwd, 'offline', 'schedules.js'), 'utf8'),
        { offlineData }
    );
    assert.equal(JSON.stringify(offlineData['coop_schedule.json'].schedule), JSON.stringify(updated));
    const before = snapshot();
    assert.match(run().stdout, /所有类型均无新场次/);
    assert.deepEqual(snapshot(), before);
});

test('三类排班分别去重，团队打工与常规同一时间也能写入', t => {
    const { run, file, snapshot } = fixture(t);
    const big = { ...node, startTime: node.endTime, endTime: '2030-01-04T16:00:00Z' };
    const api = {
        regularSchedules: { nodes: [node, node] },
        bigRunSchedules: { nodes: [big, big] },
        teamContestSchedules: { nodes: [node, node] }
    };
    const result = run(api);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /常规 \+1，Big Run \+1，Team Contest \+1/);
    assert.equal(JSON.parse(fs.readFileSync(file('history_bigrun'))).bigrun.at(-1).Start_time, '2030/01/03 00:00');
    assert.equal(JSON.parse(fs.readFileSync(file('history_EggstraWork'))).eggstrawork.at(-1).Start_time, '2030/01/01 08:00');
    const before = snapshot();
    assert.match(run(api).stdout, /所有类型均无新场次/);
    assert.deepEqual(snapshot(), before);
});
