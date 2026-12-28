// JSON 是数据源。直接打开 index.html 时，浏览器通过普通脚本读取对应快照。
const fs = require('node:fs');
const path = require('node:path');

const dataDir = path.join(__dirname, 'data');
const outputDir = path.join(__dirname, 'offline');
const header = '// 由 node build_offline.js 生成，请编辑 data/ 下的 JSON。\n';

function read(name) {
    return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
}

function write(name, content) {
    fs.mkdirSync(outputDir, { recursive: true });
    const file = path.join(outputDir, name + '.js');
    const source = header + content;
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n') === source) return;
    const tmp = file + '.' + process.pid + '.tmp';
    try {
        fs.writeFileSync(tmp, source);
        fs.renameSync(tmp, file);
    } finally {
        if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    }
}

function buildSchedules() {
    let output = '';
    for (const name of ['coop_schedule.json', 'history_bigrun.json', 'history_EggstraWork.json']) {
        const data = read(name);
        // 每场一行，日常更新只产生新增场次的差异。
        const keys = Object.keys(data);
        const fields = keys.map(key => {
            const value = data[key];
            const json = Array.isArray(value)
                ? '[\n' + value.map(row => JSON.stringify(row)).join(',\n') + '\n]'
                : JSON.stringify(value);
            return JSON.stringify(key) + ':' + json;
        });
        output += `offlineData[${JSON.stringify(name)}] = {${fields.join(',')}};\n`;
    }
    write('schedules', output);
}

function buildStatic() {
    const names = ['weapon_data', 'stage_data', 'boss_data', 'language', 'notice',
        'coop_reward_config', 'coop_ability_names', 'sr_gear'];
    write('base', names.map(name =>
        `offlineData["${name}.json"] = ${JSON.stringify(read(name + '.json'))};\n`
    ).join(''));

    // 多个版本中内容完全相同的参数只存一份。仅在打开武器原始数据时加载。
    const files = ['weapon_versions.json'];
    const folders = fs.readdirSync(dataDir).filter(name =>
        name === 'weapon_raw_changes' || /^weapon_data_\d+$/.test(name)
    );
    for (const dir of folders) {
        for (const file of fs.readdirSync(path.join(dataDir, dir), { recursive: true })) {
            if (file.endsWith('.json')) files.push(dir + '/' + file.split(path.sep).join('/'));
        }
    }
    const grouped = new Map();
    for (const name of files.sort()) {
        const json = JSON.stringify(read(name));
        if (!grouped.has(json)) grouped.set(json, []);
        grouped.get(json).push(name);
    }
    let output = '';
    for (const [json, paths] of grouped) {
        for (const name of paths) output += `offlineData[${JSON.stringify(name)}] = `;
        output += json + ';\n';
    }
    write('weapons', output);
}

if (require.main === module) {
    buildStatic();
    buildSchedules();
}

module.exports = { buildSchedules };
