const fs = require('fs');
const path = require('path');
const { buildSchedules } = require('./build_offline');

const DATA_DIR = path.join(__dirname, 'data');
const SCHEDULE_FILE = path.join(DATA_DIR, 'coop_schedule.json');
const STAGE_FILE = path.join(DATA_DIR, 'stage_data.json');
const BOSS_FILE = path.join(DATA_DIR, 'boss_data.json');
const WEAPON_FILE = path.join(DATA_DIR, 'weapon_data.json');
const BIGRUN_FILE = path.join(DATA_DIR, 'history_bigrun.json');
const EGGSTRA_FILE = path.join(DATA_DIR, 'history_EggstraWork.json');

function readJson(filePath) {
    const file = path.basename(filePath);
    let content;
    try {
        content = fs.readFileSync(filePath, 'utf8');
    } catch (error) {
        throw new Error(`无法读取 ${file}（${error.message}）`);
    }
    if (!content.trim()) throw new Error(`${file} 内容为空`);
    try {
        return JSON.parse(content);
    } catch (error) {
        throw new Error(`${file} 不是有效的 JSON（${error.message}）`);
    }
}

function buildDict(filePath, rootKey) {
    const items = readJson(filePath)?.[rootKey];
    const dict = Object.create(null);
    for (const item of Object.values(items || {})) {
        if (!item?.name_en || !item.name_zh) {
            throw new Error(`${path.basename(filePath)} 缺少中英文名称`);
        }
        dict[item.name_en] = item.name_zh;
    }
    if (!Object.keys(dict).length) throw new Error(`${path.basename(filePath)} 缺少字典 ${rootKey}`);
    return dict;
}

// 固定宽度的东八区时间经校验后可直接按字符串排序，避免依赖运行机器的时区。
function validTime(value) {
    if (!/^\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}$/.test(value)) return false;
    const ms = Date.parse(value.replaceAll('/', '-').replace(' ', 'T') + ':00+08:00');
    return Number.isFinite(ms) && formatToUTC8(ms) === value;
}

function readSchedule(filePath, key) {
    const data = readJson(filePath);
    const rows = data?.[key];
    const file = path.basename(filePath);
    if (!Array.isArray(rows) || (filePath === SCHEDULE_FILE && !rows.length)) {
        throw new Error(`${file} 的 ${key} 必须是${filePath === SCHEDULE_FILE ? '非空' : ''}数组`);
    }
    const numbers = new Set();
    for (const [i, item] of rows.entries()) {
        const no = Number(item?.no);
        if (!Number.isSafeInteger(no) || no < 1 || numbers.has(no)) {
            throw new Error(`${file} 第 ${i + 1} 条记录序号无效或重复`);
        }
        numbers.add(no);
        if (!validTime(item.Start_time) || !validTime(item.End_time) || item.Start_time >= item.End_time) {
            throw new Error(`${file} 第 ${no} 场起止时间无效`);
        }
        if (!item.Stage || !Array.isArray(item.Weapon) || item.Weapon.length !== 4 ||
            item.Weapon.some(name => typeof name !== 'string' || !name.trim())) {
            throw new Error(`${file} 第 ${no} 场场地或武器列表不完整`);
        }
        if (filePath === SCHEDULE_FILE && !['true', 'false'].includes(item.Is_Big_Run)) {
            throw new Error(`${file} 第 ${no} 场 Is_Big_Run 无效`);
        }
    }
    return data;
}

// 先写完同目录临时文件再替换，写入失败不会截断原文件。
function saveJson(filePath, data) {
    const tmp = `${filePath}.${process.pid}.tmp`;
    try {
        fs.writeFileSync(tmp, JSON.stringify(data, null, 4), 'utf8');
        fs.renameSync(tmp, filePath);
    } catch (error) {
        try {
            fs.unlinkSync(tmp);
        } catch (cleanupError) {
            if (cleanupError.code !== 'ENOENT') console.warn(`清理临时文件失败：${cleanupError.message}`);
        }
        throw new Error(`写入 ${path.basename(filePath)} 失败（${error.message}）`);
    }
}

function formatToUTC8(isoString) {
    const date = new Date(isoString);
    const utc8 = new Date(date.getTime() + 8 * 60 * 60 * 1000);
    const yyyy = utc8.getUTCFullYear();
    const MM = String(utc8.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(utc8.getUTCDate()).padStart(2, '0');
    const HH = String(utc8.getUTCHours()).padStart(2, '0');
    const mm = String(utc8.getUTCMinutes()).padStart(2, '0');
    return `${yyyy}/${MM}/${dd} ${HH}:${mm}`;
}

async function fetchSchedules() {
    let response;
    try {
        response = await fetch('https://splatoon3.ink/data/schedules.json', {
            signal: AbortSignal.timeout(30000),
            headers: { 'User-Agent': 'SalmonAnalysis3 schedule updater' }
        });
    } catch (error) {
        const reason = error.name === 'TimeoutError' ? '请求超时（30 秒）' : error.cause?.message || error.message;
        throw new Error(`请求 splatoon3.ink 失败（${reason}）`);
    }
    if (!response.ok) {
        throw new Error(`splatoon3.ink 返回 HTTP ${response.status} ${response.statusText || ''}`.trim());
    }
    let json;
    try {
        json = await response.json();
    } catch (error) {
        throw new Error(`读取 splatoon3.ink 的 JSON 响应失败（${error.message}）`);
    }
    if (json?.errors?.length) throw new Error(`API 报错：${json.errors[0].message || '未提供详情'}`);
    const groups = json?.data?.coopGroupingSchedule;
    if (!groups) throw new Error('API 响应缺少 data.coopGroupingSchedule');
    for (const group of ['regularSchedules', 'bigRunSchedules', 'teamContestSchedules']) {
        if (group !== 'regularSchedules' && groups[group] == null) continue;
        if (!Array.isArray(groups[group]?.nodes)) throw new Error(`API 响应中的 ${group}.nodes 不是数组`);
    }
    return groups;
}

// 金问号随机武器（Random Rare）的识别信息：
// 在 splatoon3.ink 的 API 中，绿问号（Random）与金问号（Random Rare）的 name 都是 "Random"，
// 但两者的 __splatoon3ink_id 和图片 url 不同，据此区分。
const RANDOM_RARE_SPLATOON3INK_ID = "747937841598fff7";
const RANDOM_RARE_IMAGE_URL = "https://splatoon3.ink/assets/splatnet/v3/ui_img/9d7272733ae2f2282938da17d69f13419a935eef42239132a02fcf37d8678f10_0.png";

// 将单个武器对象解析为最终武器名称（先做金问号识别，再查字典翻译）
function resolveWeaponName(w, weaponDict) {
    let wName = w.name || "Random";
    if (wName === "Random" &&
        w.__splatoon3ink_id === RANDOM_RARE_SPLATOON3INK_ID &&
        w.image && w.image.url === RANDOM_RARE_IMAGE_URL) {
        wName = "Random Rare";
    }
    return weaponDict[wName] || wName;
}

// 用 coop_schedule 中的 Big Run 场次补全 history_bigrun 缺失条目。
// 已存在的条目（按 Start_time 判断）完全保留，不修改金银铜或其他字段；
// 新增条目使用固定的 135/110/85，返回新增条数。
function backfillBigRunHistory(localData, bigRunData) {
    if (!bigRunData || !Array.isArray(bigRunData.bigrun)) return 0;
    const existingStart = new Set(bigRunData.bigrun.map(x => x.Start_time));
    const localBigRuns = (localData.schedule || [])
        .filter(item => item.Is_Big_Run === "true")
        .sort((a, b) => a.Start_time.localeCompare(b.Start_time));
    let added = 0;
    for (const item of localBigRuns) {
        if (existingStart.has(item.Start_time)) continue;
        const nextNo = String(Math.max(0, ...bigRunData.bigrun.map(x => parseInt(x.no) || 0)) + 1);
        bigRunData.bigrun.push({
            no: nextNo,
            Start_time: item.Start_time,
            End_time: item.End_time,
            Duration: item.Duration || "48",
            Is_Big_Run: "true",
            Stage: item.Stage,
            King_Salmonid: item.King_Salmonid,
            Weapon: item.Weapon,
            Gold: 135,
            Silver: 110,
            Bronze: 85
        });
        existingStart.add(item.Start_time);
        added++;
    }
    return added;
}

// 把 API 提供的团队打工场次补进历史：只按 Start_time 补缺，不改已有条目；
// 新条目的金银铜留空，因为每期团队打工的奖牌线不同。返回新增条数。
function appendEggstraItems(eggstraData, items) {
    if (!eggstraData || !Array.isArray(eggstraData.eggstrawork)) return 0;
    const existing = new Set(eggstraData.eggstrawork.map(x => x.Start_time));
    let added = 0;
    for (const item of items || []) {
        if (!item || !item.Start_time || existing.has(item.Start_time)) continue;
        const nextNo = String(Math.max(0, ...eggstraData.eggstrawork.map(x => parseInt(x.no) || 0)) + 1);
        eggstraData.eggstrawork.push({
            no: nextNo,
            Start_time: item.Start_time,
            End_time: item.End_time,
            Duration: "48",
            Stage: item.Stage,
            Weapon: item.Weapon,
            Gold: "",
            Silver: "",
            Bronze: ""
        });
        existing.add(item.Start_time);
        added++;
    }
    return added;
}

async function updateSchedules() {
    console.log('正在加载本地字典数据...');
    const localData = readSchedule(SCHEDULE_FILE, 'schedule');
    const bigRunData = readSchedule(BIGRUN_FILE, 'bigrun');
    const eggstraData = readSchedule(EGGSTRA_FILE, 'eggstrawork');
    const stageDict = buildDict(STAGE_FILE, 'stage');
    const bossDict = buildDict(BOSS_FILE, 'boss');
    const weaponDict = buildDict(WEAPON_FILE, 'weapon');

    let lastNo = 0;
    let latestRegular = '';
    let latestBigRun = '';
    for (const item of localData.schedule) {
        lastNo = Math.max(lastNo, Number(item.no));
        if (item.Is_Big_Run === 'true') {
            if (item.Start_time > latestBigRun) latestBigRun = item.Start_time;
        } else if (item.Start_time > latestRegular) {
            latestRegular = item.Start_time;
        }
    }
    console.log(`读取到本地共 ${localData.schedule.length} 条数据。最新序号 ${lastNo}。最新常规场次 ${latestRegular || '无'}，最新 Big Run ${latestBigRun || '无'}。`);
    console.log('');
    console.log('正在请求 splatoon3.ink 数据...');
    const groups = await fetchSchedules();

    function parseItems(nodes, label, latest = '', isBigRun = false) {
        const items = new Map();
        for (const [i, node] of (nodes || []).entries()) {
            const start = Date.parse(node?.startTime);
            const end = Date.parse(node?.endTime);
            if (!(start < end)) throw new Error(`${label}第 ${i + 1} 条 API 数据缺少有效的起止时间`);
            const time = formatToUTC8(start);
            if (time <= latest || items.has(time)) continue;
            const setting = node.setting || node;
            const stage = setting.coopStage?.name;
            const boss = setting.boss?.name || node.__splatoon3ink_king_salmonid_guess || 'Unknown';
            if (!stage) throw new Error(`${label} ${time} 缺少场地名称`);
            if (!Array.isArray(setting.weapons) || setting.weapons.length !== 4) {
                throw new Error(`${label} ${time} 武器列表不完整，应有 4 把武器`);
            }
            const weapons = setting.weapons.map((weapon, index) => {
                if (!weapon?.name) throw new Error(`${label} ${time} 第 ${index + 1} 把武器缺少名称`);
                if (!weaponDict[weapon.name]) throw new Error(`${label} ${time} 武器字典未收录 ${weapon.name}`);
                return resolveWeaponName(weapon, weaponDict);
            });
            items.set(time, {
                no: '',
                Start_time: time,
                End_time: formatToUTC8(end),
                Duration: String(Math.round((end - start) / 3600000)),
                Is_Big_Run: String(isBigRun),
                Stage: stageDict[stage] || stage,
                King_Salmonid: bossDict[boss] || boss,
                Weapon: weapons
            });
        }
        return [...items.values()].sort((a, b) => a.Start_time.localeCompare(b.Start_time));
    }

    // 所有输入都通过校验后才开始写文件。按类型独立判新，主表按时间顺序追加。
    const regular = parseItems(groups.regularSchedules.nodes, '常规场次', latestRegular);
    const bigNodes = groups.bigRunSchedules?.nodes;
    const teamNodes = groups.teamContestSchedules?.nodes;
    const bigRuns = parseItems(bigNodes, '大型跑', latestBigRun, true);
    const teams = parseItems(teamNodes, '团队打工');
    const additions = [...regular, ...bigRuns].sort((a, b) => a.Start_time.localeCompare(b.Start_time));
    for (const item of additions) {
        item.no = String(++lastNo);
        localData.schedule.push(item);
    }
    const historyAdded = backfillBigRunHistory(localData, bigRunData);
    const teamAdded = appendEggstraItems(eggstraData, teams);

    if (additions.length) saveJson(SCHEDULE_FILE, localData);
    if (historyAdded) saveJson(BIGRUN_FILE, bigRunData);
    if (teamAdded) saveJson(EGGSTRA_FILE, eggstraData);
    buildSchedules();

    console.log(regular.length ? `常规场次：新增 ${regular.length} 条。` : '常规场次：没有发现比本地更新的场次。');
    if (!bigNodes?.length) console.log('大型跑：API 中无数据，跳过。');
    else console.log(bigRuns.length ? `大型跑：新增 ${bigRuns.length} 条。` : '大型跑：API 中没有比本地更新的场次。');
    if (historyAdded > bigRuns.length) {
        console.log(`大型跑：从 coop_schedule 补全 ${historyAdded - bigRuns.length} 条历史记录。`);
    }
    if (!teamNodes?.length) console.log('团队打工：API 中无数据，跳过。');
    else console.log(teamAdded ? `团队打工：新增 ${teamAdded} 条。` : '团队打工：API 中的场次都已在历史记录中，没有新增。');

    if (!additions.length && !teamAdded && !historyAdded) {
        console.log('汇总：所有类型均无新场次，未进行任何更新。');
    } else {
        console.log(`汇总：成功更新！常规 +${regular.length}，Big Run +${bigRuns.length}，Team Contest +${teamAdded}。coop_schedule 总计: ${localData.schedule.length}`);
    }
}

if (require.main === module) {
    updateSchedules().catch(error => {
        console.error(`汇总：更新失败！原因：${error.message}`);
        process.exitCode = 1;
    });
}

module.exports = { backfillBigRunHistory, appendEggstraItems };
