const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const SCHEDULE_FILE = path.join(DATA_DIR, 'coop_schedule.json');
const STAGE_FILE = path.join(DATA_DIR, 'stage_data.json');
const BOSS_FILE = path.join(DATA_DIR, 'boss_data.json');
const WEAPON_FILE = path.join(DATA_DIR, 'weapon_data.json');
const BIGRUN_FILE = path.join(DATA_DIR, 'history_bigrun.json');
const EGGSTRA_FILE = path.join(DATA_DIR, 'history_EggstraWork.json');

function buildDict(filePath, rootKey) {
    if (!fs.existsSync(filePath)) return {};
    try {
        const rawData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        const dict = {};
        const items = rawData[rootKey];
        for (const key in items) {
            if (items[key].name_en && items[key].name_zh) {
                dict[items[key].name_en] = items[key].name_zh;
            }
        }
        return dict;
    } catch (e) { return {}; }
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

function getDuration(startIso, endIso) {
    const d1 = new Date(startIso);
    const d2 = new Date(endIso);
    return String(Math.round((d2 - d1) / (1000 * 60 * 60)));
}

function getLatestFromFile(filePath, arrayKey) {
    if (!fs.existsSync(filePath)) return { lastStartTimeMs: 0, lastNo: 0 };
    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        const items = data[arrayKey];
        if (!items || items.length === 0) return { lastStartTimeMs: 0, lastNo: 0 };
        // 分开取「最新开始时间」与「最大序号」：即使条目未按时间或序号排序，
        // 也能保证下一个序号紧接该文件里已有的最大序号，而不会错用别的文件（如 coop_schedule）的序号。
        let lastStartTimeMs = 0;
        let lastNo = 0;
        for (const item of items) {
            const t = new Date(item.Start_time).getTime();
            if (t > lastStartTimeMs) lastStartTimeMs = t;
            const n = parseInt(item.no) || 0;
            if (n > lastNo) lastNo = n;
        }
        return { lastStartTimeMs, lastNo };
    } catch (e) {
        return { lastStartTimeMs: 0, lastNo: 0 };
    }
}

// 安全性读取 JSON 文件：解析失败时返回 { ok: false }，并打印警告，
// 避免某个数据文件损坏时中断整场更新（尤其是常规场次的更新）。
function loadJson(filePath) {
    if (!fs.existsSync(filePath)) return { ok: true, data: null };
    try {
        const content = fs.readFileSync(filePath, 'utf-8');
        if (!content.trim()) return { ok: true, data: null };
        return { ok: true, data: JSON.parse(content) };
    } catch (e) {
        console.warn(`警告：${path.basename(filePath)} 是无效 JSON（${e.message}），本次跳过该文件的更新，不影响其他数据。`);
        return { ok: false, data: null };
    }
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
        .sort((a, b) => new Date(a.Start_time) - new Date(b.Start_time));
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
    try {
        console.log('正在加载本地字典数据...');
        const stageDict = buildDict(STAGE_FILE, 'stage');
        const bossDict = buildDict(BOSS_FILE, 'boss');
        const weaponDict = buildDict(WEAPON_FILE, 'weapon');

        let localData = { schedule: [] };
        let lastNo = 0;
        // 常规场次和 Big Run 都写入 coop_schedule.json，因此分别记录各自类型在本地的最新开始时间，
        // 比对时各按各的类型进行，避免两类场次相互影响（例如 Big Run 晚于常规场次时，
        // 用 Big Run 的时间去卡常规场次，导致场次重复录入、序号膨胀）。
        let lastRegularMs = 0;
        let lastBigRunMs = 0;

        const scheduleLoad = loadJson(SCHEDULE_FILE);
        if (scheduleLoad.ok && scheduleLoad.data) {
            localData = scheduleLoad.data;
            if (localData.schedule && localData.schedule.length > 0) {
                for (const item of localData.schedule) {
                    const t = new Date(item.Start_time).getTime();
                    if (item.Is_Big_Run === "true") {
                        if (t > lastBigRunMs) lastBigRunMs = t;
                    } else {
                        if (t > lastRegularMs) lastRegularMs = t;
                    }
                    const n = parseInt(item.no) || 0;
                    if (n > lastNo) lastNo = n;
                }
                const fmtMs = ms => ms > 0 ? formatToUTC8(new Date(ms).toISOString()) : "无";
                console.log(`读取到本地共 ${localData.schedule.length} 条数据。最新序号 ${lastNo}，最新常规场次 ${fmtMs(lastRegularMs)}，最新 Big Run ${fmtMs(lastBigRunMs)}。`);
            }
        }

        console.log('正在请求 splatoon3.ink 数据...');
        const response = await fetch('https://splatoon3.ink/data/schedules.json');
        const jsonResponse = await response.json();
        const coopGroupingSchedule = jsonResponse.data.coopGroupingSchedule;

        const fetchedSchedules = [];

        // --- 核心解析逻辑 ---
        const parseNode = (node, isBigRun) => {
            // 1. 检查 node 是否存在以及是否有时间
            if (!node || !node.startTime || !node.endTime) return null;

            // 2. 检查 setting 及其内部数据（关键防御）
            const setting = node.coopStage ? node : node.setting; // 兼容不同API层级
            
            // 如果连场景信息都没有，说明是无效节点，跳过
            if (!setting && !node.setting) return null;
            
            const finalSetting = node.setting || node;

            const stageNameEn = finalSetting.coopStage?.name || "Unknown";
            const bossNameEn = finalSetting.boss?.name || node.__splatoon3ink_king_salmonid_guess || "Unknown";
            
            // 3. 安全提取武器
            let weaponsZh = ["未知", "未知", "未知", "未知"];
            if (finalSetting.weapons && Array.isArray(finalSetting.weapons)) {
                weaponsZh = finalSetting.weapons.map(w => resolveWeaponName(w, weaponDict));
            }

            return {
                no: "", 
                Start_time: formatToUTC8(node.startTime),
                End_time: formatToUTC8(node.endTime),
                Duration: getDuration(node.startTime, node.endTime),
                Is_Big_Run: isBigRun,
                Stage: stageDict[stageNameEn] || stageNameEn,
                King_Salmonid: bossDict[bossNameEn] || bossNameEn,
                Weapon: weaponsZh
            };
        };

        let totalNewRegular = 0;
        let totalNewBigRun = 0;
        let totalNewEggstra = 0;

        // ========== 1. 处理 Regular（常规场次）==========
        if (coopGroupingSchedule.regularSchedules?.nodes) {
            coopGroupingSchedule.regularSchedules.nodes.forEach(node => {
                const item = parseNode(node, "false");
                if (item) fetchedSchedules.push(item);
            });
        }

        const newRegularItems = fetchedSchedules.filter(item => {
            return new Date(item.Start_time).getTime() > lastRegularMs;
        });

        if (newRegularItems.length > 0) {
            newRegularItems.sort((a, b) => new Date(a.Start_time) - new Date(b.Start_time));
            newRegularItems.forEach(item => {
                lastNo++;
                item.no = String(lastNo);
                localData.schedule.push(item);
            });
            totalNewRegular = newRegularItems.length;
            console.log(`常规场次：新增 ${totalNewRegular} 条。`);
        } else {
            console.log('常规场次：没有发现比本地更新的场次。');
        }

        // ========== 2. 处理 Big Run ==========
        const bigRunLoad = loadJson(BIGRUN_FILE);
        let bigRunData = null;
        if (bigRunLoad.ok) {
            bigRunData = bigRunLoad.data || { bigrun: [] };
            if (!Array.isArray(bigRunData.bigrun)) bigRunData.bigrun = [];
        } else {
            console.log('Big Run：history_bigrun.json 已损坏，本次跳过 Big Run 历史更新（不影响常规场次）。');
        }
        let bigRunChanged = false;
        const nextBigRunNo = () => String(Math.max(
            0, ...bigRunData.bigrun.map(x => parseInt(x.no) || 0)) + 1);

        // 2a. API 中的新 Big Run：同时写入 coop_schedule 与 history_bigrun
        const newBigRunItems = [];
        if (bigRunData && coopGroupingSchedule.bigRunSchedules?.nodes && coopGroupingSchedule.bigRunSchedules.nodes.length > 0) {
            coopGroupingSchedule.bigRunSchedules.nodes.forEach(node => {
                const item = parseNode(node, "true");
                if (item && new Date(item.Start_time).getTime() > lastBigRunMs) {
                    newBigRunItems.push(item);
                }
            });

            if (newBigRunItems.length > 0) {
                newBigRunItems.sort((a, b) => new Date(a.Start_time) - new Date(b.Start_time));
                newBigRunItems.forEach(item => {
                    if (bigRunData.bigrun.some(x => x.Start_time === item.Start_time)) return;
                    // 写入 coop_schedule.json
                    lastNo++;
                    item.no = String(lastNo);
                    item.Duration = "48";
                    localData.schedule.push(item);

                    // 写入 history_bigrun.json：金银铜固定 135/110/85，旧条目不在本循环内
                    bigRunData.bigrun.push({
                        no: nextBigRunNo(),
                        Start_time: item.Start_time,
                        End_time: item.End_time,
                        Duration: "48",
                        Is_Big_Run: "true",
                        Stage: item.Stage,
                        King_Salmonid: item.King_Salmonid,
                        Weapon: item.Weapon,
                        Gold: 135,
                        Silver: 110,
                        Bronze: 85
                    });
                    bigRunChanged = true;
                    totalNewBigRun++;
                });
                console.log(`Big Run：API 新增 ${totalNewBigRun} 条。`);
            } else {
                console.log('Big Run：API 中没有比本地更新的场次。');
            }
        } else if (!coopGroupingSchedule.bigRunSchedules?.nodes) {
            console.log('Big Run：API 中无数据，跳过 API 新增。');
        }

        // 2b. 用 coop_schedule 补全 history_bigrun 缺失的场次。
        // 只补充新场次，已有条目的金银铜与其他字段保持原值，绝不替换旧数据。
        if (bigRunData) {
            const backfilled = backfillBigRunHistory(localData, bigRunData);
            if (backfilled > 0) {
                bigRunChanged = true;
                totalNewBigRun += backfilled;
                console.log(`Big Run：从 coop_schedule 补全 ${backfilled} 条历史记录。`);
            }
        }

        if (bigRunData && bigRunChanged) {
            fs.writeFileSync(BIGRUN_FILE, JSON.stringify(bigRunData, null, 4), 'utf-8');
            console.log(`Big Run：history_bigrun 已更新，共 ${bigRunData.bigrun.length} 条。`);
        }

        // ========== 3. 处理 Team Contest（团队竞赛 / Eggstra Work）==========
        // 与 Big Run 相同：只按 Start_time 补缺，不改已有条目的任何字段；
        // 新条目的金银铜留空，因为每期团队打工的奖牌线不同。
        const eggstraLoad = loadJson(EGGSTRA_FILE);
        if (!eggstraLoad.ok) {
            console.log('Team Contest：history_EggstraWork.json 已损坏，本次跳过更新。');
        } else {
            const eggstraData = eggstraLoad.data || { eggstrawork: [] };
            if (!Array.isArray(eggstraData.eggstrawork)) eggstraData.eggstrawork = [];

            const newEggstraItems = [];
            if (coopGroupingSchedule.teamContestSchedules?.nodes && coopGroupingSchedule.teamContestSchedules.nodes.length > 0) {
                coopGroupingSchedule.teamContestSchedules.nodes.forEach(node => {
                    if (!node || !node.startTime || !node.endTime) return;
                    const finalSetting = node.setting || node;
                    const stageNameEn = finalSetting.coopStage?.name || "Unknown";

                    let weaponsZh = ["未知", "未知", "未知", "未知"];
                    if (finalSetting.weapons && Array.isArray(finalSetting.weapons)) {
                        weaponsZh = finalSetting.weapons.map(w => resolveWeaponName(w, weaponDict));
                    }

                    newEggstraItems.push({
                        Start_time: formatToUTC8(node.startTime),
                        End_time: formatToUTC8(node.endTime),
                        Stage: stageDict[stageNameEn] || stageNameEn,
                        Weapon: weaponsZh
                    });
                });
            }

            if (newEggstraItems.length > 0) {
                newEggstraItems.sort((a, b) => new Date(a.Start_time) - new Date(b.Start_time));
                const added = appendEggstraItems(eggstraData, newEggstraItems);
                if (added > 0) {
                    fs.writeFileSync(EGGSTRA_FILE, JSON.stringify(eggstraData, null, 4), 'utf-8');
                    totalNewEggstra = added;
                    console.log(`Team Contest：新增 ${added} 条（已更新 history_EggstraWork），共 ${eggstraData.eggstrawork.length} 条。`);
                } else {
                    console.log('Team Contest：API 中的场次都已在历史记录中，没有新增。');
                }
            } else {
                console.log('Team Contest：API 中无数据，跳过。');
            }
        }

        // ========== 写入 coop_schedule.json ==========
        if (totalNewRegular > 0 || totalNewBigRun > 0) {
            fs.writeFileSync(SCHEDULE_FILE, JSON.stringify(localData, null, 4), 'utf-8');
        }

        // ========== 汇总 ==========
        const totalNew = totalNewRegular + totalNewBigRun + totalNewEggstra;
        if (totalNew === 0) {
            console.log('汇总：所有类型均无新场次，未进行任何更新。');
        } else {
            console.log(`汇总：成功更新！常规 +${totalNewRegular}，Big Run +${totalNewBigRun}，Team Contest +${totalNewEggstra}。coop_schedule 总计: ${localData.schedule.length}`);
        }

    } catch (error) {
        console.error('更新过程中发生严重错误:');
        console.error(error);
    }
}

if (require.main === module) {
    updateSchedules();
}

module.exports = { backfillBigRunHistory, appendEggstraItems };
