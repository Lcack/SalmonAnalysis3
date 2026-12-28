const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('直接打开 HTML 不请求 JSON，离线内容与原始文件一致', async () => {
    const loads = [];
    const context = vm.createContext({
        window: { location: { protocol: 'file:' }, addEventListener() {} },
        structuredClone,
        document: {
            addEventListener() {},
            createElement: () => ({}),
            head: {
                appendChild(script) {
                    loads.push(script.src);
                    vm.runInContext(read(script.src), context);
                    script.onload();
                }
            }
        }
    });
    for (const name of ['schedule.js', 'app.js']) vm.runInContext(read(name), context);
    await Promise.all([context.loadAllData(), context.loadCoopRewardData(),
        context.readData('language.json'), context.readData('notice.json')]);
    assert.deepEqual(loads, ['./offline/base.js', './offline/schedules.js']);
    assert.equal(vm.runInContext('CoopState.loaded', context), true);
    const versions = await context.readData('weapon_versions.json', 'weapons');
    const data = vm.runInContext('offlineData', context);
    for (const [version, ids] of Object.entries(versions.versions)) {
        for (const id of ids) {
            assert.ok(data[context.rawMergePath(id, version)], id + ' ' + version);
            assert.ok(data['weapon_raw_changes/' + id + '.json'], id);
        }
    }
    for (const [name, value] of Object.entries(data)) {
        assert.equal(JSON.stringify(value), JSON.stringify(JSON.parse(read('data/' + name))),
            name + ' 与快照不一致，请执行 node build_offline.js');
    }
    const weapons = await context.readData('weapon_data.json');
    weapons.weapon = {};
    assert.ok(Object.keys((await context.readData('weapon_data.json')).weapon).length > 0);
    assert.equal(loads.length, 3);
});
