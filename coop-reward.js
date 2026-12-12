/**
 * 鲑鱼跑扭蛋（熊先生奖励进度条）预测
 *
 * 算法来源：splat3seedchecker 线上 bundle（static/js/main.*.js）的逆向结果，
 * 奖励配置来自 Leanny/splat3 的 spl__CoopRewardConfig（12.0.0，与 11.1.0 内容一致）。
 *
 * 两套随机数混用：
 *   - sead::Random（xorshift128）决定奖励类型、稀有度与每格的 random
 *   - xorshift32 从 random 推出技能
 */
(function () {
    'use strict';

    /* ---------- murmur3 x86 32bit（与 data/seedkey.js 同源） ---------- */
    function murmur3_32(str, seed) {
        seed = seed >>> 0 || 0;
        var c1 = 0xcc9e2d51, c2 = 0x1b873593;
        var h1 = seed;
        var bytes = [];
        for (var i = 0; i < str.length; i++) {
            var c = str.charCodeAt(i);
            if (c < 0x80) bytes.push(c);
            else if (c < 0x800) {
                bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
            } else {
                bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
            }
        }
        var len = bytes.length;
        var roundedEnd = len & ~3;
        for (var j = 0; j < roundedEnd; j += 4) {
            var k1 = bytes[j] | (bytes[j + 1] << 8) | (bytes[j + 2] << 16) | (bytes[j + 3] << 24);
            k1 = Math.imul(k1, c1);
            k1 = (k1 << 15) | (k1 >>> 17);
            k1 = Math.imul(k1, c2);
            h1 ^= k1;
            h1 = (h1 << 13) | (h1 >>> 19);
            h1 = (Math.imul(h1, 5) + 0xe6546b64) | 0;
        }
        var k2 = 0;
        var tail = len & 3;
        if (tail === 3) k2 ^= bytes[roundedEnd + 2] << 16;
        if (tail >= 2) k2 ^= bytes[roundedEnd + 1] << 8;
        if (tail >= 1) {
            k2 ^= bytes[roundedEnd];
            k2 = Math.imul(k2, c1);
            k2 = (k2 << 15) | (k2 >>> 17);
            k2 = Math.imul(k2, c2);
            h1 ^= k2;
        }
        h1 ^= len;
        h1 ^= h1 >>> 16;
        h1 = Math.imul(h1, 0x85ebca6b);
        h1 ^= h1 >>> 13;
        h1 = Math.imul(h1, 0xc2b2ae35);
        h1 ^= h1 >>> 16;
        return h1 >>> 0;
    }

    /* ---------- xorshift32（技能推进） ---------- */
    function xs32(e) {
        e ^= e << 13;
        e ^= e >>> 17;
        e ^= e << 5;
        return e >>> 0;
    }

    /* ---------- 混淆函数（SeadRandom 双参数构造用） ---------- */
    function mix(e) {
        return (1406077 * ((1289 * e) & 0xFFFFFFFF) & 0xFFFFFFFF) >>> 0;
    }

    /* ---------- sead::Random（xorshift128） ---------- */
    function SeadRandom(x, y, z, w) {
        if (y === undefined) {
            // 单参数：4 个 murmur3 哈希铺满状态（本模块未使用，保留以对齐实现）
            this.x = murmur3_32(String(x) + '_0') >>> 0;
            this.y = murmur3_32(String(x) + '_1') >>> 0;
            this.z = murmur3_32(String(x) + '_2') >>> 0;
            this.w = murmur3_32(String(x) + '_3') >>> 0;
        } else if (z === undefined) {
            // 双参数：用混淆函数从 x 推出四个状态
            this.x = ((mix(x ^ (x >>> 30)) + 1) & 0xFFFFFFFF) >>> 0;
            this.y = ((mix(this.x ^ (this.x >>> 30)) + 2) & 0xFFFFFFFF) >>> 0;
            this.z = ((mix(this.y ^ (this.y >>> 30)) + 3) & 0xFFFFFFFF) >>> 0;
            this.w = ((mix(this.z ^ (this.z >>> 30)) + 4) & 0xFFFFFFFF) >>> 0;
        } else {
            this.x = x >>> 0;
            this.y = y >>> 0;
            this.z = z >>> 0;
            this.w = w >>> 0;
        }
    }

    SeadRandom.prototype.get_u32 = function () {
        var e = this.x ^ (this.x << 11);
        this.x = this.y >>> 0;
        this.y = this.z >>> 0;
        this.z = this.w >>> 0;
        this.w ^= (this.w >>> 19) ^ e ^ (e >>> 8);
        return this.w >>> 0;
    };

    SeadRandom.prototype.get_rand_int = function (min, max) {
        return min + Math.trunc((max - min) * this.get_u32() / 4294967296);
    };

    /* ---------- 常量（顺序不可改动） ---------- */
    var TYPES = [
        'None', 'Unknown', 'Money', 'Food', 'Drink', 'GearSkillChip',
        'GearRandom', 'GearMonthly', 'UrokoSilver', 'UrokoGold', 'UrokoRandom'
    ];
    var RARITY = ['None', 'Unknown', 'Common', 'Rare', 'VeryRare', 'SuperRare'];
    var ABILITY = [
        'MainInk_Save', 'SubInk_Save', 'InkRecovery_Up', 'HumanMove_Up',
        'SquidMove_Up', 'SpecialIncrease_Up', 'RespawnSpecialGauge_Save',
        'SpecialSpec_Up', 'RespawnTime_Save', 'JumpTime_Save', 'SubSpec_Up',
        'OpInkEffect_Reduction', 'SubEffect_Reduction', 'Action_Up'
    ];
    var METER_LIMIT = 487; // bundle 中 RepeatNum=0 的展开格数上限

    function getRarityWeight(config, typeName, rarityName) {
        var table = config.RarityWeight[typeName];
        if (!table || !table.Weight) return 0;
        return table.Weight[rarityName] || 0;
    }

    /* ---------- 种子解析（gear JSON → NPLN ID） ---------- */
    var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

    function b64decode(s) {
        s = String(s || '').replace(/[^A-Za-z0-9+/=]/g, '');
        var out = [];
        var buf = 0, bits = 0;
        for (var i = 0; i < s.length; i++) {
            var ch = s.charAt(i);
            if (ch === '=') break;
            var v = B64.indexOf(ch);
            if (v < 0) continue;
            buf = (buf << 6) | v;
            bits += 6;
            if (bits >= 8) {
                bits -= 8;
                out.push((buf >> bits) & 0xff);
            }
        }
        return out;
    }

    // UserKey + H → NPLN ID；H 不匹配时返回 null
    function decodeSeedKey(userKey, h) {
        var raw = b64decode(userKey);
        if (!raw.length) return null;
        var lo = (h >>> 0) & 0xff;
        var id = '';
        for (var i = 0; i < raw.length; i++) {
            id += String.fromCharCode(raw[i] ^ lo);
        }
        id = id.replace(/\u0000+$/, '');
        if (murmur3_32(id, 0) !== (h >>> 0)) return null;
        return id;
    }

    // 在 gear json 中查找 { key, h }（兼容 nxapi 导出与常见别名）
    function findSeedKeyPair(obj, depth) {
        if (!obj || typeof obj !== 'object' || (depth || 0) > 3) return null;
        var key = obj.key || obj.UserKey || obj.userKey || obj.userkey;
        var h = obj.h;
        if (h === undefined || h === null) h = obj.H;
        if (typeof key === 'string' && key.length >= 8 && h !== undefined && h !== null) {
            var hv = typeof h === 'string' ? (h.slice(0, 2).toLowerCase() === '0x' ? parseInt(h, 16) : parseInt(h, 10)) : h;
            if (isFinite(hv)) return { key: key, h: hv >>> 0 };
        }
        for (var k in obj) {
            if (!Object.prototype.hasOwnProperty.call(obj, k)) continue;
            var found = findSeedKeyPair(obj[k], (depth || 0) + 1);
            if (found) return found;
        }
        return null;
    }

    // 从 gear json 解析 NPLN ID，返回 { ok, nplnId } 或 { ok:false, error }
    function decodeFromGearJson(json) {
        var pair = findSeedKeyPair(json, 0);
        if (!pair) return { ok: false, error: 'no-key' };
        var id = decodeSeedKey(pair.key, pair.h);
        if (!id) return { ok: false, error: 'mismatch' };
        return { ok: true, nplnId: id, userKey: pair.key, h: pair.h };
    }

    /* ---------- 班次 key：UTC "YYYYMMDDHH" ---------- */
    function shiftKeyFromDate(date) {
        if (!date) return '';
        var p = function (n) { return String(n).padStart(2, '0'); };
        return String(date.getUTCFullYear()) + p(date.getUTCMonth() + 1) + p(date.getUTCDate()) + p(date.getUTCHours());
    }

    // ISO 字符串（sr_gear.json 的键）→ 同格式 key
    function shiftKeyFromIso(iso) {
        var d = new Date(iso);
        return isNaN(d.getTime()) ? '' : shiftKeyFromDate(d);
    }

    // 找到 <= 班次 key 的最近一条当月装备数据（sr_gear.json）
    function getGearSetForShift(gearSets, shiftKey) {
        if (!gearSets) return null;
        var keys = Object.keys(gearSets).sort();
        var picked = null;
        for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            var key = k.indexOf(':') >= 0 ? shiftKeyFromIso(k) : k;
            if (key && key <= shiftKey) picked = gearSets[k];
        }
        return picked;
    }

    /* ---------- 奖励进度条展开 ---------- */
    // 同一 KumaScale 在配置里可能被多段覆盖（例如团队打工的 Limited 表），
    // 按展开顺序后者覆盖前者，保证表格里一格只有一条结果。
    function expandMeter(meter) {
        var map = new Map();
        var base = (meter && (meter.ElementArray || meter.d)) || [];
        for (var i = 0; i < base.length; i++) {
            map.set(base[i].KumaScale, {
                KumaScale: base[i].KumaScale,
                RewardMeterElementType: base[i].RewardMeterElementType
            });
        }
        var repeats = (meter && (meter.RepearElementArray || meter.t)) || [];
        for (var j = 0; j < repeats.length; j++) {
            var seg = repeats[j];
            var n = seg.RepeatNum > 0 ? seg.RepeatNum : METER_LIMIT;
            for (var r = 0; r < n; r++) {
                var kumaScale = seg.StartKumaScale + r * seg.KumaScaleSpan;
                map.set(kumaScale, {
                    KumaScale: kumaScale,
                    RewardMeterElementType: seg.RewardMeterElementType
                });
            }
        }
        var list = Array.from(map.values());
        list.sort(function (a, b) { return a.KumaScale - b.KumaScale; });
        return list;
    }

    function getMeterForMode(config, mode) {
        if (mode === 'CoopBigRun') return expandMeter(config.RewardMeterBigRun);
        if (mode === 'CoopTeamContest') return expandMeter(config.RewardMeterLimited);
        return expandMeter(config.RewardMeterNomal);
    }

    /* ---------- 抽取 ---------- */
    function pickTypeIndex(rng, config) {
        var weights = TYPES.map(function (t) { return config.RandomWeight[t] || 0; });
        var chosen = 0, cum = 0;
        for (var i = 0; i < TYPES.length; i++) {
            if (weights[i] > 0) {
                cum += weights[i];
                var r = rng.get_rand_int(0, cum);
                if (weights[i] > r) chosen = i;
            }
        }
        return chosen;
    }

    function pickRarityIndex(rng, typeName, config) {
        var table = config.RarityWeight[typeName];
        var weightObj = (table && table.Weight) || {};
        var chosen = 0, cum = 0;
        for (var i = 0; i < RARITY.length; i++) {
            var w = weightObj[RARITY[i]] || 0;
            if (w > 0) {
                cum += w;
                var r = rng.get_rand_int(0, cum);
                if (w > r) chosen = i;
            }
        }
        return chosen;
    }

    function findCapsule(capsules, typeName, rarityName) {
        for (var i = 0; i < capsules.length; i++) {
            if (capsules[i].CapsuleType === typeName && capsules[i].CapsuleRarity === rarityName) return capsules[i];
        }
        return null;
    }

    /* ---------- 由 random 推出奖励内容 ---------- */
    function buildReward(typeName, rarityIndex, random, config, gearImage) {
        var rarityName = RARITY[rarityIndex];
        var capsule = findCapsule(config.CapsuleInside, typeName, rarityName);

        if (!capsule) {
            // 装备类（GearMonthly / GearRandom / UsedGearCapsule）不在 CapsuleInside 中
            if (typeName === 'GearMonthly' || typeName === 'GearRandom') {
                var skills = [];
                var r = xs32(random);
                skills.push({ id: ABILITY[(r % 28) >>> 1], main: true });
                for (var i = 2; i <= rarityIndex; i++) {
                    r = xs32(r);
                    skills.push({ id: ABILITY[(r % 28) >>> 1], main: false });
                }
                return { kind: 'gear', type: typeName, skills: skills, gearImage: gearImage || null };
            }
            return { kind: 'none' };
        }

        if (capsule.IsMoney) {
            return { kind: 'money', amount: capsule.Value };
        }
        if (typeName === 'Money') {
            return { kind: 'money', amount: capsule.Value };
        }
        if (typeName === 'Food') {
            return { kind: 'ticket', ticket: capsule.Ticket, amount: capsule.Value };
        }
        if (typeName === 'Drink') {
            var drinkSkills = [];
            var o = random;
            for (var d = 0; d < capsule.Value; d++) {
                o = xs32(o);
                drinkSkills.push(ABILITY[o % 14]);
            }
            return { kind: 'drink', skills: drinkSkills };
        }
        if (typeName === 'GearSkillChip') {
            return { kind: 'chunk', skill: ABILITY[xs32(random) % 14], amount: capsule.Value };
        }
        if (typeName === 'UrokoSilver' || typeName === 'UrokoGold' || typeName === 'UrokoRandom') {
            return { kind: 'scale', color: capsule.Uroko, amount: capsule.Value };
        }
        return { kind: 'none' };
    }

    /**
     * 计算一个班次的奖励序列
     * @param {Object} opts
     *   config      奖励配置（spl__CoopRewardConfig）
     *   gearSets    sr_gear.json（用于复现装备扭蛋的随机数消耗）
     *   nplnId      NPLN ID（u- 开头）
     *   shiftKey    "YYYYMMDDHH"（UTC）
     *   mode        Coop / CoopBigRun / CoopTeamContest
     *   fromKumaScale 起始格（默认 1）
     *   count       条数（默认 24）
     */
    function calculateRewards(opts) {
        var config = opts.config;
        var nplnId = opts.nplnId;
        var shiftKey = opts.shiftKey;
        var mode = opts.mode || 'Coop';
        var from = opts.fromKumaScale || 1;
        var count = opts.count || 24;

        var meter = getMeterForMode(config, mode).filter(function (m) { return m.KumaScale >= from; });
        var gearSet = getGearSetForShift(opts.gearSets, shiftKey);

        var baseRng = new SeadRandom(
            murmur3_32(mode + '_0_' + nplnId + '_' + shiftKey) >>> 0,
            murmur3_32(mode + '_1_' + nplnId + '_' + shiftKey) >>> 0,
            murmur3_32(mode + '_2_' + nplnId + '_' + shiftKey) >>> 0,
            murmur3_32(mode + '_3_' + nplnId + '_' + shiftKey) >>> 0
        );
        var base = baseRng.get_u32();

        var results = [];
        var limit = Math.min(count, meter.length);
        for (var t = 0; t < limit; t++) {
            var cell = meter[t];
            var rng = new SeadRandom(((base * cell.KumaScale) & 0xFFFFFFFF) >>> 0, 0);

            var typeIndex;
            var elementType = cell.RewardMeterElementType;
            if (elementType === 'MonthlyGear') typeIndex = 7;
            else if (elementType === 'UsedGearCapsule') typeIndex = 6;
            else if (elementType === 'UrokoSilver') typeIndex = 8;
            else if (elementType === 'UrokoGold') typeIndex = 9;
            else if (elementType === 'UrokoRandom') typeIndex = 10;
            else typeIndex = pickTypeIndex(rng, config);

            // 装备相关：记录本次开出的装备图片
            // GearMonthly = 本场次指定装备（当月装备），GearRandom/UsedGearCapsule = 随机装备
            var gearImage = null;
            if (typeIndex === 7) {
                gearImage = (gearSet && gearSet.current) || null;
            } else if (typeIndex === 6) {
                var past = (gearSet && Array.isArray(gearSet.past)) ? gearSet.past : [];
                var picked = 0;
                for (var a = 0; a < past.length; a++) {
                    if (rng.get_rand_int(0, a + 1) === 0) picked = a;
                }
                gearImage = past.length ? past[picked] : null;
            }

            var rarityIndex;
            if (elementType === 'RandomHit') {
                rarityIndex = 4; // VeryRare
            } else {
                rarityIndex = pickRarityIndex(rng, TYPES[typeIndex], config);
            }

            var random = rng.get_u32();
            var reward = buildReward(TYPES[typeIndex], rarityIndex, random, config, gearImage);

            results.push({
                kumaScale: cell.KumaScale,
                round: cell.KumaScale - from + 1,
                type: TYPES[typeIndex],
                rarity: RARITY[rarityIndex],
                rarityWeight: getRarityWeight(config, TYPES[typeIndex], RARITY[rarityIndex]),
                reward: reward
            });
        }
        return results;
    }

    /**
     * 计算达到目标所需的最少局数
     * KumaScale = 熊先生点数 / 100：1-12 格对应 1200 点内每 100 点一个奖励，
     * 之后每 200/400 点一个奖励。每局获得点数取决于表现，这里用固定估算值。
     * goals: { money, drink, chunk }（0 表示不要求）
     * pointsPerRound: 每局获得的熊先生点数（默认 200）
     * startPoints: 当前已累计的熊先生点数（默认 0）
     */
    function minimumRounds(opts) {
        var goals = opts.goals || {};
        var pointsPerRound = opts.pointsPerRound > 0 ? opts.pointsPerRound : 200;
        var startPoints = opts.startPoints > 0 ? opts.startPoints : 0;
        var step = pointsPerRound / 100;

        var rewards = calculateRewards({
            config: opts.config,
            gearSets: opts.gearSets,
            nplnId: opts.nplnId,
            shiftKey: opts.shiftKey,
            mode: opts.mode,
            fromKumaScale: 1,
            count: METER_LIMIT
        });

        var money = 0, drink = 0, chunk = 0;
        var index = 0;
        var pos = startPoints / 100;
        var EPS = 1e-9;
        // 已经达到的格不再计入（当前进度之前的奖励已经领过）
        while (index < rewards.length && rewards[index].kumaScale <= pos + EPS) index++;

        var maxRounds = 2000;
        for (var round = 1; round <= maxRounds; round++) {
            pos += step;
            var collected = null;
            while (index < rewards.length && rewards[index].kumaScale <= pos + EPS) {
                var r = rewards[index++];
                collected = r;
                if (!r.reward) continue;
                if (r.reward.kind === 'money') money += r.reward.amount;
                else if (r.reward.kind === 'drink') drink += 1;
                else if (r.reward.kind === 'chunk') chunk += r.reward.amount;
            }
            if (collected &&
                money >= (goals.money || 0) &&
                drink >= (goals.drink || 0) &&
                chunk >= (goals.chunk || 0)) {
                return {
                    rounds: round,
                    kumaScale: collected.kumaScale,
                    points: Math.round(pos * 100),
                    totals: { money: money, drink: drink, chunk: chunk }
                };
            }
            if (index >= rewards.length) break;
        }
        return { rounds: null, totals: { money: money, drink: drink, chunk: chunk } };
    }

    /**
     * 单个奖励的期望产出（按 RandomWeight / RarityWeight / CapsuleInside 求期望）。
     * 只统计随机奖励格；装备格不产出金钱/饮料券/碎片。
     */
    /* ---------- 期望产出（按常规场次，支持不同截止分数） ---------- */
    function emptyYield() {
        return {
            money: 0, drink: 0, food: 0, scale: 0,
            scaleGold: 0, scaleSilver: 0, scaleBronze: 0,
            chunk: 0, gear: 0
        };
    }

    function addYield(target, source) {
        target.money += source.money || 0;
        target.drink += source.drink || 0;
        target.food += source.food || 0;
        target.scale += source.scale || 0;
        target.scaleGold += source.scaleGold || 0;
        target.scaleSilver += source.scaleSilver || 0;
        target.scaleBronze += source.scaleBronze || 0;
        target.chunk += source.chunk || 0;
        target.gear += source.gear || 0;
        return target;
    }

    /**
     * 单个「随机类型」扭蛋的期望产出。
     * 类型按 RandomWeight 抽，稀有度按 RarityWeight 抽；
     * fixedRarityIndex 不为空时（RandomHit）稀有度固定。
     * 装备扭蛋按「重复装备拆成技能碎片」估算：每个副技能孔 1 个碎片。
     */
    function expectedRandomCell(config, fixedRarityIndex) {
        var out = emptyYield();
        var typeWeights = TYPES.map(function (t) { return config.RandomWeight[t] || 0; });
        var typeTotal = typeWeights.reduce(function (a, b) { return a + b; }, 0);
        if (typeTotal <= 0) return out;

        for (var i = 0; i < TYPES.length; i++) {
            var typeName = TYPES[i];
            var typeWeight = typeWeights[i];
            if (typeWeight <= 0) continue;
            var pType = typeWeight / typeTotal;

            var weightObj = (config.RarityWeight[typeName] && config.RarityWeight[typeName].Weight) || {};
            var rarityTotal = RARITY.reduce(function (sum, r) { return sum + (weightObj[r] || 0); }, 0);

            for (var j = 0; j < RARITY.length; j++) {
                var rarityName = RARITY[j];
                var rarityWeight = weightObj[rarityName] || 0;
                var pRarity;
                if (fixedRarityIndex !== null && fixedRarityIndex !== undefined) {
                    if (j !== fixedRarityIndex) continue;
                    pRarity = 1;
                } else {
                    if (rarityTotal <= 0 || rarityWeight <= 0) continue;
                    pRarity = rarityWeight / rarityTotal;
                }
                var p = pType * pRarity;

                if (typeName === 'GearMonthly' || typeName === 'GearRandom') {
                    // 装备扭蛋：副技能孔数 = 稀有度索引 - 1（Common 1 / Rare 2 / VeryRare 3）
                    var holes = j - 1;
                    if (holes > 0) out.chunk += p * holes;
                    out.gear += p;
                    continue;
                }

                var capsule = findCapsule(config.CapsuleInside, typeName, rarityName);
                if (!capsule) continue;
                if (capsule.IsMoney) out.money += p * capsule.Value;
                if (typeName === 'Drink' && !capsule.IsMoney) out.drink += p * capsule.Value;
                if (typeName === 'Food' && !capsule.IsMoney) out.food += p * capsule.Value;
                if (typeName === 'GearSkillChip' && !capsule.IsMoney) out.chunk += p * capsule.Value;
            }
        }
        return out;
    }

    // 固定装备格（MonthlyGear / UsedGearCapsule）的期望产出
    function expectedGearCell(config, typeName) {
        var key = typeName === 'MonthlyGear' ? 'GearMonthly' : 'GearRandom';
        var weightObj = (config.RarityWeight[key] && config.RarityWeight[key].Weight) || {};
        var rarityTotal = RARITY.reduce(function (sum, r) { return sum + (weightObj[r] || 0); }, 0);
        var out = emptyYield();
        if (rarityTotal <= 0) return out;
        for (var j = 0; j < RARITY.length; j++) {
            var w = weightObj[RARITY[j]] || 0;
            if (w <= 0) continue;
            var p = w / rarityTotal;
            var holes = j - 1;
            if (holes > 0) out.chunk += p * holes;
            out.gear += p;
        }
        return out;
    }

    // 固定类型鳞片格（UrokoSilver / UrokoGold / UrokoRandom）的期望数量
    function expectedUrokoCell(config, typeName) {
        var out = emptyYield();
        var weightObj = (config.RarityWeight[typeName] && config.RarityWeight[typeName].Weight) || {};
        var rarityTotal = RARITY.reduce(function (sum, r) { return sum + (weightObj[r] || 0); }, 0);
        if (rarityTotal <= 0) return out;
        for (var j = 0; j < RARITY.length; j++) {
            var w = weightObj[RARITY[j]] || 0;
            if (w <= 0) continue;
            var capsule = findCapsule(config.CapsuleInside, typeName, RARITY[j]);
            if (!capsule) continue;
            var amount = (w / rarityTotal) * capsule.Value;
            out.scale += amount;
            if (capsule.Uroko === 'Gold') out.scaleGold += amount;
            else if (capsule.Uroko === 'Silver') out.scaleSilver += amount;
            else if (capsule.Uroko === 'Bronze') out.scaleBronze += amount;
        }
        return out;
    }

    function expectedCell(config, elementType) {
        if (elementType === 'MonthlyGear') return expectedGearCell(config, 'MonthlyGear');
        if (elementType === 'UsedGearCapsule') return expectedGearCell(config, 'UsedGearCapsule');
        if (elementType === 'UrokoSilver' || elementType === 'UrokoGold' || elementType === 'UrokoRandom') {
            return expectedUrokoCell(config, elementType);
        }
        if (elementType === 'RandomHit') return expectedRandomCell(config, 4);
        return expectedRandomCell(config, null);
    }

    /**
     * 到指定分数（含）为止的每场期望产出。
     * 普通场次：1200 = 小保底（12 个扭蛋），4000 = 大保底（26 个扭蛋）。
     */
    function expectedUpToScore(config, maxScore) {
        var meter = getMeterForMode(config, 'Coop').filter(function (m) { return m.KumaScale * 100 <= maxScore; });
        var out = emptyYield();
        for (var i = 0; i < meter.length; i++) {
            addYield(out, expectedCell(config, meter[i].RewardMeterElementType));
        }
        out.cells = meter.length;
        return out;
    }

    function expectedPerSession(config) {
        return expectedUpToScore(config, 1200);
    }

    /**
     * 单目标达标所需场次
     * kind: money / drink / food / scale / chunk
     */
    function sessionsFor(config, kind, goal, maxScore) {
        var per = expectedUpToScore(config, maxScore);
        var value = per[kind] || 0;
        if (value <= 0 || goal <= 0) {
            return { sessions: null, gacha: null, per: per, value: value };
        }
        var sessions = Math.ceil(goal / value);
        return {
            sessions: sessions,
            gacha: sessions * per.cells,
            per: per,
            value: value
        };
    }

    /**
     * 限制天数：计算每天需要打多少分才能在天数内获得目标碎片。
     * 按常规场次奖励表累计到 20000 分为止。
     */
    function dailyScoreFor(config, targetChunk, days) {
        var safeDays = Math.max(1, days || 1);
        var perDay = targetChunk / safeDays;
        var meter = getMeterForMode(config, 'Coop');
        var acc = emptyYield();
        for (var i = 0; i < meter.length; i++) {
            addYield(acc, expectedCell(config, meter[i].RewardMeterElementType));
            var score = meter[i].KumaScale * 100;
            if (score > 20000) break;
            if (acc.chunk >= perDay) {
                return {
                    score: score,
                    cells: i + 1,
                    perDay: perDay,
                    perDayChunk: acc.chunk
                };
            }
        }
        return { score: null, perDay: perDay };
    }

    window.CoopReward = {
        murmur3: murmur3_32,
        xs32: xs32,
        SeadRandom: SeadRandom,
        shiftKeyFromDate: shiftKeyFromDate,
        shiftKeyFromIso: shiftKeyFromIso,
        decodeFromGearJson: decodeFromGearJson,
        decodeSeedKey: decodeSeedKey,
        getGearSetForShift: getGearSetForShift,
        expandMeter: expandMeter,
        getMeterForMode: getMeterForMode,
        getRarityWeight: getRarityWeight,
        calculateRewards: calculateRewards,
        minimumRounds: minimumRounds,
        expectedCell: expectedCell,
        expectedPerSession: expectedPerSession,
        expectedUpToScore: expectedUpToScore,
        sessionsFor: sessionsFor,
        dailyScoreFor: dailyScoreFor,
        ABILITY: ABILITY,
        RARITY: RARITY,
        TYPES: TYPES,
        METER_LIMIT: METER_LIMIT
    };
})();
