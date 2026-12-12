/**
 * SalmonAnalysis3 - 主应用逻辑
 * Splatoon3 打工分析工具
 */

// ================================
// 全局数据存储
// ================================
const AppData = {
    weapons: {},        // 武器数据 (id -> weapon object)
    stages: {},         // 场地数据 (id -> stage object)
    bosses: {},         // Boss数据 (id -> boss object)
    schedules: [],      // 所有打工场次
    bigRuns: [],        // Big Run 历史
    eggstraWorks: [],   // Eggstra Work 历史
    customScores: null, // 用户自定义评分

    // 运行时缓存
    currentSchedule: null,   // 当前进行中的场次
    futureSchedules: [],     // 未来4场

    // 武器名称到ID的映射（用于匹配）
    weaponNameMap: new Map()
};

// ================================
// 随机散布背景
// ================================
const backgroundImages = [
    'images/background/Emi_Sti_Decoration_18.png',
    'images/background/Emi_Sti_Decoration_19.png',
    'images/background/Emi_Sti_Decoration_20.png',
    'images/background/Emi_Sti_Decoration_31.png',
    'images/background/Emi_Sti_Signboard_15.png',
    'images/background/Grf_Sti_Graffiti_20.png',
    'images/background/Grf_Sti_Graffiti_21.png',
    'images/background/Grf_Sti_Graffiti_22.png',
    'images/background/Grf_Sti_Graffiti_23.png',
    'images/background/Grf_Sti_Graffiti_24.png',
    'images/background/Grf_Sti_Graffiti_25.png',
    'images/background/Grf_Sti_Graffiti_26.png',
    'images/background/Grf_Sti_Graffiti_27.png',
    'images/background/Grf_Sti_Graffiti_28.png',
    'images/background/Grf_Sti_Graffiti_29.png',
    'images/background/Grf_Sti_Graffiti_30.png',
    'images/background/Grf_Sti_Graffiti_31.png',
    'images/background/Grf_Sti_Graffiti_32.png',
    'images/background/Grf_Sti_Graffiti_33.png',
    'images/background/Grf_Sti_Graffiti_34.png',
    'images/background/Grf_Sti_Graffiti_35.png',
    'images/background/Grf_Sti_Graffiti_36.png',
    'images/background/Grf_Sti_Graffiti_37.png',
    'images/background/Grf_Sti_Graffiti_38.png',
    'images/background/Grf_Sti_Graffiti_39.png',
    'images/background/Grf_Sti_Graffiti_40.png',
    'images/background/Grf_Sti_Graffiti_41.png',
    'images/background/Stc_Sti_Character_24.png',
    'images/background/Stc_Sti_Character_26.png',
    'images/background/Stc_Sti_Character_27.png',
    'images/background/Stc_Sti_Character_30.png',
    'images/background/Stc_Sti_Character_31.png',
    'images/background/Stc_Sti_Character_32.png',
    'images/background/Stc_Sti_Character_33.png',
    'images/background/Stc_Sti_Character_34.png',
    'images/background/Stc_Sti_Character_35.png',
    'images/background/Stc_Sti_Character_36.png',
    'images/background/Stc_Sti_Character_37.png',
    'images/background/Stc_Sti_Character_38.png',
    'images/background/Stc_Sti_Character_39.png',
    'images/background/Stc_Sti_Character_40.png',
    'images/background/Stc_Sti_Character_41.png',
    'images/background/Stc_Sti_Character_42.png',
    'images/background/Stc_Sti_Character_43.png',
    'images/background/Stc_Sti_Signboard_00.png',
    'images/background/Stc_Sti_Signboard_01.png',
    'images/background/Stc_Sti_Signboard_02.png',
    'images/background/Stc_Sti_Signboard_03.png',
    'images/background/Stc_Sti_Signboard_04.png',
    'images/background/Stc_Sti_Signboard_05.png',
    'images/background/Stc_Sti_Signboard_06.png',
    'images/background/Stc_Sti_Signboard_07.png',
    'images/background/Stc_Sti_Signboard_08.png',
    'images/background/Stc_Sti_Signboard_09.png',
    'images/background/Stc_Sti_Signboard_10.png',
    'images/background/Stc_Sti_Signboard_13.png',
    'images/background/Stc_Sti_Signboard_14.png',
    'images/background/Stc_Sti_Signboard_16.png',
    'images/background/Stc_Sti_Signboard_17.png',
    'images/background/Stc_Sti_Signboard_18.png',
    'images/background/Stc_Sti_Signboard_19.png',
    'images/background/Stc_Sti_Signboard_20.png',
    'images/background/Stc_Sti_Signboard_21.png',
    'images/background/Stc_Sti_Signboard_22.png',
    'images/background/Stc_Sti_Signboard_26.png',
    'images/background/Stc_Sti_Signboard_27.png',
    'images/background/Stc_Sti_Signboard_28.png',
    'images/background/Stc_Sti_Signboard_29.png',
    'images/background/Stc_Sti_Signboard_30.png',
    'images/background/Stc_Sti_Signboard_31.png',
    'images/background/Stc_Sti_Signboard_32.png',
    'images/background/Stc_Sti_Signboard_33.png',
    'images/background/Stc_Sti_Signboard_34.png',
    'images/background/Stc_Sti_Signboard_35.png',
    'images/background/Stc_Sti_Signboard_36.png',
    'images/background/Stc_Sti_Signboard_37.png',
    'images/background/Stc_Sti_Signboard_38.png',
    'images/background/Stc_Sti_Signboard_39.png',
    'images/background/Stc_Sti_Signboard_40.png',
    'images/background/Stc_Sti_Signboard_41.png',
    'images/background/Stc_Sti_Signboard_42.png',
    'images/background/Stc_Sti_Signboard_43.png',
    'images/background/Stc_Sti_Signboard_44.png',
    'images/background/Stc_Sti_Signboard_46.png',
    'images/background/Stc_Sti_Signboard_51.png',
    'images/background/Stc_Sti_Signboard_54.png',
    'images/background/Stc_Sti_Signboard_55.png',
    'images/background/Stc_Sti_Signboard_56.png'
];

// 生成随机散布背景（密铺，完全不透明，深色融合）
function generateScatteredBackground() {
    const container = document.getElementById('scattered-bg');
    if (!container) return;

    // 清空现有内容
    container.innerHTML = '';

    // 密度：每1500px²一张图（约39x39区域）
    const screenArea = window.innerWidth * window.innerHeight;
    const imageCount = Math.floor(screenArea / 1500);

    // 生成随机位置（允许重叠）
    for (let i = 0; i < imageCount; i++) {
        const img = document.createElement('img');
        const randomImage = backgroundImages[Math.floor(Math.random() * backgroundImages.length)];
        img.src = randomImage;

        // 完全随机位置（允许重叠）
        const left = Math.random() * window.innerWidth;
        const top = Math.random() * window.innerHeight;

        // 随机旋转角度
        const rotate = Math.random() * 360;

        // 固定大小（90px，1.5倍）
        const size = 90;

        img.style.left = `${left}px`;
        img.style.top = `${top}px`;
        img.style.transform = `rotate(${rotate}deg)`;
        img.style.width = `${size}px`;

        container.appendChild(img);
    }
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 窗口大小改变时重新生成背景（防抖300ms）
window.addEventListener('resize', debounce(() => {
    generateScatteredBackground();
}, 300));

// ================================
// 多语言支持 (i18n)
// ================================
let i18nData = {};           // 语言数据
let currentLang = 'cn';      // 当前语言
let noticeData = null;       // 武器评分提示弹窗数据

// 加载语言文件
async function loadLanguageData() {
    try {
        const response = await fetch('./data/language.json');
        if (response.ok) {
            i18nData = await response.json();
            // 从 localStorage 读取用户设置的语言
            const savedLang = localStorage.getItem('salmon_language');
            if (savedLang && i18nData[savedLang]) {
                currentLang = savedLang;
            } else {
                // 没有保存的语言偏好时，检测浏览器语言
                currentLang = detectBrowserLanguage();
            }
            // 更新语言选择器
            const langSelector = document.getElementById('lang-selector');
            if (langSelector) {
                langSelector.value = currentLang;
            }
            // 设置 body 的语言 class，用于字体适配
            document.body.classList.remove('lang-cn', 'lang-us', 'lang-jp');
            document.body.classList.add(`lang-${currentLang}`);
            console.log('✅ 语言数据已加载:', currentLang);
        }
    } catch (error) {
        console.error('❌ 加载语言数据失败:', error);
    }
}

// 加载武器评分提示弹窗数据
async function loadNoticeData() {
    try {
        const response = await fetch('./data/notice.json');
        if (response.ok) {
            noticeData = await response.json();
            console.log('提示弹窗数据已加载');
        }
    } catch (error) {
        console.warn('加载提示弹窗数据失败，跳过弹窗:', error);
        noticeData = null;
    }
}

// 检查提示弹窗是否有内容
function hasNoticeContent() {
    if (!noticeData) return false;
    const langs = ['cn', 'us', 'jp'];
    return langs.some(lang => {
        const content = noticeData[lang];
        return content && (content.title || content.message);
    });
}

// 获取当前语言对应的提示内容
function getNoticeContent() {
    if (!noticeData) return null;
    // 中文页面 → 中文，日文 → 日语，其他 → 英文
    if (currentLang === 'cn') return noticeData.cn || noticeData.us;
    if (currentLang === 'jp') return noticeData.jp || noticeData.us;
    return noticeData.us || noticeData.cn;
}

// 显示武器评分提示弹窗
function showNoticeModal() {
    if (!hasNoticeContent()) return;
    const content = getNoticeContent();
    if (!content || !content.message) return;

    document.getElementById('notice-title').textContent = content.title || '';
    document.getElementById('notice-message').textContent = content.message;
    document.getElementById('notice-confirm-btn').textContent = content.button || 'OK';
    document.getElementById('notice-modal').style.display = 'flex';
}

// 关闭提示弹窗
function closeNoticeModal() {
    document.getElementById('notice-modal').style.display = 'none';
}
function getFontForCurrentLang() {
    switch (currentLang) {
        case 'us':
            return '"Helvetica Neue", Helvetica, Arial, sans-serif';
        case 'jp':
            return '"Hiragino Sans", "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif';
        case 'cn':
        default:
            return '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif';
    }
}

// 翻译函数
function t(key) {
    if (!i18nData[currentLang]) return key;

    const keys = key.split('.');
    let value = i18nData[currentLang];

    for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
            value = value[k];
        } else {
            // 如果找不到翻译，返回中文或key本身
            if (i18nData['cn'] && key !== '') {
                let cnValue = i18nData['cn'];
                for (const k2 of keys) {
                    if (cnValue && typeof cnValue === 'object' && k2 in cnValue) {
                        cnValue = cnValue[k2];
                    } else {
                        return key;
                    }
                }
                return cnValue || key;
            }
            return key;
        }
    }

    return value || key;
}

// 六维名称本地化：数据中的维度键固定为英文（Killing、Range…），
// 当前语言提供 weapons.dimensions 映射时显示对应译文，否则回退为原始键
function tDimension(key) {
    if (key === undefined || key === null) return '';
    const labels = i18nData[currentLang]?.weapons?.dimensions;
    if (labels && Object.prototype.hasOwnProperty.call(labels, key)) {
        return labels[key] || key;
    }
    return key;
}

// 检测浏览器语言
function detectBrowserLanguage() {
    const lang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (lang.startsWith('ja')) return 'jp';
    if (lang.startsWith('zh')) return 'cn';
    return 'us';
}

// 切换语言
function changeLanguage(lang) {
    if (!i18nData[lang]) {
        console.warn('不支持的语言:', lang);
        return;
    }

    currentLang = lang;
    localStorage.setItem('salmon_language', lang);

    // 更新 body 的语言 class，用于字体适配
    document.body.classList.remove('lang-cn', 'lang-us', 'lang-jp');
    document.body.classList.add(`lang-${lang}`);

    // 重新渲染所有页面
    const currentPage = document.querySelector('.page-content:not([style*="none"])')?.id;

    // 更新静态文本
    updateStaticText();

    // 重新初始化筛选器（更新选项的本地化显示）
    initFilters();

    // 重新渲染当前页面内容
    switch(currentPage) {
        case 'home':
            renderHome();
            break;
        case 'history':
            renderHistory();
            break;
        case 'stats':
            renderStats();
            break;
        case 'weapons':
            renderWeapons();
            break;
        case 'coopreward':
            renderCoopRewardPage();
            break;
    }

    // 如果在统计页，强制重新渲染图表以应用新字体
    if (currentPage === 'stats') {
        setTimeout(() => {
            renderBigRunTable();
            renderEggstraTable();
        }, 0);
    }

    console.log('🌐 语言已切换:', lang);
}

// 更新静态文本（导航栏等）
function updateStaticText() {
    // 更新所有带有 data-i18n 属性的元素
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key) {
            const translated = t(key);
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translated;
            } else {
                el.textContent = translated;
            }
        }
    });

    // 更新 placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) {
            el.placeholder = t(key);
        }
    });

    // 更新加载提示
    const loadingText = document.querySelector('.loading-content p');
    if (loadingText && !loadingText.getAttribute('data-i18n')) {
        loadingText.textContent = t('common.loading');
    }
}

// ================================
// 初始化
// ================================
document.addEventListener('DOMContentLoaded', init);

async function init() {
    console.log('🐟 SalmonAnalysis3 初始化中...');

    try {
        // 生成随机散布背景
        generateScatteredBackground();

        // 并行加载所有数据（包括语言数据和提示弹窗数据）
        await Promise.all([
            loadAllData(),
            loadLanguageData(),
            loadNoticeData(),
            loadCoopRewardData()
        ]);

        // 更新静态文本
        updateStaticText();

        // 加载用户自定义评分（来自上传的JSON文件）
        loadCustomScores();

        // 加载用户对武器评分的修改
        loadUserWeaponEdits();

        // 计算当前和未来场次
        calculateSchedules();
        
        // 初始化筛选器选项
        initFilters();
        
        // 隐藏加载动画
        hideLoading();
        
        // 渲染首页
        renderHome();

        // 显示武器评分提示弹窗（如果有内容）
        showNoticeModal();
        
        console.log('✅ 初始化完成！');
        console.log('数据概览:', {
            武器数: Object.keys(AppData.weapons).length,
            场地数: Object.keys(AppData.stages).length,
            Boss数: Object.keys(AppData.bosses).length,
            总场次数: AppData.schedules.length,
            BigRun数: AppData.bigRuns.length,
            EggstraWork数: AppData.eggstraWorks.length
        });
        
    } catch (error) {
        console.error('❌ 初始化失败:', error);
        showError('数据加载失败，请检查控制台获取详情');
    }
}

// ================================
// 数据加载
// ================================
async function loadAllData() {
    const [weaponsRes, stagesRes, bossesRes, schedulesRes, bigRunRes, eggstraRes] = await Promise.all([
        fetch('./data/weapon_data.json'),
        fetch('./data/stage_data.json'),
        fetch('./data/boss_data.json'),
        fetch('./data/coop_schedule.json'),
        fetch('./data/history_bigrun.json'),
        fetch('./data/history_EggstraWork.json')
    ]);
    
    // 检查响应状态
    const responses = [weaponsRes, stagesRes, bossesRes, schedulesRes, bigRunRes, eggstraRes];
    const names = ['weapon_data.json', 'stage_data.json', 'boss_data.json', 'coop_schedule.json', 'history_bigrun.json', 'history_EggstraWork.json'];
    
    responses.forEach((res, i) => {
        if (!res.ok) throw new Error(`加载 ${names[i]} 失败: ${res.status}`);
    });
    
    // 解析JSON
    const [weaponsJson, stagesJson, bossesJson, schedulesJson, bigRunJson, eggstraJson] = await Promise.all([
        weaponsRes.json(),
        stagesRes.json(),
        bossesRes.json(),
        schedulesRes.json(),
        bigRunRes.json(),
        eggstraRes.json()
    ]);
    
    // 存储数据
    AppData.weapons = weaponsJson.weapon || {};
    AppData.stages = stagesJson.stage || {};
    AppData.bosses = bossesJson.boss || {};
    AppData.schedules = schedulesJson.schedule || [];
    AppData.bigRuns = bigRunJson.bigrun || [];
    AppData.eggstraWorks = eggstraJson.eggstrawork || [];
    
    // 构建武器名称映射
    buildWeaponNameMap();
}

function buildWeaponNameMap() {
    // 建立武器中文名到武器对象的映射
    Object.values(AppData.weapons).forEach(weapon => {
        if (weapon.name_zh) {
            AppData.weaponNameMap.set(weapon.name_zh, weapon);
        }
        if (weapon.name_en) {
            AppData.weaponNameMap.set(weapon.name_en, weapon);
        }
        if (weapon.name_jp) {
            AppData.weaponNameMap.set(weapon.name_jp, weapon);
        }
    });
}

function loadCustomScores() {
    try {
        const saved = localStorage.getItem('salmon_custom_scores');
        if (saved) {
            AppData.customScores = JSON.parse(saved);
            console.log('✅ 已加载用户自定义评分');
            
            // 应用自定义评分到武器数据
            applyCustomScores();
        }
    } catch (e) {
        console.warn('加载自定义评分失败:', e);
    }
}

function applyCustomScores() {
    if (!AppData.customScores) return;
    
    Object.entries(AppData.customScores).forEach(([weaponId, rating]) => {
        if (AppData.weapons[weaponId]) {
            AppData.weapons[weaponId].rating = rating;
        }
    });
}

// ================================
// 时区处理
// ================================
// JSON 数据使用的基准时区（东八区）
const DATA_TIMEZONE = 'Asia/Shanghai';
const DATA_TIMEZONE_OFFSET = -8 * 60; // 东八区相对于 UTC 的分钟数（负值表示东时区）

// 获取用户本地时区与数据时区的时差（分钟）
function getTimezoneOffsetMinutes() {
    const now = new Date();
    // 用户本地时区偏移（分钟）
    const userOffset = now.getTimezoneOffset(); // 注意：正值表示西时区
    // 数据时区偏移（东八区 = -480 分钟）
    const dataOffset = DATA_TIMEZONE_OFFSET;
    // 返回需要调整的分钟数
    return userOffset - dataOffset;
}

// ================================
// 多语言名称获取
// ================================
// 获取场地本地化名称
function getStageLocalizedName(stageName) {
    const stage = Object.values(AppData.stages).find(s =>
        s.name_zh === stageName || s.name_en === stageName || s.name_jp === stageName || s.id === stageName
    );
    if (!stage) return stageName || t('common.unknown');

    switch (currentLang) {
        case 'us':
            return stage.name_en || stage.name_zh;
        case 'jp':
            return stage.name_jp || stage.name_zh;
        case 'cn':
        default:
            return stage.name_zh;
    }
}

// 获取场地图标
function getStageBadge(stageName) {
    const stage = Object.values(AppData.stages).find(s =>
        s.name_zh === stageName || s.name_en === stageName || s.name_jp === stageName || s.id === stageName
    );
    return stage?.imageBadge || null;
}

// 获取Boss本地化名称
function getBossLocalizedName(bossName) {
    const boss = Object.values(AppData.bosses).find(b =>
        b.name_zh === bossName || b.name_en === bossName || b.name_jp === bossName || b.id === bossName
    );
    if (!boss) return bossName || t('common.unknown');

    switch (currentLang) {
        case 'us':
            return boss.name_en || boss.name_zh;
        case 'jp':
            return boss.name_jp || boss.name_zh;
        case 'cn':
        default:
            return boss.name_zh;
    }
}

// 获取武器本地化名称
function getWeaponLocalizedName(weapon) {
    if (!weapon) return t('common.unknown');

    switch (currentLang) {
        case 'us':
            return weapon.name_en || weapon.name_zh;
        case 'jp':
            return weapon.name_jp || weapon.name_zh;
        case 'cn':
        default:
            return weapon.name_zh;
    }
}

// 将数据时间（东八区）转换为用户本地时间
function convertToLocalTime(date) {
    if (!date) return null;
    const offsetMinutes = getTimezoneOffsetMinutes();
    return new Date(date.getTime() - offsetMinutes * 60 * 1000);
}

// ================================
// 时间计算逻辑
// ================================
function calculateSchedules() {
    const now = new Date();

    // 将 schedule 的时间字符串转换为 Date 对象（并进行时区转换）
    const parsedSchedules = AppData.schedules.map(s => {
        // 先按东八区解析
        const startTimeCST = parseTimeString(s.Start_time);
        const endTimeCST = parseTimeString(s.End_time);

        // 转换为用户本地时间
        return {
            ...s,
            startTime: convertToLocalTime(startTimeCST),
            endTime: convertToLocalTime(endTimeCST),
            isBigRun: s.Is_Big_Run === 'true'
        };
    });
    
    // 找到当前进行中的场次
    AppData.currentSchedule = parsedSchedules.find(s => 
        s.startTime <= now && s.endTime > now
    );
    
    // 找到未来4场普通打工场次（大型跑/团队打工有独立栏位，不在未来场次重复显示）
    AppData.futureSchedules = parsedSchedules
        .filter(s => s.startTime > now && !s.isBigRun)
        .slice(0, 4);
    
    // 保存解析后的数据
    AppData.schedules = parsedSchedules;
}

function parseTimeString(timeStr) {
    // 格式: "2022/09/08 23:00"
    if (!timeStr) return null;
    return new Date(timeStr.replace(/\//g, '-'));
}

function formatDateTime(date, showWeekday = false) {
    if (!date) return '-';
    const d = new Date(date);

    // 根据当前语言返回对应的星期缩写
    let weekday = '';
    if (showWeekday) {
        switch (currentLang) {
            case 'us':
                const enDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                weekday = `(${enDays[d.getDay()]})`;
                break;
            case 'jp':
                const jpDays = ['日', '月', '火', '水', '木', '金', '土'];
                weekday = `(${jpDays[d.getDay()]})`;
                break;
            case 'cn':
            default:
                const cnDays = ['日', '一', '二', '三', '四', '五', '六'];
                weekday = `(${cnDays[d.getDay()]})`;
                break;
        }
    }

    // 首页不显示年份，只显示月/日（两位数格式）
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}${weekday} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// 历史记录专用的时间格式化（不显示周几，用于历史记录表格，保留年份）
function formatDateTimeHistory(date) {
    if (!date) return '-';
    const d = new Date(date);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// 历史记录专用的时间格式化（不显示周几，用于历史记录表格）
function formatDateTimeHistory(date) {
    if (!date) return '-';
    const d = new Date(date);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatDuration(hours) {
    if (!hours) return '-';
    const h = parseInt(hours);
    return h >= 24 ? `${Math.floor(h/24)}天${h%24}小时` : `${h}小时`;
}

// ================================
// 页面切换
// ================================
function showPage(pageId) {
    // 隐藏所有页面
    document.querySelectorAll('.page-content').forEach(page => {
        page.style.display = 'none';
    });
    
    // 显示目标页面
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.style.display = 'block';
    }
    
    // 更新导航状态
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.remove('active');
        if (li.dataset.page === pageId) {
            li.classList.add('active');
        }
    });
    
    // 触发页面渲染
    switch(pageId) {
        case 'home':
            renderHome();
            break;
        case 'history':
            renderHistory();
            break;
        case 'stats':
            renderStats();
            break;
        case 'weapons':
            renderWeapons();
            break;
    }
    
    // 滚动到顶部
    window.scrollTo(0, 0);
}

// ================================
// 首页渲染
// ================================
let currentScheduleTimer = null;
let futureScheduleTimer = null;
let bigRunTimer = null;
let teamContestTimer = null;

function renderHome() {
    renderCurrentSchedule();
    renderBigRun();
    renderTeamContest();
    renderFutureSchedules();
}

function startCurrentScheduleTimer(endTime) {
    // 清除之前的定时器
    if (currentScheduleTimer) {
        clearInterval(currentScheduleTimer);
    }

    function updateTimer() {
        const now = new Date();
        const diff = endTime - now;

        if (diff <= 0) {
            const timerEl = document.getElementById('countdown-timer');
            if (timerEl) timerEl.textContent = t('home.ended');
            clearInterval(currentScheduleTimer);
            return;
        }

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        const timerEl = document.getElementById('countdown-timer');
        if (timerEl) {
            timerEl.textContent = `${t('home.timeRemaining')}${hours}${t('home.hours')}${minutes}${t('home.minutes')}${seconds}${t('home.seconds')}`;
        }
    }

    updateTimer();
    currentScheduleTimer = setInterval(updateTimer, 1000);
}

function startFutureScheduleTimer(schedules) {
    // 清除之前的定时器
    if (futureScheduleTimer) {
        clearInterval(futureScheduleTimer);
    }

    function updateTimers() {
        const now = new Date();
        schedules.forEach((s, index) => {
            const timerEl = document.getElementById(`future-timer-${index}`);
            if (!timerEl) return;

            const diff = s.startTime - now;

            if (diff <= 0) {
                timerEl.textContent = t('home.started');
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            if (days > 0) {
                timerEl.textContent = `${days}${t('home.days')}${hours}${t('home.hours')}${minutes}${t('home.minutes')}${t('home.after')}`;
            } else {
                timerEl.textContent = `${hours}${t('home.hours')}${minutes}${t('home.minutes')}${t('home.after')}`;
            }
        });
    }

    updateTimers();
    futureScheduleTimer = setInterval(updateTimers, 60000); // 每分钟更新一次
}

// 页面切换时清理定时器
function showPage(pageId) {
    // 清理首页定时器
    if (pageId !== 'home') {
        if (currentScheduleTimer) {
            clearInterval(currentScheduleTimer);
            currentScheduleTimer = null;
        }
        if (futureScheduleTimer) {
            clearInterval(futureScheduleTimer);
            futureScheduleTimer = null;
        }
    }

    // 隐藏所有页面
    document.querySelectorAll('.page-content').forEach(page => {
        page.style.display = 'none';
    });

    // 显示目标页面
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.style.display = 'block';
    }

    // 更新导航状态
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.remove('active');
        if (li.dataset.page === pageId) {
            li.classList.add('active');
        }
    });

    // 触发页面渲染
    switch(pageId) {
        case 'home':
            renderHome();
            break;
        case 'history':
            renderHistory();
            break;
        case 'stats':
            renderStats();
            break;
        case 'weapons':
            renderWeapons();
            break;
        case 'coopreward':
            renderCoopRewardPage();
            break;
    }

    // 滚动到顶部
    window.scrollTo(0, 0);
}

function getStageByName(stageName) {
    return Object.values(AppData.stages).find(s =>
        s.name_zh === stageName || s.name_en === stageName || s.id === stageName
    );
}

function generateRadarChart(weapons) {
    const size = 80;
    const center = size / 2;
    const maxRadius = size * 0.4;
    const ratings = weapons.map(w => w?.rating?.overall || 0);

    // 四个角的坐标 (左上, 右上, 右下, 左下)
    const corners = [
        { x: center - maxRadius, y: center - maxRadius }, // 左上
        { x: center + maxRadius, y: center - maxRadius }, // 右上
        { x: center + maxRadius, y: center + maxRadius }, // 右下
        { x: center - maxRadius, y: center + maxRadius }  // 左下
    ];

    // 生成网格线 (5层)
    let gridLines = '';
    for (let i = 1; i <= 5; i++) {
        const r = (maxRadius * i) / 5;
        const points = corners.map(c => {
            const dx = c.x - center;
            const dy = c.y - center;
            return `${center + dx * i / 5},${center + dy * i / 5}`;
        }).join(' ');
        gridLines += `<polygon points="${points}" fill="none" stroke="#ddd" stroke-width="0.5"/>`;
    }

    // 生成对角线
    const diagonals = `
        <line x1="${center - maxRadius}" y1="${center - maxRadius}" x2="${center + maxRadius}" y2="${center + maxRadius}" stroke="#ddd" stroke-width="0.5"/>
        <line x1="${center + maxRadius}" y1="${center - maxRadius}" x2="${center - maxRadius}" y2="${center + maxRadius}" stroke="#ddd" stroke-width="0.5"/>
    `;

    // 生成数据多边形
    let dataPoints = '';
    if (ratings.length > 0) {
        const polygonPoints = ratings.slice(0, 4).map((rating, i) => {
            const normalizedRating = Math.min(Math.max(rating / 5, 0), 1);
            const corner = corners[i];
            const dx = corner.x - center;
            const dy = corner.y - center;
            return `${center + dx * normalizedRating},${center + dy * normalizedRating}`;
        }).join(' ');
        dataPoints = `<polygon points="${polygonPoints}" fill="rgba(139, 92, 246, 0.5)" stroke="#8B5CF6" stroke-width="1.5"/>`;
    }

    return `
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="radar-chart">
            <rect width="100%" height="100%" fill="white"/>
            ${gridLines}
            ${diagonals}
            ${dataPoints}
        </svg>
    `;
}

function renderCurrentSchedule() {
    const container = document.getElementById('current-schedule');
    if (!container) return;

    if (!AppData.currentSchedule) {
        container.innerHTML = `<div class="schedule-card"><p>${t('home.noCurrent')}</p></div>`;
        return;
    }

    const s = AppData.currentSchedule;
    const weapons = getWeaponsForSchedule(s);
    const rating = calculateScheduleRating(weapons);

    // 格式化评分显示
    const ratingDisplay = rating === null ? '?' : (rating.toFixed(1) + '/10');
    const ratingClass = getRatingClass(rating === null ? 5 : rating / 2); // ?使用最高配色

    // 获取boss图片和本地化名称
    const bossImage = getBossImage(s.King_Salmonid);
    const bossName = getBossLocalizedName(s.King_Salmonid);

    // 获取场地信息
    const stage = getStageByName(s.Stage);
    const bannerImage = stage?.imageBanner || null;
    const stageBadge = getStageBadge(s.Stage);
    const stageName = getStageLocalizedName(s.Stage);

    container.innerHTML = `
        <div class="schedule-card current" ${bannerImage ? `style="background-image: url('${bannerImage}'); background-size: cover; background-position: center;"` : ''}>
            <div class="current-schedule-overlay">
                <div class="schedule-header">
                    <span class="schedule-stage">
                        ${stageBadge ? `<img src="${stageBadge}" alt="${stageName}" class="stage-badge-icon">` : ''}
                        ${stageName}
                    </span>
                    ${bossImage ? `<img src="${bossImage}" alt="${bossName}" class="schedule-boss-img" title="${bossName}">` : '<span class="schedule-boss">?</span>'}
                </div>
                <div class="schedule-time">
                    <span class="time-start">${formatDateTime(s.startTime, true)}</span> - <span class="time-end">${formatDateTime(s.endTime)}</span>
                </div>
                <div id="countdown-timer" class="countdown-timer">${t('home.calculating')}</div>
                <div class="weapons-row">
                    ${weapons.map(w => renderWeaponIcon(w)).join('')}
                </div>
                <div class="schedule-rating-bottom ${ratingClass}">
                    ${t('home.rating')}:${ratingDisplay}
                </div>
            </div>
        </div>
    `;

    // 启动倒计时
    if (s.endTime) {
        startCurrentScheduleTimer(s.endTime);
    }
}

function renderFutureSchedules() {
    const container = document.getElementById('future-schedules');
    if (!container) return;

    if (AppData.futureSchedules.length === 0) {
        container.innerHTML = `<p>${t('home.noFuture')}</p>`;
        return;
    }

    container.innerHTML = AppData.futureSchedules.map((s, index) => {
        const weapons = getWeaponsForSchedule(s);
        const rating = calculateScheduleRating(weapons);

        // 格式化评分显示
        const ratingDisplay = rating === null ? '?' : (rating.toFixed(1) + '/10');
        const ratingClass = getRatingClass(rating === null ? 5 : rating / 2); // ?使用最高配色

        // 获取boss图片和本地化名称
        const bossImage = getBossImage(s.King_Salmonid);
        const bossName = getBossLocalizedName(s.King_Salmonid);

        // 获取场地信息
        const stage = getStageByName(s.Stage);
        const stageImage = stage?.imageL || null;
        const stageBadge = getStageBadge(s.Stage);
        const stageName = getStageLocalizedName(s.Stage);

        return `
            <div class="schedule-card future-card" ${stageImage ? `style="background-image: url('${stageImage}'); background-size: cover; background-position: center;"` : ''}>
                <div class="future-schedule-overlay">
                    <div class="schedule-header">
                        <span class="schedule-stage">
                            ${stageBadge ? `<img src="${stageBadge}" alt="${stageName}" class="stage-badge-icon">` : ''}
                            ${stageName}
                        </span>
                        ${bossImage ? `<img src="${bossImage}" alt="${bossName}" class="schedule-boss-img" title="${bossName}">` : '<span class="schedule-boss">?</span>'}
                    </div>
                    <div class="schedule-time">
                        <span class="time-start">${formatDateTime(s.startTime, true)}</span> - <span class="time-end">${formatDateTime(s.endTime)}</span>
                    </div>
                    <div id="future-timer-${index}" class="future-timer">${t('home.calculating')}</div>
                    <div class="weapons-row">
                        ${weapons.map(w => renderWeaponIcon(w)).join('')}
                    </div>
                    <div class="schedule-rating-bottom ${ratingClass}">
                        ${t('home.rating')}:${ratingDisplay}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // 启动未来场次倒计时
    startFutureScheduleTimer(AppData.futureSchedules);
}

// ================================
// 大型跑（Big Run）渲染
// ================================
// 返回进行中或未开始的 Big Run（优先进行中，其次最近的未来场次）。
// 数据优先取 coop_schedule 中的 Big Run，历史记录仅作为兜底。
function getActiveBigRun() {
    const now = new Date();
    const nowMs = now.getTime();
    const candidates = [];
    const seen = new Set();

    (AppData.schedules || []).forEach(item => {
        if (item.Is_Big_Run !== 'true') return;
        if (new Date(item.End_time).getTime() < nowMs) return;
        candidates.push(item);
        seen.add(item.Start_time);
    });
    (AppData.bigRuns || []).forEach(item => {
        if (seen.has(item.Start_time)) return;
        if (new Date(item.End_time).getTime() < nowMs) return;
        candidates.push(item);
    });

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => {
        const aStart = new Date(a.Start_time).getTime();
        const bStart = new Date(b.Start_time).getTime();
        const aActive = aStart <= nowMs;
        const bActive = bStart <= nowMs;
        if (aActive !== bActive) return aActive ? -1 : 1;
        return aStart - bStart;
    });
    return candidates[0];
}

function shouldShowBigRun() {
    return getActiveBigRun() !== null;
}

// 判断两个场次条目是否指同一次打工（首页当前场次与大型跑栏去重用）。
// 同一时刻只可能有一个打工场次，开始时间相同即可认定为同一场；
// 优先比较原始时间字符串，字符串格式不一致时退回时间戳比较。
function isSameSchedule(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    if (!a.Start_time || !b.Start_time) return false;

    if (String(a.Start_time) === String(b.Start_time)) return true;

    const startA = parseTimeString(a.Start_time);
    const startB = parseTimeString(b.Start_time);
    return !!(startA && startB && startA.getTime() === startB.getTime());
}

function renderBigRun() {
    const titleEl = document.getElementById('bigrun-section-title');
    const container = document.getElementById('bigrun-schedule');
    if (!titleEl || !container) return;

    const latest = getActiveBigRun();
    if (!latest) {
        titleEl.style.display = 'none';
        container.innerHTML = '';
        if (bigRunTimer) { clearInterval(bigRunTimer); bigRunTimer = null; }
        return;
    }

    // 当前场次本身就是这次大型跑时，只保留「当前场次」一栏，不再重复展示
    if (isSameSchedule(AppData.currentSchedule, latest)) {
        titleEl.style.display = 'none';
        container.innerHTML = '';
        if (bigRunTimer) { clearInterval(bigRunTimer); bigRunTimer = null; }
        return;
    }

    titleEl.style.display = '';

    const weapons = latest.Weapon.map(name => AppData.weaponNameMap.get(name) || null).filter(Boolean);
    const rating = calculateScheduleRating(weapons);
    const ratingDisplay = rating === null ? '?' : (rating.toFixed(1) + '/10');
    const ratingClass = getRatingClass(rating === null ? 5 : rating / 2);

    const stage = getStageByName(latest.Stage);
    const bannerImage = stage?.imageBanner || null;
    const stageBadge = getStageBadge(latest.Stage);
    const stageName = getStageLocalizedName(latest.Stage);

    container.innerHTML = `
        <div class="schedule-card current" ${bannerImage ? `style="background-image: url('${bannerImage}'); background-size: cover; background-position: center;"` : ''}>
            <div class="current-schedule-overlay">
                <div class="schedule-header">
                    <span class="schedule-stage">
                        ${stageBadge ? `<img src="${stageBadge}" alt="${stageName}" class="stage-badge-icon">` : ''}
                        ${stageName}
                    </span>
                    ${getBossImage(latest.King_Salmonid)
                        ? `<img src="${getBossImage(latest.King_Salmonid)}" alt="${getBossLocalizedName(latest.King_Salmonid)}" class="schedule-boss-img" title="${getBossLocalizedName(latest.King_Salmonid)}">`
                        : '<span class="schedule-boss">?</span>'}
                </div>
                <div class="schedule-time">
                    <span class="time-start">${formatDateTime(latest.Start_time, true)}</span> - <span class="time-end">${formatDateTime(latest.End_time)}</span>
                </div>
                <div id="bigrun-countdown" class="countdown-timer">${t('home.calculating')}</div>
                <div class="weapons-row">
                    ${weapons.map(w => renderWeaponIcon(w)).join('')}
                </div>
                <div class="schedule-rating-bottom ${ratingClass}">
                    ${t('home.rating')}:${ratingDisplay}
                </div>
            </div>
        </div>
    `;

    startBigRunTimer(latest.Start_time, latest.End_time);
}

function startBigRunTimer(startTime, endTime) {
    if (bigRunTimer) clearInterval(bigRunTimer);

    function updateTimer() {
        const now = new Date();
        const startMs = new Date(startTime).getTime();
        const endMs = new Date(endTime).getTime();

        const timerEl = document.getElementById('bigrun-countdown');
        if (!timerEl) return;

        // 已结束
        if (now.getTime() >= endMs) {
            timerEl.textContent = t('home.ended');
            clearInterval(bigRunTimer);
            return;
        }

        // 未开始 → 使用未来场次格式（xx天xx小时xx分后）
        if (now.getTime() < startMs) {
            const diff = startMs - now.getTime();
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            if (days > 0) {
                timerEl.textContent = `${days}${t('home.days')}${hours}${t('home.hours')}${minutes}${t('home.minutes')}${t('home.after')}`;
            } else {
                timerEl.textContent = `${hours}${t('home.hours')}${minutes}${t('home.minutes')}${t('home.after')}`;
            }
            return;
        }

        // 进行中 → 使用当前场次格式（还剩xx小时xx分钟xx秒）
        const diff = endMs - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        timerEl.textContent = `${t('home.timeRemaining')}${hours}${t('home.hours')}${minutes}${t('home.minutes')}${seconds}${t('home.seconds')}`;
    }

    updateTimer();
    bigRunTimer = setInterval(updateTimer, 1000);
}

// ================================
// 团队打工竞赛（Team Contest）渲染
// ================================
// 返回进行中或未开始的团队打工（优先进行中，其次最近的未来场次）。
function getActiveTeamContest() {
    const now = new Date();
    const nowMs = now.getTime();
    const candidates = (AppData.eggstraWorks || [])
        .filter(item => new Date(item.End_time).getTime() >= nowMs);
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => {
        const aStart = new Date(a.Start_time).getTime();
        const bStart = new Date(b.Start_time).getTime();
        const aActive = aStart <= nowMs;
        const bActive = bStart <= nowMs;
        if (aActive !== bActive) return aActive ? -1 : 1;
        return aStart - bStart;
    });
    return candidates[0];
}

function shouldShowTeamContest() {
    return getActiveTeamContest() !== null;
}

function renderTeamContest() {
    const titleEl = document.getElementById('teamcontest-section-title');
    const container = document.getElementById('teamcontest-schedule');
    if (!titleEl || !container) return;

    const latest = getActiveTeamContest();
    if (!latest) {
        titleEl.style.display = 'none';
        container.innerHTML = '';
        if (teamContestTimer) { clearInterval(teamContestTimer); teamContestTimer = null; }
        return;
    }

    titleEl.style.display = '';

    const weapons = latest.Weapon.map(name => AppData.weaponNameMap.get(name) || null).filter(Boolean);
    const rating = calculateScheduleRating(weapons);
    const ratingDisplay = rating === null ? '?' : (rating.toFixed(1) + '/10');
    const ratingClass = getRatingClass(rating === null ? 5 : rating / 2);

    const stage = getStageByName(latest.Stage);
    const bannerImage = stage?.imageBanner || null;
    const stageBadge = getStageBadge(latest.Stage);
    const stageName = getStageLocalizedName(latest.Stage);

    container.innerHTML = `
        <div class="schedule-card current" ${bannerImage ? `style="background-image: url('${bannerImage}'); background-size: cover; background-position: center;"` : ''}>
            <div class="current-schedule-overlay">
                <div class="schedule-header">
                    <span class="schedule-stage">
                        ${stageBadge ? `<img src="${stageBadge}" alt="${stageName}" class="stage-badge-icon">` : ''}
                        ${stageName}
                    </span>
                </div>
                <div class="schedule-time">
                    <span class="time-start">${formatDateTime(latest.Start_time, true)}</span> - <span class="time-end">${formatDateTime(latest.End_time)}</span>
                </div>
                <div id="teamcontest-countdown" class="countdown-timer">${t('home.calculating')}</div>
                <div class="weapons-row">
                    ${weapons.map(w => renderWeaponIcon(w)).join('')}
                </div>
                <div class="schedule-rating-bottom ${ratingClass}">
                    ${t('home.rating')}:${ratingDisplay}
                </div>
            </div>
        </div>
    `;

    startTeamContestTimer(latest.Start_time, latest.End_time);
}

function startTeamContestTimer(startTime, endTime) {
    if (teamContestTimer) clearInterval(teamContestTimer);

    function updateTimer() {
        const now = new Date();
        const startMs = new Date(startTime).getTime();
        const endMs = new Date(endTime).getTime();

        const timerEl = document.getElementById('teamcontest-countdown');
        if (!timerEl) return;

        // 已结束
        if (now.getTime() >= endMs) {
            timerEl.textContent = t('home.ended');
            clearInterval(teamContestTimer);
            return;
        }

        // 未开始 → 使用未来场次格式（xx天xx小时xx分后）
        if (now.getTime() < startMs) {
            const diff = startMs - now.getTime();
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            if (days > 0) {
                timerEl.textContent = `${days}${t('home.days')}${hours}${t('home.hours')}${minutes}${t('home.minutes')}${t('home.after')}`;
            } else {
                timerEl.textContent = `${hours}${t('home.hours')}${minutes}${t('home.minutes')}${t('home.after')}`;
            }
            return;
        }

        // 进行中 → 使用当前场次格式（还剩xx小时xx分钟xx秒）
        const diff = endMs - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        timerEl.textContent = `${t('home.timeRemaining')}${hours}${t('home.hours')}${minutes}${t('home.minutes')}${seconds}${t('home.seconds')}`;
    }

    updateTimer();
    teamContestTimer = setInterval(updateTimer, 1000);
}
// 历史记录页渲染
// ================================
let currentHistoryFilter = {
    stage: '',
    boss: '',
    weapons: [], // 多武器筛选数组
    minRating: '',
    maxRating: ''
};

// 分页状态
let historyPagination = {
    page: 1,
    pageSize: 50,
    total: 0
};

function initFilters() {
    // 填充场地筛选器
    const stageSelect = document.getElementById('filter-stage');
    if (stageSelect) {
        const stages = [...new Set(AppData.schedules.map(s => s.Stage).filter(Boolean))];
        stageSelect.innerHTML = `<option value="">${t('weapons.filter.all')}</option>`;
        stages.forEach(stage => {
            const stageName = getStageLocalizedName(stage);
            stageSelect.innerHTML += `<option value="${stage}">${stageName}</option>`;
        });
    }

    // 填充Boss筛选器
    const bossSelect = document.getElementById('filter-boss');
    if (bossSelect) {
        const bosses = [...new Set(AppData.schedules.map(s => s.King_Salmonid).filter(Boolean))];
        bossSelect.innerHTML = `<option value="">${t('weapons.filter.all')}</option>`;
        bosses.forEach(boss => {
            const bossName = getBossLocalizedName(boss);
            bossSelect.innerHTML += `<option value="${boss}">${bossName}</option>`;
        });
    }

    // 填充武器类型筛选器
    const typeSelect = document.getElementById('weapon-type-filter');
    if (typeSelect) {
        const types = [...new Set(Object.values(AppData.weapons).map(w => w.type).filter(Boolean))];
        typeSelect.innerHTML = `<option value="">${t('weapons.filter.all')}</option>`;
        types.forEach(type => {
            typeSelect.innerHTML += `<option value="${type}">${type}</option>`;
        });
    }
}

function renderHistory() {
    const tbody = document.getElementById('history-tbody');
    const paginationContainer = document.getElementById('history-pagination');
    if (!tbody) return;

    // 筛选数据
    let filtered = AppData.schedules.filter(s => {
        if (currentHistoryFilter.stage && s.Stage !== currentHistoryFilter.stage) return false;
        if (currentHistoryFilter.boss && s.King_Salmonid !== currentHistoryFilter.boss) return false;

        const weapons = getWeaponsForSchedule(s);
        if (currentHistoryFilter.weapons && currentHistoryFilter.weapons.length > 0) {
            // 多武器筛选：场次必须包含所有指定的武器（AND逻辑）
            const hasAllWeapons = currentHistoryFilter.weapons.every(filterWeapon => {
                return weapons.some(w =>
                    w && (w.name_zh?.includes(filterWeapon) ||
                          w.name_en?.includes(filterWeapon))
                );
            });
            if (!hasAllWeapons) return false;
        }

        const rating = calculateScheduleRating(weapons);
        const minRating = parseFloat(currentHistoryFilter.minRating);
        const maxRating = parseFloat(currentHistoryFilter.maxRating);

        if (!isNaN(minRating) && (rating === null || rating < minRating)) {
            return false;
        }
        if (!isNaN(maxRating) && (rating === null || rating > maxRating)) {
            return false;
        }

        return true;
    });

    // 按时间倒序
    filtered.sort((a, b) => b.startTime - a.startTime);

    // 更新分页信息
    historyPagination.total = filtered.length;
    const totalPages = Math.ceil(historyPagination.total / historyPagination.pageSize);

    // 确保当前页在有效范围内
    if (historyPagination.page > totalPages) historyPagination.page = totalPages || 1;
    if (historyPagination.page < 1) historyPagination.page = 1;

    // 分页截取数据
    const startIndex = (historyPagination.page - 1) * historyPagination.pageSize;
    const displayData = filtered.slice(startIndex, startIndex + historyPagination.pageSize);

    tbody.innerHTML = displayData.map(s => {
        const weapons = getWeaponsForSchedule(s);
        const rating = calculateScheduleRating(weapons);

        // 格式化评分显示
        const ratingDisplay = rating === null ? '?' : (rating.toFixed(1) + '/10');
        const ratingClass = getRatingClass(rating === null ? 5 : rating / 2); // ?使用最高配色

        // 生成雷达图
        const radarSvg = generateRadarChart(weapons);

        // 获取本地化的场地和Boss名称
        const stageName = getStageLocalizedName(s.Stage);
        const bossName = getBossLocalizedName(s.King_Salmonid);

        return `
            <tr>
                <td>#${s.no || t('common.empty')}</td>
                <td>${formatDateTimeHistory(s.startTime)}<br>${formatDateTimeHistory(s.endTime)}</td>
                <td>${stageName}${s.isBigRun ? ' <span class="bigrun-badge">Big Run</span>' : ''}</td>
                <td class="center-cell">${bossName}</td>
                <td>
                    <div class="weapons-row history-weapons">
                        ${weapons.map(w => renderWeaponIcon(w)).join('')}
                    </div>
                </td>
                <td class="center-cell radar-cell">${radarSvg}</td>
                <td class="center-cell ${ratingClass}">${ratingDisplay}</td>
            </tr>
        `;
    }).join('');

    // 渲染分页控件
    if (paginationContainer) {
        renderPagination(paginationContainer, totalPages);
    }
}

function applyFilters() {
    currentHistoryFilter.stage = document.getElementById('filter-stage')?.value || '';
    currentHistoryFilter.boss = document.getElementById('filter-boss')?.value || '';
    currentHistoryFilter.weapons = getWeaponFilterValues();
    currentHistoryFilter.minRating = document.getElementById('filter-rating-min')?.value || '';
    currentHistoryFilter.maxRating = document.getElementById('filter-rating-max')?.value || '';

    // 重置到第一页
    historyPagination.page = 1;
    renderHistory();
}

function changePageSize(size) {
    historyPagination.pageSize = parseInt(size);
    historyPagination.page = 1;
    renderHistory();
}

function goToPage(page) {
    historyPagination.page = page;
    renderHistory();
}

function renderPagination(container, totalPages) {
    const currentPage = historyPagination.page;
    const pageSize = historyPagination.pageSize;
    const total = historyPagination.total;

    let paginationHTML = `
        <div class="pagination-controls">
            <div class="page-size-selector">
                <label>每页显示：</label>
                <select onchange="changePageSize(this.value)">
                    <option value="20" ${pageSize === 20 ? 'selected' : ''}>20条</option>
                    <option value="50" ${pageSize === 50 ? 'selected' : ''}>50条</option>
                    <option value="100" ${pageSize === 100 ? 'selected' : ''}>100条</option>
                </select>
            </div>
            <div class="page-info">第 ${currentPage}/${totalPages} 页 (共 ${total} 条)</div>
            <div class="page-buttons">
                <button onclick="goToPage(${currentPage - 1})" ${currentPage <= 1 ? 'disabled' : ''}>上一页</button>
    `;

    // 显示页码按钮（最多显示5个）
    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    if (endPage - startPage < maxButtons - 1) {
        startPage = Math.max(1, endPage - maxButtons + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `<button onclick="goToPage(${i})" class="${i === currentPage ? 'active' : ''}">${i}</button>`;
    }

    paginationHTML += `
                <button onclick="goToPage(${currentPage + 1})" ${currentPage >= totalPages ? 'disabled' : ''}>下一页</button>
            </div>
        </div>
    `;

    container.innerHTML = paginationHTML;
}

function resetFilters() {
    document.getElementById('filter-stage').value = '';
    document.getElementById('filter-boss').value = '';
    document.getElementById('filter-rating-min').value = '';
    document.getElementById('filter-rating-max').value = '';

    // 重置武器筛选为单个空输入框
    const container = document.getElementById('weapon-filter-container');
    container.innerHTML = '<input type="text" class="filter-weapon-input" placeholder="输入武器名称" data-index="0" oninput="onWeaponInputChange(this)">';

    currentHistoryFilter = { stage: '', boss: '', weapons: [], minRating: '', maxRating: '' };
    renderHistory();
}

// 武器筛选输入框变化处理
function onWeaponInputChange(input) {
    const container = document.getElementById('weapon-filter-container');
    const inputs = container.querySelectorAll('.filter-weapon-input');
    const currentIndex = parseInt(input.dataset.index);

    // 如果当前输入框有值且不是最后一个，且总数少于4个，添加新输入框
    if (input.value.trim() !== '' && currentIndex === inputs.length - 1 && inputs.length < 4) {
        const newInput = document.createElement('input');
        newInput.type = 'text';
        newInput.className = 'filter-weapon-input';
        newInput.placeholder = '输入武器名称';
        newInput.dataset.index = currentIndex + 1;
        newInput.oninput = function() { onWeaponInputChange(this); };
        container.appendChild(newInput);
    }

    // 如果当前输入框被清空且不是唯一一个，且后面没有值，移除后面的空输入框
    if (input.value.trim() === '') {
        // 移除当前之后的所有空输入框
        for (let i = inputs.length - 1; i > currentIndex; i--) {
            if (inputs[i].value.trim() === '') {
                inputs[i].remove();
            }
        }
    }
}

// 获取所有武器筛选值
function getWeaponFilterValues() {
    const container = document.getElementById('weapon-filter-container');
    if (!container) return [];
    const inputs = container.querySelectorAll('.filter-weapon-input');
    return Array.from(inputs)
        .map(input => input.value.trim())
        .filter(value => value !== '');
}

// ================================
// 统计页渲染
// ================================
function renderStats() {
    renderWeaponFrequency();
    renderBigRunTable();
    renderEggstraTable();
}

function renderWeaponFrequency() {
    const container = document.getElementById('weapon-frequency');
    if (!container) return;

    // 统计武器出场次数
    const weaponCount = {};
    AppData.schedules.forEach(s => {
        (s.Weapon || []).forEach(weaponName => {
            weaponCount[weaponName] = (weaponCount[weaponName] || 0) + 1;
        });
    });

    // 排序取前20
    const sorted = Object.entries(weaponCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20);

    const maxCount = sorted[0]?.[1] || 1;

    container.innerHTML = sorted.map(([name, count]) => {
        const weapon = AppData.weaponNameMap.get(name);
        const percentage = (count / maxCount * 100).toFixed(0);
        const displayName = weapon ? getWeaponLocalizedName(weapon) : name;

        return `
            <div class="stat-card">
                <div class="stat-header">
                    <span>${displayName}</span>
                    <span>${count} ${t('stats.times')}</span>
                </div>
                <div class="stat-bar">
                    <div class="stat-bar-fill" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

// Big Run 和 Eggstra Work 图表实例
let bigRunChart = null;
let eggstraChart = null;

// 活动统计图表：时间只显示年月日；场地名按固定字数拆行，避免横向挤在一起
function formatChartDate(timeStr) {
    return String(timeStr || '').split(' ')[0];
}

function splitStageLines(name) {
    const text = String(name || '');
    if (!text) return [''];
    // 这个 10 字场地名按 5+5 换行，其余按规则：5 字内不换行，超过 5 字第 4 字后换行。
    if (text === '生筋子系统交流道遗址') return ['生筋子系统', '交流道遗址'];
    if (text.length <= 5) return [text];
    return [text.slice(0, 4), text.slice(4)];
}

function renderBigRunTable() {
    const ctx = document.getElementById('bigrun-chart');
    if (!ctx) return;

    // 销毁旧图表
    if (bigRunChart) {
        bigRunChart.destroy();
    }

    // 准备数据 - 按时间顺序排列（最旧到最新）
    const sortedData = [...AppData.bigRuns]; // 保持原顺序（假设原数据是从旧到新）
    const labels = sortedData.map(run => {
        const stageName = getStageLocalizedName(run.Stage);
        // 获取场地图
        const stage = Object.values(AppData.stages).find(s =>
            s.name_zh === run.Stage || s.name_en === run.Stage || s.name_jp === run.Stage || s.id === run.Stage
        );
        const stageImage = stage?.image || null;
        return [`#${run.no}`, formatChartDate(run.Start_time), formatChartDate(run.End_time), splitStageLines(stageName), stageImage];
    });
    const goldData = sortedData.map(run => run.Gold || null);
    const silverData = sortedData.map(run => run.Silver || null);
    const bronzeData = sortedData.map(run => run.Bronze || null);

    // 计算最大值用于调整Y轴
    const allValues = [...goldData, ...silverData, ...bronzeData].filter(v => v !== null);
    const maxValue = Math.max(...allValues);
    const minValue = Math.min(...allValues);
    const yPadding = (maxValue - minValue) * 0.1;

    // 预加载场地图
    const stageImages = {};
    labels.forEach((label, index) => {
        if (label[4]) {
            const img = new Image();
            img.src = label[4];
            stageImages[index] = img;
        }
    });

    // 创建图表
    bigRunChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: t('stats.bigrun.gold'),
                    data: goldData,
                    borderColor: '#FFD700',
                    backgroundColor: '#FFD700',
                    borderWidth: 3.6,
                    pointBackgroundColor: '#FFD700',
                    pointBorderColor: '#FFD700',
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    tension: 0,
                    datalabels: {
                        color: '#FFD700'
                    }
                },
                {
                    label: t('stats.bigrun.silver'),
                    data: silverData,
                    borderColor: '#C0C0C0',
                    backgroundColor: '#C0C0C0',
                    borderWidth: 3.6,
                    pointBackgroundColor: '#C0C0C0',
                    pointBorderColor: '#C0C0C0',
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    tension: 0,
                    datalabels: {
                        color: '#C0C0C0'
                    }
                },
                {
                    label: t('stats.bigrun.bronze'),
                    data: bronzeData,
                    borderColor: '#CD7F32',
                    backgroundColor: '#CD7F32',
                    borderWidth: 3.6,
                    pointBackgroundColor: '#CD7F32',
                    pointBorderColor: '#CD7F32',
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    tension: 0,
                    datalabels: {
                        color: '#CD7F32'
                    }
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            font: {
                family: getFontForCurrentLang()
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#ffffff',
                        font: {
                            size: 14
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 26, 0.95)',
                    titleColor: '#E6FF00',
                    bodyColor: '#ffffff',
                    borderColor: '#E6FF00',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        title: function(tooltipItems) {
                            const index = tooltipItems[0].dataIndex;
                            const label = sortedData[index];
                            return label.Stage || '';
                        },
                        label: function(context) {
                            const datasetLabel = context.dataset.label;
                            const value = context.parsed.y;
                            return `${datasetLabel}: ${value !== null ? value : '-'}`;
                        },
                        afterBody: function(tooltipItems) {
                            const index = tooltipItems[0].dataIndex;
                            const label = sortedData[index];
                            const startTime = formatChartDate(label.Start_time) || '-';
                            const endTime = formatChartDate(label.End_time) || '-';
                            return [
                                '',
                                `${t('common.startTime') || '开始时间'}: ${startTime}`,
                                `${t('common.endTime') || '结束时间'}: ${endTime}`
                            ];
                        }
                    }
                },
                datalabels: {
                    display: true,
                    align: 'top',
                    offset: 4,
                    font: {
                        size: 11,
                        weight: 'bold'
                    },
                    formatter: function(value) {
                        return value !== null ? value : '';
                    }
                }
            },
            scales: {
                x: {
                    offset: true,
                    ticks: {
                        display: false // 隐藏默认标签，使用自定义
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                y: {
                    ticks: {
                        color: '#b0b0b0',
                        font: {
                            size: 12
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    min: Math.floor(minValue - yPadding),
                    max: Math.ceil(maxValue + yPadding)
                }
            },
            layout: {
                padding: {
                    left: 30,
                    right: 30,
                    bottom: 150 // 底部空间容纳多行场地名与场地图，避免底部被裁切
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        },
        plugins: [{
            id: 'customLabels',
            afterDatasetsDraw: function(chart) {
                const ctx = chart.ctx;
                chart.data.datasets.forEach((dataset, i) => {
                    const meta = chart.getDatasetMeta(i);
                    meta.data.forEach((point, index) => {
                        const value = dataset.data[index];
                        if (value !== null) {
                            ctx.fillStyle = dataset.borderColor;
                            ctx.font = `bold 13px ${getFontForCurrentLang()}`;
                            ctx.textAlign = 'center';
                            ctx.fillText(value, point.x, point.y - 10);
                        }
                    });
                });
            }
        }, {
            id: 'xAxisLabels',
            afterDraw: function(chart) {
                const ctx = chart.ctx;
                const xAxis = chart.scales.x;
                const yBottom = xAxis.bottom;
                const fontFamily = getFontForCurrentLang();

                ctx.save();
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';

                xAxis.ticks.forEach((tick, index) => {
                    const x = xAxis.getPixelForTick(index);
                    const label = chart.data.labels[index];

                    if (Array.isArray(label) && label.length >= 4) {
                        // 期数 - 黄色加粗
                        ctx.fillStyle = '#E6FF00';
                        ctx.font = `bold 12px ${fontFamily}`;
                        ctx.fillText(label[0], x, yBottom + 5);

                        // 开始时间 - 灰色
                        ctx.fillStyle = '#b0b0b0';
                        ctx.font = `10px ${fontFamily}`;
                        ctx.fillText(label[1], x, yBottom + 20);

                        // 结束时间 - 灰色
                        ctx.fillText(label[2], x, yBottom + 32);

                        // 场地名 - 白色，固定两行高度；只有一行时在两行区域内垂直居中
                        ctx.fillStyle = '#ffffff';
                        ctx.font = `11px ${fontFamily}`;
                        const stageLines = (Array.isArray(label[3]) ? label[3] : [label[3]]).slice(0, 2);
                        const lineHeight = 12;
                        const blockTop = yBottom + 44;
                        const firstLineY = stageLines.length === 1 ? blockTop + lineHeight / 2 : blockTop;
                        stageLines.forEach((line, lineIndex) => {
                            ctx.fillText(line, x, firstLineY + lineIndex * lineHeight);
                        });

                        // 绘制场地图（固定在两行场地名区域下方，保证所有场地图对齐）
                        const stageImg = stageImages[index];
                        if (stageImg && stageImg.complete) {
                            const maxWidth = 60;
                            const aspectRatio = stageImg.naturalWidth / stageImg.naturalHeight;
                            let imgWidth = maxWidth;
                            let imgHeight = maxWidth / aspectRatio;
                            const stageImageY = blockTop + lineHeight * 2 + 2;
                            ctx.drawImage(stageImg, x - imgWidth/2, stageImageY, imgWidth, imgHeight);
                        }
                    }
                });
                ctx.restore();
            }
        }]
    });
}

function renderEggstraTable() {
    const ctx = document.getElementById('eggstra-chart');
    if (!ctx) return;

    // 销毁旧图表
    if (eggstraChart) {
        eggstraChart.destroy();
    }

    // 准备数据 - 按时间顺序排列（最旧到最新）
    const sortedData = [...AppData.eggstraWorks]; // 保持原顺序
    const labels = sortedData.map(run => {
        const stageName = getStageLocalizedName(run.Stage);
        // 获取场地图
        const stage = Object.values(AppData.stages).find(s =>
            s.name_zh === run.Stage || s.name_en === run.Stage || s.name_jp === run.Stage || s.id === run.Stage
        );
        const stageImage = stage?.image || null;
        // 获取四把武器图片
        const weaponImages = (run.Weapon || []).map(weaponName => {
            const weapon = AppData.weaponNameMap.get(weaponName);
            return weapon?.image || null;
        });
        return [`#${run.no}`, formatChartDate(run.Start_time), formatChartDate(run.End_time), splitStageLines(stageName), stageImage, weaponImages];
    });
    const goldData = sortedData.map(run => run.Gold || null);
    const silverData = sortedData.map(run => run.Silver || null);
    const bronzeData = sortedData.map(run => run.Bronze || null);

    // 计算最大值用于调整Y轴
    const allValues = [...goldData, ...silverData, ...bronzeData].filter(v => v !== null);
    const maxValue = Math.max(...allValues);
    const minValue = Math.min(...allValues);
    const yPadding = (maxValue - minValue) * 0.1;

    // 预加载场地图和武器图片
    const stageImages = {};
    const weaponImgs = {};
    labels.forEach((label, index) => {
        if (label[4]) {
            const img = new Image();
            img.src = label[4];
            stageImages[index] = img;
        }
        if (label[5] && Array.isArray(label[5])) {
            weaponImgs[index] = label[5].map(src => {
                if (!src) return null;
                const img = new Image();
                img.src = src;
                return img;
            });
        }
    });

    // 创建图表
    eggstraChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: t('stats.eggstra.gold'),
                    data: goldData,
                    borderColor: '#FFD700',
                    backgroundColor: '#FFD700',
                    borderWidth: 3.6,
                    pointBackgroundColor: '#FFD700',
                    pointBorderColor: '#FFD700',
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    tension: 0
                },
                {
                    label: t('stats.eggstra.silver'),
                    data: silverData,
                    borderColor: '#C0C0C0',
                    backgroundColor: '#C0C0C0',
                    borderWidth: 3.6,
                    pointBackgroundColor: '#C0C0C0',
                    pointBorderColor: '#C0C0C0',
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    tension: 0
                },
                {
                    label: t('stats.eggstra.bronze'),
                    data: bronzeData,
                    borderColor: '#CD7F32',
                    backgroundColor: '#CD7F32',
                    borderWidth: 3.6,
                    pointBackgroundColor: '#CD7F32',
                    pointBorderColor: '#CD7F32',
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    tension: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            font: {
                family: getFontForCurrentLang()
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#ffffff',
                        font: {
                            size: 14
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 26, 0.95)',
                    titleColor: '#E6FF00',
                    bodyColor: '#ffffff',
                    borderColor: '#E6FF00',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        title: function(tooltipItems) {
                            const index = tooltipItems[0].dataIndex;
                            const label = sortedData[index];
                            return label.Stage || '';
                        },
                        label: function(context) {
                            const datasetLabel = context.dataset.label;
                            const value = context.parsed.y;
                            return `${datasetLabel}: ${value !== null ? value : '-'}`;
                        },
                        afterBody: function(tooltipItems) {
                            const index = tooltipItems[0].dataIndex;
                            const label = sortedData[index];
                            const startTime = formatChartDate(label.Start_time) || '-';
                            const endTime = formatChartDate(label.End_time) || '-';
                            return [
                                '',
                                `${t('common.startTime') || '开始时间'}: ${startTime}`,
                                `${t('common.endTime') || '结束时间'}: ${endTime}`
                            ];
                        }
                    }
                }
            },
            scales: {
                x: {
                    offset: true,
                    ticks: {
                        display: false // 隐藏默认标签，使用自定义
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                y: {
                    ticks: {
                        color: '#b0b0b0',
                        font: {
                            size: 12
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    min: Math.floor(minValue - yPadding),
                    max: Math.ceil(maxValue + yPadding)
                }
            },
            layout: {
                padding: {
                    left: 30,
                    right: 30,
                    bottom: 220 // 底部空间容纳多行场地名、场地图和两行武器图，避免武器被裁切
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        },
        plugins: [{
            id: 'customLabels',
            afterDatasetsDraw: function(chart) {
                const ctx = chart.ctx;
                chart.data.datasets.forEach((dataset, i) => {
                    const meta = chart.getDatasetMeta(i);
                    meta.data.forEach((point, index) => {
                        const value = dataset.data[index];
                        if (value !== null) {
                            ctx.fillStyle = dataset.borderColor;
                            ctx.font = `bold 13px ${getFontForCurrentLang()}`;
                            ctx.textAlign = 'center';
                            ctx.fillText(value, point.x, point.y - 10);
                        }
                    });
                });
            }
        }, {
            id: 'xAxisLabels',
            afterDraw: function(chart) {
                const ctx = chart.ctx;
                const xAxis = chart.scales.x;
                const yBottom = xAxis.bottom;
                const fontFamily = getFontForCurrentLang();

                ctx.save();
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';

                xAxis.ticks.forEach((tick, index) => {
                    const x = xAxis.getPixelForTick(index);
                    const label = chart.data.labels[index];

                    if (Array.isArray(label) && label.length >= 4) {
                        // 期数 - 黄色加粗
                        ctx.fillStyle = '#E6FF00';
                        ctx.font = `bold 12px ${fontFamily}`;
                        ctx.fillText(label[0], x, yBottom + 5);

                        // 开始时间 - 灰色
                        ctx.fillStyle = '#b0b0b0';
                        ctx.font = `10px ${fontFamily}`;
                        ctx.fillText(label[1], x, yBottom + 20);

                        // 结束时间 - 灰色
                        ctx.fillText(label[2], x, yBottom + 32);

                        // 场地名 - 白色，固定两行高度；只有一行时在两行区域内垂直居中
                        ctx.fillStyle = '#ffffff';
                        ctx.font = `11px ${fontFamily}`;
                        const stageLines = (Array.isArray(label[3]) ? label[3] : [label[3]]).slice(0, 2);
                        const lineHeight = 12;
                        const blockTop = yBottom + 44;
                        const firstLineY = stageLines.length === 1 ? blockTop + lineHeight / 2 : blockTop;
                        stageLines.forEach((line, lineIndex) => {
                            ctx.fillText(line, x, firstLineY + lineIndex * lineHeight);
                        });

                        // 绘制场地图（固定在两行场地名区域下方，保证所有场地图对齐）
                        const stageImg = stageImages[index];
                        if (stageImg && stageImg.complete) {
                            const maxWidth = 60;
                            const aspectRatio = stageImg.naturalWidth / stageImg.naturalHeight;
                            const stageWidth = maxWidth;
                            const stageHeight = maxWidth / aspectRatio;
                            const stageImageY = blockTop + lineHeight * 2 + 2;
                            ctx.drawImage(stageImg, x - stageWidth/2, stageImageY, stageWidth, stageHeight);

                            // 绘制四把武器图片（2x2排布，在场地图下方，29x29，1.2倍）
                            const weapons = weaponImgs[index];
                            if (weapons && weapons.length > 0) {
                                const weaponSize = 29;
                                const gap = 4;
                                const totalWidth = weaponSize * 2 + gap;
                                const startX = x - totalWidth / 2;
                                const startY = stageImageY + stageHeight + 4;

                                weapons.forEach((wImg, wIndex) => {
                                    if (wImg && wImg.complete) {
                                        const row = Math.floor(wIndex / 2);
                                        const col = wIndex % 2;
                                        const wX = startX + col * (weaponSize + gap);
                                        const wY = startY + row * (weaponSize + gap);
                                        ctx.drawImage(wImg, wX, wY, weaponSize, weaponSize);
                                    }
                                });
                            }
                        }
                    }
                });
                ctx.restore();
            }
        }]
    });
}

// ================================
// 武器详情弹窗
// ================================
let currentEditingWeapon = null;  // 当前正在编辑的武器
let editModeData = null;          // 编辑中的数据副本

function openWeaponModal(weaponDataEncoded) {
    const modal = document.getElementById('weapon-modal');
    const modalBody = document.getElementById('weapon-modal-body');
    const modalFooter = document.getElementById('weapon-modal-footer');

    // 解码武器数据
    const w = JSON.parse(decodeURIComponent(weaponDataEncoded));
    currentEditingWeapon = w;

    // 隐藏底部按钮（重置为查看模式）
    modalFooter.style.display = 'none';

    // 渲染查看模式
    renderViewMode(w);

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // 防止背景滚动
}

function renderViewMode(w) {
    const modalBody = document.getElementById('weapon-modal-body');

    // 获取用户的修改（如果有）
    const userEdit = getUserWeaponEdit(w.id);
    const rating = userEdit?.overall ?? w.rating?.overall;
    const tier = userEdit?.tier ?? w.rating?.tier;
    const dimensions = userEdit?.dimensions ?? w.rating?.dimensions ?? {};

    // 处理 null 值显示
    const ratingDisplay = rating === null ? '?' : (rating || 0).toFixed(1);
    const tierDisplay = tier === null ? '?' : (tier || '?');
    const isQuestionMarkWeapon = rating === null;

    // 获取所有6个维度
    const allDimensions = Object.entries(dimensions);

    const ratingClass = getRatingClass(rating === null ? 5 : rating);
    const tierClass = 'tier-' + tierDisplay.replace('+', '-plus').replace('X', 'X');

    // 获取本地化武器名称
    const weaponName = getWeaponLocalizedName(w);

    // 铅笔图标（SVG）
    const editIcon = `
        <button class="edit-icon-btn" onclick="enterEditMode()" title="编辑武器评分">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
            </svg>
        </button>
    `;

    modalBody.innerHTML = `
        <div class="modal-weapon-header">
            <button class="raw-data-btn" onclick="openRawData()">${t('weapons.rawData.button')}</button>
            <div class="modal-weapon-image">
                ${w.image ? `<img src="${w.image}" alt="${weaponName}" onerror="this.style.display='none'">` : '?'}
            </div>
            <div class="modal-weapon-name">${weaponName}${editIcon}</div>
            <div class="modal-weapon-type">${w.type || '?'}</div>
            <div class="modal-weapon-rating ${ratingClass} ${tierClass}">${ratingDisplay}</div>
            <span class="modal-weapon-tier ${tierClass}">${tierDisplay}</span>
        </div>

        <div class="modal-dimensions">
            ${isQuestionMarkWeapon ? `
                ${allDimensions.map(([key, val]) => `
                    <div class="modal-dimension-row">
                        <span class="modal-dimension-label">${tDimension(key)}</span>
                        <span class="modal-dimension-question">?</span>
                    </div>
                `).join('')}
            ` : `
                ${allDimensions.map(([key, val]) => `
                    <div class="modal-dimension-row">
                        <span class="modal-dimension-label">${tDimension(key)}</span>
                        <div class="modal-dimension-bar-container">
                            <div class="modal-dimension-bar">
                                <div class="modal-dimension-fill" style="width: ${(val === null ? 0 : (val || 0)) * 20}%"></div>
                            </div>
                            <span class="modal-dimension-value">${val === null ? '?' : (val || 0).toFixed(1)}</span>
                        </div>
                    </div>
                `).join('')}
            `}
        </div>
    `;
}

function enterEditMode() {
    const modalBody = document.getElementById('weapon-modal-body');
    const modalFooter = document.getElementById('weapon-modal-footer');

    if (!currentEditingWeapon) return;

    // 获取当前值（优先使用用户已修改的值）
    const userEdit = getUserWeaponEdit(currentEditingWeapon.id);
    const currentRating = userEdit?.overall ?? currentEditingWeapon.rating?.overall ?? 0;
    const currentTier = userEdit?.tier ?? currentEditingWeapon.rating?.tier ?? 'B';
    const currentDimensions = userEdit?.dimensions ?? currentEditingWeapon.rating?.dimensions ?? {};

    // 创建编辑数据副本
    editModeData = {
        overall: currentRating,
        tier: currentTier,
        dimensions: { ...currentDimensions }
    };

    // 渲染编辑模式
    renderEditMode();

    // 显示底部按钮
    modalFooter.style.display = 'flex';
}

function renderEditMode() {
    const modalBody = document.getElementById('weapon-modal-body');
    const w = currentEditingWeapon;
    const dimensions = editModeData.dimensions;

    const allDimensions = Object.entries(dimensions);

    // 获取本地化武器名称
    const weaponName = getWeaponLocalizedName(w);

    modalBody.innerHTML = `
        <div class="modal-weapon-header">
            <div class="modal-weapon-image">
                ${w.image ? `<img src="${w.image}" alt="${weaponName}" onerror="this.style.display='none'">` : '?'}
            </div>
            <div class="modal-weapon-name">${weaponName}</div>
            <div class="modal-weapon-type">${w.type || '?'}</div>
            <div style="margin-bottom: 0.5rem;">
                <input type="number" id="edit-rating" class="modal-input rating-input" 
                       value="${editModeData.overall}" min="0" max="10" step="0.1" 
                       onchange="updateEditData('overall', this.value)">
            </div>
            <input type="text" id="edit-tier" class="modal-input tier-input" 
                   value="${editModeData.tier}" maxlength="2" placeholder="S+/X"
                   onchange="updateEditData('tier', this.value)">
        </div>

        <div class="modal-dimensions">
            ${allDimensions.map(([key, val]) => `
                <div class="modal-dimension-row">
                    <span class="modal-dimension-label">${tDimension(key)}</span>
                    <div class="modal-dimension-bar-container">
                        <div class="modal-dimension-bar">
                            <div class="modal-dimension-fill" style="width: ${(val === null ? 0 : (val || 0)) * 20}%"></div>
                        </div>
                        <input type="number" class="modal-dimension-input" 
                               value="${val === null ? '' : (val || 0)}" 
                               min="0" max="5" step="0.1"
                               onchange="updateEditDimension('${key}', this.value)">
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function updateEditData(field, value) {
    if (!editModeData) return;
    if (field === 'overall') {
        editModeData.overall = parseFloat(value) || 0;
    } else if (field === 'tier') {
        editModeData.tier = value.toUpperCase();
    }
}

function updateEditDimension(key, value) {
    if (!editModeData || !editModeData.dimensions) return;
    editModeData.dimensions[key] = parseFloat(value) || 0;
}

function saveWeaponEdit() {
    if (!currentEditingWeapon || !editModeData) return;

    // 保存到用户修改存储
    saveUserWeaponEdit(currentEditingWeapon.id, editModeData);

    // 更新武器数据（前端显示用）
    if (AppData.weapons[currentEditingWeapon.id]) {
        AppData.weapons[currentEditingWeapon.id].rating = {
            overall: editModeData.overall,
            tier: editModeData.tier,
            dimensions: { ...editModeData.dimensions }
        };
    }

    // 隐藏底部按钮
    document.getElementById('weapon-modal-footer').style.display = 'none';

    // 重新渲染查看模式
    renderViewMode(currentEditingWeapon);

    // 刷新武器列表显示
    renderWeapons();

    // 提示保存成功
    showToast('武器评分已保存');
}

function cancelWeaponEdit() {
    // 隐藏底部按钮
    document.getElementById('weapon-modal-footer').style.display = 'none';

    // 重新渲染查看模式（放弃修改）
    if (currentEditingWeapon) {
        renderViewMode(currentEditingWeapon);
    }
}

// 获取用户对武器的修改
function getUserWeaponEdit(weaponId) {
    try {
        const saved = localStorage.getItem('salmon_weapon_edits');
        if (saved) {
            const edits = JSON.parse(saved);
            return edits[weaponId] || null;
        }
    } catch (e) {
        console.warn('读取用户武器修改失败:', e);
    }
    return null;
}

// 保存用户对武器的修改
function saveUserWeaponEdit(weaponId, data) {
    try {
        let edits = {};
        const saved = localStorage.getItem('salmon_weapon_edits');
        if (saved) {
            edits = JSON.parse(saved);
        }
        edits[weaponId] = data;
        localStorage.setItem('salmon_weapon_edits', JSON.stringify(edits));
    } catch (e) {
        console.error('保存用户武器修改失败:', e);
    }
}

// 加载用户武器修改（初始化时调用）
function loadUserWeaponEdits() {
    try {
        const saved = localStorage.getItem('salmon_weapon_edits');
        if (saved) {
            const edits = JSON.parse(saved);
            // 应用到武器数据
            Object.entries(edits).forEach(([weaponId, data]) => {
                if (AppData.weapons[weaponId]) {
                    AppData.weapons[weaponId].rating = {
                        overall: data.overall,
                        tier: data.tier,
                        dimensions: { ...data.dimensions }
                    };
                }
            });
            console.log('✅ 已加载用户武器修改');
        }
    } catch (e) {
        console.warn('加载用户武器修改失败:', e);
    }
}

// 下载用户修改后的武器评分
function downloadUserWeaponScores() {
    // 获取当前武器数据（包含用户修改）
    const scores = {};
    Object.entries(AppData.weapons).forEach(([id, w]) => {
        scores[id] = w.rating || { overall: 3, tier: 'B', dimensions: {} };
    });

    const blob = new Blob([JSON.stringify(scores, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'my_weapon_scores.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    console.log('📥 用户武器评分已下载');
}

// 重置所有用户修改
function resetAllUserWeaponEdits() {
    localStorage.removeItem('salmon_weapon_edits');
    location.reload();
}

// 简单的 Toast 提示
function showToast(message) {
    // 创建 toast 元素
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--splat-yellow);
        color: var(--splat-black);
        padding: 0.8rem 1.5rem;
        border-radius: 8px;
        font-weight: bold;
        z-index: 2000;
        animation: fadeInUp 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    // 2秒后移除
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

function closeWeaponModal(event) {
    // 如果点击的是关闭按钮或遮罩层，则关闭弹窗
    if (!event || event.target.id === 'weapon-modal' || event.target.classList.contains('modal-close')) {
        const modal = document.getElementById('weapon-modal');
        modal.style.display = 'none';
        document.body.style.overflow = ''; // 恢复背景滚动
        // 重置编辑状态
        currentEditingWeapon = null;
        editModeData = null;
        document.getElementById('weapon-modal-footer').style.display = 'none';
    }
}

// 键盘 ESC 关闭弹窗
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const raw = document.getElementById('raw-data-modal');
        if (raw && raw.style.display !== 'none') {
            closeRawData();
            return;
        }
        closeWeaponModal();
    }
});

// ================================
// 武器页渲染
// ================================
let currentWeaponFilter = '';
let currentWeaponSort = 'rating-desc';

function renderWeapons() {
    const container = document.getElementById('weapon-grid');
    if (!container) return;

    let weapons = Object.values(AppData.weapons);

    // 筛选
    if (currentWeaponFilter) {
        weapons = weapons.filter(w => w.type === currentWeaponFilter);
    }

    // 排序
    weapons.sort((a, b) => {
        switch(currentWeaponSort) {
            case 'rating-desc':
                // null 值排到最后
                if (a.rating?.overall === null && b.rating?.overall === null) return 0;
                if (a.rating?.overall === null) return 1;
                if (b.rating?.overall === null) return -1;
                return (b.rating?.overall || 0) - (a.rating?.overall || 0);
            case 'rating-asc':
                // null 值排到最后
                if (a.rating?.overall === null && b.rating?.overall === null) return 0;
                if (a.rating?.overall === null) return 1;
                if (b.rating?.overall === null) return -1;
                return (a.rating?.overall || 0) - (b.rating?.overall || 0);
            case 'name':
                return getWeaponLocalizedName(a).localeCompare(getWeaponLocalizedName(b));
            case 'type':
                return (a.type || '').localeCompare(b.type || '');
            default:
                return 0;
        }
    });

    container.innerHTML = weapons.map(w => {
        const rating = w.rating?.overall;
        const tier = w.rating?.tier;
        const dimensions = w.rating?.dimensions || {};

        // 处理 null 值显示 (绿问号和金问号武器)
        const ratingDisplay = rating === null ? '?' : (rating || 0).toFixed(1);
        const tierDisplay = tier === null ? '?' : (tier || '?');
        const isQuestionMarkWeapon = rating === null;

        // 检查是否有用户修改
        const hasUserEdit = getUserWeaponEdit(w.id) !== null;

        // 获取所有6个维度
        const allDimensions = Object.entries(dimensions);

        // 将武器数据编码为 JSON 字符串，用于点击事件
        const weaponData = encodeURIComponent(JSON.stringify(w));

        // 获取本地化武器名称
        const weaponName = getWeaponLocalizedName(w);

        return `
            <div class="weapon-card${hasUserEdit ? ' user-modified' : ''}" onclick="openWeaponModal('${weaponData}')">
                <div class="weapon-image">
                    ${w.image ? `<img src="${w.image}" alt="${weaponName}" onerror="this.style.display='none'">` : '?'}
                </div>
                <div class="weapon-name">${weaponName}</div>
                <div class="weapon-type">${w.type || '?'}</div>
                <div class="weapon-rating tier-${tierDisplay.replace('+', '-plus').replace('X', 'X')}">${ratingDisplay}</div>
                <span class="tier-badge tier-${tierDisplay.replace('+', '-plus').replace('X', 'X')}">${tierDisplay}</span>

                <div class="dimension-bars">
                    ${isQuestionMarkWeapon ? `
                        ${allDimensions.map(([key, val]) => `
                            <div class="dimension-row">
                                <span class="dimension-label">${tDimension(key)}</span>
                                <span class="dimension-question">?</span>
                            </div>
                        `).join('')}
                    ` : `
                        ${allDimensions.map(([key, val]) => `
                            <div class="dimension-row">
                                <span class="dimension-label">${tDimension(key)}</span>
                                <div class="dimension-bar">
                                    <div class="dimension-fill" style="width: ${(val === null ? 0 : (val || 0)) * 20}%"></div>
                                </div>
                            </div>
                        `).join('')}
                    `}
                </div>
            </div>
        `;
    }).join('');
}

function filterWeapons() {
    currentWeaponFilter = document.getElementById('weapon-type-filter')?.value || '';
    renderWeapons();
}

function sortWeapons() {
    currentWeaponSort = document.getElementById('weapon-sort')?.value || 'rating-desc';
    renderWeapons();
}

// ================================
// 武器评分自定义功能
// ================================
function downloadWeaponScores() {
    const scores = {};
    Object.entries(AppData.weapons).forEach(([id, w]) => {
        scores[id] = w.rating || { overall: 3, tier: 'B', dimensions: {} };
    });
    
    const blob = new Blob([JSON.stringify(scores, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'weapon_scores.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('📥 武器评分配置已下载');
}

function uploadWeaponScores(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const customScores = JSON.parse(e.target.result);
            
            // 验证数据格式
            if (typeof customScores !== 'object') {
                throw new Error('无效的评分数据格式');
            }
            
            // 保存到 localStorage
            localStorage.setItem('salmon_custom_scores', JSON.stringify(customScores));
            AppData.customScores = customScores;
            
            // 应用新评分
            applyCustomScores();
            
            alert('✅ 自定义评分已应用！所有场次的评分将重新计算。');
            
            // 重新渲染当前页面
            const currentPage = document.querySelector('.page-content:not([style*="none"])')?.id;
            if (currentPage) {
                switch(currentPage) {
                    case 'home': renderHome(); break;
                    case 'history': renderHistory(); break;
                    case 'weapons': renderWeapons(); break;
                }
            }
            
        } catch (err) {
            alert('❌ 文件解析失败: ' + err.message);
        }
    };
    reader.readAsText(file);
    
    // 清空input以便可以重复选择同一文件
    event.target.value = '';
}

// ================================
// 武器原始数据（跨版本）
// ================================
let rawDataState = { versions: null, weaponId: null };

// 版本号显示：1200 -> 12.0，1110 -> 11.10，099 -> 0.99，300 -> 3.00
function formatVersion(version) {
    const value = String(version || '');
    if (value.length === 4) {
        const minor = value.slice(2) === '00' ? '0' : value.slice(2);
        return `${value.slice(0, 2)}.${minor}`;
    }
    if (value.length === 3) {
        return `${value[0]}.${value.slice(1)}`;
    }
    return value;
}

async function openRawData() {
    const w = currentEditingWeapon;
    if (!w) return;
    rawDataState.weaponId = w.id;
    const modal = document.getElementById('raw-data-modal');
    const title = document.getElementById('raw-modal-title');
    const select = document.getElementById('raw-version-select');
    title.textContent = `${getWeaponLocalizedName(w)} · ${t('weapons.rawData.title')}`;

    try {
        if (!rawDataState.versions) {
            const res = await fetch('./data/weapon_versions.json');
            if (!res.ok) throw new Error(String(res.status));
            rawDataState.versions = await res.json();
        }
        const all = rawDataState.versions.versions || {};
        const available = Object.keys(all)
            .filter(version => Array.isArray(all[version]) && all[version].includes(w.id))
            .sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
        select.innerHTML = available.map(version => `<option value="${version}">${formatVersion(version)}</option>`).join('');
        select.value = available[0] || '';
    } catch (error) {
        console.error('加载版本索引失败:', error);
        select.innerHTML = '';
    }

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    const weaponModal = document.getElementById('weapon-modal');
    if (weaponModal) weaponModal.style.display = 'none';
    await renderRawChanges(w.id);
    if (select.value) {
        await renderRawParams(select.value);
    } else {
        document.getElementById('raw-params-table').innerHTML =
            `<tr><td colspan="2">${t('weapons.rawData.noFile')}</td></tr>`;
        document.getElementById('raw-param-count').textContent = '';
    }
}

function closeRawData(event) {
    if (event && event.target !== event.currentTarget) return;
    document.getElementById('raw-data-modal').style.display = 'none';
    const weaponModal = document.getElementById('weapon-modal');
    if (weaponModal && currentEditingWeapon) {
        weaponModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

function rawMergePath(weaponId, version) {
    const [family, variant] = weaponId.split('_');
    const file = variant === 'Bear'
        ? `Bear_Weapon${family}Bear_Coop.game__GameParameterTable.json`
        : `Merge_Weapon${family}${variant}_Coop.game__GameParameterTable.json`;
    return `./data/weapon_data_${version}/${family}/${file}`;
}

function flattenRawParams(value, prefix = '', out = {}) {
    if (value === null || typeof value !== 'object') {
        out[prefix] = value;
        return out;
    }
    if (Array.isArray(value)) {
        value.forEach((item, index) => flattenRawParams(item, `${prefix}[${index}]`, out));
    } else {
        Object.keys(value).forEach(key => {
            flattenRawParams(value[key], prefix ? `${prefix}.${key}` : key, out);
        });
    }
    return out;
}

function formatRawValue(value) {
    if (value === '<absent>') return '（无）';
    if (value === null) return 'null';
    if (typeof value === 'string') return value;
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
}

function escapeRawHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

async function renderRawParams(version) {
    const weaponId = rawDataState.weaponId;
    const table = document.getElementById('raw-params-table');
    const count = document.getElementById('raw-param-count');
    if (!weaponId || !version) return;
    table.innerHTML = `<tr><td colspan="2">${t('common.loading')}</td></tr>`;
    count.textContent = '';
    try {
        const res = await fetch(rawMergePath(weaponId, version));
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        const params = flattenRawParams(data.GameParameters || data);
        const keys = Object.keys(params).sort();
        const rows = keys.map(key =>
            `<tr><td>${escapeRawHtml(key)}</td><td>${escapeRawHtml(formatRawValue(params[key]))}</td></tr>`
        ).join('');
        table.innerHTML = `<thead><tr><th>${t('weapons.rawData.paramName')}</th><th>${t('weapons.rawData.paramValue')}</th></tr></thead><tbody>${rows}</tbody>`;
        count.textContent = t('weapons.rawData.paramCount').replace('{n}', keys.length);
    } catch (error) {
        table.innerHTML = `<tr><td colspan="2">${t('weapons.rawData.noFile')}</td></tr>`;
    }
}

async function renderRawChanges(weaponId) {
    const list = document.getElementById('raw-changes-list');
    list.innerHTML = t('common.loading');
    try {
        const res = await fetch(`./data/weapon_raw_changes/${weaponId}.json`);
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        const keys = Object.keys(data.params || {}).sort();
        if (!keys.length) {
            list.innerHTML = `<p class="raw-empty">${t('weapons.rawData.noChanges')}</p>`;
            return;
        }
        list.innerHTML = keys.map(key => {
            const points = data.params[key].map(([version, value]) =>
                `<span>${escapeRawHtml(formatVersion(version))}=${escapeRawHtml(formatRawValue(value))}</span>`
            ).join(' <span class="raw-arrow">→</span> ');
            return `<div class="raw-change-row"><code>${escapeRawHtml(key)}</code><div class="raw-change-values">${points}</div></div>`;
        }).join('');
    } catch (error) {
        list.innerHTML = `<p class="raw-empty">${t('weapons.rawData.noChanges')}</p>`;
    }
}

// ================================
// 扭蛋预测（熊先生奖励进度条）
// ================================
const COOP_SEED_STORAGE = 'salmon_npln_id';
const COOP_METER_LIMIT = 487;

const CoopState = {
    config: null,
    abilities: null,
    gearSets: null,
    shifts: null,
    selectedKey: null,
    loaded: false
};

async function loadCoopRewardData() {
    try {
        const [configRes, abilityRes, gearRes] = await Promise.all([
            fetch('./data/coop_reward_config.json'),
            fetch('./data/coop_ability_names.json'),
            fetch('./data/sr_gear.json')
        ]);
        if (!configRes.ok || !abilityRes.ok || !gearRes.ok) {
            throw new Error('扭蛋数据加载失败');
        }
        CoopState.config = await configRes.json();
        CoopState.abilities = await abilityRes.json();
        CoopState.gearSets = await gearRes.json();
        CoopState.loaded = true;
    } catch (error) {
        console.warn('扭蛋预测数据加载失败:', error);
        CoopState.loaded = false;
    }
}

function getCoopNplnId() {
    try {
        return localStorage.getItem(COOP_SEED_STORAGE) || '';
    } catch (e) {
        return '';
    }
}

function setCoopNplnId(id) {
    try {
        if (id) localStorage.setItem(COOP_SEED_STORAGE, id);
        else localStorage.removeItem(COOP_SEED_STORAGE);
    } catch (e) {
        console.warn('保存 NPLN ID 失败:', e);
    }
}

function coopAbilityName(id) {
    const names = CoopState.abilities && CoopState.abilities[id];
    if (!names) return id;
    if (currentLang === 'us') return names.en || names.cn || id;
    if (currentLang === 'jp') return names.jp || names.cn || id;
    return names.cn || id;
}

function coopNumber(value) {
    const n = Number(value) || 0;
    return n.toLocaleString();
}

function coopClamp(value, min, max) {
    const n = parseInt(value, 10);
    if (isNaN(n)) return min;
    return Math.min(Math.max(n, min), max);
}

// 汇总所有可预测的场次（普通/大型跑来自 coop_schedule，团队打工来自 history）
function buildCoopShifts() {
    if (CoopState.shifts) return CoopState.shifts;

    const map = new Map();
    (AppData.schedules || []).forEach(s => {
        if (!s || !s.Start_time || map.has(s.Start_time)) return;
        const start = s.startTime || convertToLocalTime(parseTimeString(s.Start_time));
        const end = s.endTime || convertToLocalTime(parseTimeString(s.End_time));
        if (!start || isNaN(start.getTime())) return;
        map.set(s.Start_time, {
            key: s.Start_time,
            start: start,
            end: end,
            mode: s.isBigRun ? 'CoopBigRun' : 'Coop'
        });
    });
    (AppData.eggstraWorks || []).forEach(e => {
        if (!e || !e.Start_time || map.has(e.Start_time)) return;
        const start = convertToLocalTime(parseTimeString(e.Start_time));
        const end = convertToLocalTime(parseTimeString(e.End_time));
        if (!start || isNaN(start.getTime())) return;
        map.set(e.Start_time, {
            key: e.Start_time,
            start: start,
            end: end,
            mode: 'CoopTeamContest'
        });
    });

    const now = Date.now();
    const list = Array.from(map.values()).filter(s => {
        // 只保留当前进行中与未来场次，过去的场次不显示
        if (!s.start) return false;
        return s.end ? s.end.getTime() >= now : s.start.getTime() >= now;
    });
    list.sort((a, b) => a.start - b.start);

    if (!CoopState.selectedKey || !list.some(s => s.key === CoopState.selectedKey)) {
        const now = Date.now();
        const current = AppData.currentSchedule && list.find(s => s.key === AppData.currentSchedule.Start_time);
        const future = list.slice().reverse().find(s => s.start.getTime() > now);
        CoopState.selectedKey = (current || future || list[0] || {}).key || null;
    }
    CoopState.shifts = list;
    return list;
}

function getCoopSelectedShift() {
    const list = buildCoopShifts();
    return list.find(s => s.key === CoopState.selectedKey) || null;
}

function renderCoopShiftOptions() {
    const list = buildCoopShifts();
    const options = list.map(s => {
        const modeLabel = t('coopReward.modes.' + s.mode);
        const timeLabel = formatDateTimeHistory(s.start) + ' - ' + formatDateTimeHistory(s.end);
        return `<option value="${escapeRawHtml(s.key)}"${s.key === CoopState.selectedKey ? ' selected' : ''}>${escapeRawHtml(timeLabel + ' · ' + modeLabel)}</option>`;
    }).join('');
    document.querySelectorAll('[data-coop-shift]').forEach(select => {
        select.innerHTML = options;
        if (CoopState.selectedKey) select.value = CoopState.selectedKey;
    });
}

function onCoopShiftChange(value) {
    CoopState.selectedKey = value;
    document.querySelectorAll('[data-coop-shift]').forEach(select => {
        if (select.value !== value) select.value = value;
    });
    renderCoopForecast();
}

function renderCoopSeedStatus(message, isError) {
    const el = document.getElementById('coop-seed-status');
    if (!el) return;
    if (message) {
        el.className = 'coop-status ' + (isError ? 'error' : 'ok');
        el.textContent = message;
        return;
    }
    const id = getCoopNplnId();
    if (id) {
        el.className = 'coop-status ok';
        el.textContent = t('coopReward.seed.ok').replace('{id}', id);
    } else {
        el.className = 'coop-status';
        el.textContent = t('coopReward.seed.none');
    }
}

async function handleCoopSeedFile(event) {
    const input = event.target;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;

    try {
        const text = await file.text();
        const json = JSON.parse(text);
        const result = window.CoopReward.decodeFromGearJson(json);
        if (!result.ok) {
            const key = result.error === 'mismatch' ? 'errorMismatch' : 'errorNoKey';
            renderCoopSeedStatus(t('coopReward.seed.' + key), true);
            return;
        }
        setCoopNplnId(result.nplnId);
        renderCoopSeedStatus();
        renderCoopCalculator();
        renderCoopForecast();
    } catch (error) {
        renderCoopSeedStatus(t('coopReward.seed.errorParse') + error.message, true);
    }
}

function clearCoopSeed() {
    setCoopNplnId('');
    renderCoopSeedStatus();
    renderCoopCalculator();
    renderCoopForecast();
}

function coopSkillCircles(skills) {
    return skills.map(skill => {
        const alt = coopAbilityName(skill.id);
        return `<span class="coop-skill-circle${skill.main ? ' main' : ''}" title="${escapeRawHtml(alt)}">` +
            `<img src="images/skill/${escapeRawHtml(skill.id)}.png" alt="${escapeRawHtml(alt)}" loading="lazy">` +
            `</span>`;
    }).join('');
}

// 装备图片：本地 images/gear/ 优先，缺图时回退到原始外链
// 边框颜色区分：当月装备=黄色，装备扭蛋=青色
function coopGearImage(src, type) {
    if (!src) return '';
    const name = String(src).split('/').pop();
    const cls = type === 'GearMonthly' ? 'coop-gear-icon monthly' : 'coop-gear-icon';
    return `<img class="${cls}" src="images/gear/${escapeRawHtml(name)}" alt="gear" loading="lazy" ` +
        `onerror="this.onerror=null;this.src='${escapeRawHtml(src)}'">`;
}

// 奖励类型 → 扭蛋图标与文字颜色
function coopTypeMeta(row) {
    const reward = row.reward || {};
    switch (reward.kind) {
        case 'money': return { icon: 'CapsuleIcon_00', cls: 'type-money' };
        case 'ticket': return { icon: 'CapsuleIcon_01', cls: 'type-food' };
        case 'drink': return { icon: 'CapsuleIcon_02', cls: 'type-drink' };
        case 'chunk': return { icon: 'CapsuleIcon_03', cls: 'type-chunk' };
        case 'gear':
            return {
                icon: reward.type === 'GearMonthly' ? 'CapsuleIcon_05' : 'CapsuleIcon_04',
                cls: reward.type === 'GearMonthly' ? 'type-gear-monthly' : 'type-gear'
            };
        case 'scale':
            if (reward.color === 'Gold') return { icon: 'CapsuleIcon_07', cls: 'scale-Gold' };
            if (reward.color === 'Silver') return { icon: 'CapsuleIcon_06', cls: 'scale-Silver' };
            return { icon: 'CapsuleIcon_08', cls: 'scale-Bronze' };
        default:
            return { icon: null, cls: '' };
    }
}

function coopRewardDetail(row) {
    const reward = row.reward || {};
    switch (reward.kind) {
        case 'money':
            return `<span class="coop-inline">` +
                `<img class="coop-inline-icon" src="images/misc/GiftMoneyIcon_00.png" alt="">` +
                `<span class="coop-money">+${coopNumber(reward.amount)}</span></span>`;
        case 'ticket': {
            const coin = reward.ticket === 'Money50' ? 'CoinEXPIcon_00' : 'CoinEXPIcon_01';
            const count = reward.amount > 1 ? `<span class="coop-ticket-count">×${reward.amount}</span>` : '';
            return `<span class="coop-ticket">` +
                `<img class="coop-ticket-base" src="images/food/GearPowerTicketBase.png" alt="">` +
                `<img class="coop-ticket-icon" src="images/food/${coin}.png" alt="">` +
                count +
                `</span>`;
        }
        case 'drink':
            return `<span class="coop-ticket-list">` + reward.skills.map(id => {
                const name = coopAbilityName(id);
                return `<span class="coop-ticket">` +
                    `<img class="coop-ticket-base" src="images/food/GearPowerTicketBase.png" alt="">` +
                    `<img class="coop-ticket-icon" src="images/skill/${escapeRawHtml(id)}.png" alt="${escapeRawHtml(name)}" title="${escapeRawHtml(name)}">` +
                    `</span>`;
            }).join('') + `</span>`;
        case 'chunk': {
            const name = coopAbilityName(reward.skill);
            return `<span class="coop-chunk-badge">` +
                `<img class="coop-chunk-base" src="images/misc/SkillIconPiece_00_black.png" alt="">` +
                `<img class="coop-chunk-skill" src="images/skill/${escapeRawHtml(reward.skill)}.png" alt="${escapeRawHtml(name)}" title="${escapeRawHtml(name)}">` +
                `<span class="coop-chunk-count">×${reward.amount}</span>` +
                `</span>`;
        }
        case 'gear':
            return `<span class="coop-gear-block">${coopGearImage(reward.gearImage, reward.type)}` +
                `<span class="coop-gear-skills">${coopSkillCircles(reward.skills)}</span></span>`;
        case 'scale': {
            const idx = reward.color === 'Gold' ? '00' : reward.color === 'Silver' ? '01' : '02';
            return `<span class="coop-inline">` +
                `<img class="coop-inline-icon" src="images/coop/UrocoIcon_${idx}.png" alt="">` +
                `<span>×${reward.amount}</span></span>`;
        }
        default:
            return '-';
    }
}

function coopRewardTypeLabel(row) {
    const reward = row.reward || {};
    if (reward.kind === 'gear') return t('coopReward.gearNames.' + reward.type);
    if (reward.kind === 'scale') return t('coopReward.kinds.scale');
    return t('coopReward.kinds.' + (reward.kind || 'none'));
}

function renderCoopForecast() {
    const container = document.getElementById('coop-forecast-table');
    if (!container) return;

    if (!CoopState.loaded || !window.CoopReward) {
        container.innerHTML = `<p class="hint">${t('common.loading')}</p>`;
        return;
    }

    const nplnId = getCoopNplnId();
    if (!nplnId) {
        container.innerHTML = `<p class="hint">${t('coopReward.forecast.needSeed')}</p>`;
        return;
    }

    const shift = getCoopSelectedShift();
    if (!shift) {
        container.innerHTML = `<p class="hint">${t('coopReward.forecast.empty')}</p>`;
        return;
    }

    const countInput = document.getElementById('coop-forecast-count');
    const count = coopClamp(countInput ? countInput.value : 24, 1, COOP_METER_LIMIT);

    let rows;
    try {
        rows = window.CoopReward.calculateRewards({
            config: CoopState.config,
            gearSets: CoopState.gearSets,
            nplnId: nplnId,
            shiftKey: window.CoopReward.shiftKeyFromDate(shift.start),
            mode: shift.mode,
            fromKumaScale: 1,
            count: count
        });
    } catch (error) {
        console.error('扭蛋预测计算失败:', error);
        container.innerHTML = `<p class="hint">${t('coopReward.forecast.empty')}</p>`;
        return;
    }

    if (!rows.length) {
        container.innerHTML = `<p class="hint">${t('coopReward.forecast.empty')}</p>`;
        return;
    }

    const head = `
        <tr>
            <th>${t('coopReward.forecast.table.kuma')}</th>
            <th>${t('coopReward.forecast.table.reward')}</th>
            <th>${t('coopReward.forecast.table.rarity')}</th>
            <th>${t('coopReward.forecast.table.detail')}</th>
        </tr>`;

    const body = rows.map(row => {
        const meta = coopTypeMeta(row);
        const typeIcon = meta.icon
            ? `<img class="coop-type-icon" src="images/capsules/${meta.icon}.png" alt="">`
            : '';
        return `
        <tr>
            <td>${coopNumber(row.kumaScale * 100)}</td>
            <td><span class="coop-type ${meta.cls}">${typeIcon}<span>${escapeRawHtml(coopRewardTypeLabel(row))}</span></span></td>
            <td><span class="coop-rarity rarity-${row.rarity}">${row.rarityWeight ? row.rarityWeight + '%' : '-'}</span></td>
            <td><span class="coop-detail">${coopRewardDetail(row)}</span></td>
        </tr>`;
    }).join('');

    container.innerHTML = `<table class="coop-table"><thead>${head}</thead><tbody>${body}</tbody></table>`;
}

let coopCalcTier = 1;

function coopKindLabel(kind) {
    return t('coopReward.kinds.' + (kind === 'food' ? 'ticket' : kind));
}

function coopKindValueText(value, kind) {
    if (kind === 'money') return coopNumber(Math.round(value));
    return (Math.round(value * 100) / 100).toFixed(2);
}

function onCoopKindChange() {
    const kindInput = document.getElementById('coop-calc-kind');
    const kind = kindInput ? kindInput.value : 'money';
    const tierRow = document.getElementById('coop-tier-row');
    const daysGroup = document.getElementById('coop-calc-days-group');
    const scaleGroup = document.getElementById('coop-calc-scale-group');
    const isChunk = kind === 'chunk';
    const isScale = kind === 'scale';
    if (tierRow) tierRow.style.display = isChunk ? 'flex' : 'none';
    if (scaleGroup) scaleGroup.style.display = isScale ? 'flex' : 'none';
    if (!isChunk) coopCalcTier = 1;
    if (daysGroup) daysGroup.style.display = (isChunk && coopCalcTier === 3) ? 'block' : 'none';
    updateCoopTierButtons();
    renderCoopCalculator();
}

function setCoopTier(tier) {
    coopCalcTier = tier;
    const daysGroup = document.getElementById('coop-calc-days-group');
    if (daysGroup) daysGroup.style.display = (tier === 3) ? 'block' : 'none';
    updateCoopTierButtons();
    renderCoopCalculator();
}

function updateCoopTierButtons() {
    document.querySelectorAll('#coop-tier-row .coop-tier').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.tier) === coopCalcTier);
    });
    const hint = document.getElementById('coop-calc-tier-hint');
    if (hint) {
        const key = coopCalcTier === 2 ? 'tierHint4000' : coopCalcTier === 3 ? 'tierHintDays' : 'tierHint1200';
        hint.textContent = t('coopReward.calculator.' + key);
    }
}

function renderCoopCalculator() {
    const resultEl = document.getElementById('coop-calc-result');
    if (!resultEl) return;

    if (!CoopState.loaded || !window.CoopReward) {
        resultEl.innerHTML = `<p class="hint">${t('common.loading')}</p>`;
        return;
    }

    const kindInput = document.getElementById('coop-calc-kind');
    const baseKind = kindInput ? kindInput.value : 'money';
    let kind = baseKind;
    let label;
    if (baseKind === 'scale') {
        const colorInput = document.getElementById('coop-calc-scale-color');
        const color = colorInput ? colorInput.value : 'Gold';
        kind = 'scale' + color;
        label = t('coopReward.scale.' + color);
    } else {
        label = t('coopReward.kinds.' + (baseKind === 'food' ? 'ticket' : baseKind));
    }
    const amountInput = document.getElementById('coop-calc-amount');
    const amount = Math.max(0, parseInt(amountInput ? amountInput.value : 0, 10) || 0);

    if (!amount) {
        resultEl.innerHTML = `<p class="hint">${t('coopReward.calculator.needAmount')}</p>`;
        return;
    }

    // 碎片第三档：限制天数，反推每天需要打多少分
    if (kind === 'chunk' && coopCalcTier === 3) {
        const daysInput = document.getElementById('coop-calc-days');
        const days = Math.max(1, parseInt(daysInput ? daysInput.value : 1, 10) || 1);
        let daily;
        try {
            daily = window.CoopReward.dailyScoreFor(CoopState.config, amount, days);
        } catch (error) {
            console.error('每天分数计算失败:', error);
            resultEl.innerHTML = `<p class="hint">${t('coopReward.forecast.empty')}</p>`;
            return;
        }
        if (daily.score === null) {
            resultEl.innerHTML = `<p class="coop-warning">${t('coopReward.calculator.noTarget')}</p>`;
            return;
        }
        const expected = window.CoopReward.expectedUpToScore(CoopState.config, daily.score);
        const resultText = t('coopReward.calculator.resultDays')
            .replace('{days}', days)
            .replace('{score}', coopNumber(daily.score))
            .replace('{cells}', daily.cells);
        const perDayText = t('coopReward.calculator.perDay')
            .replace('{label}', label)
            .replace('{value}', coopKindValueText(expected.chunk, 'chunk'));
        resultEl.innerHTML = `
            <p class="coop-ok">${resultText}</p>
            <p class="hint">${perDayText}</p>
            ${coopChunkNote(amount)}`;
        return;
    }

    const maxScore = (kind === 'chunk' && coopCalcTier === 2) ? 4000 : 1200;
    let result;
    try {
        result = window.CoopReward.sessionsFor(CoopState.config, kind, amount, maxScore);
    } catch (error) {
        console.error('期望场数计算失败:', error);
        resultEl.innerHTML = `<p class="hint">${t('coopReward.forecast.empty')}</p>`;
        return;
    }

    if (result.sessions === null) {
        resultEl.innerHTML = `<p class="coop-warning">${t('coopReward.calculator.impossible')}</p>`;
        return;
    }

    const resultKey = maxScore === 4000 ? 'result4000' : 'result1200';
    const resultText = t('coopReward.calculator.' + resultKey)
        .replace('{sessions}', result.sessions)
        .replace('{gacha}', result.gacha)
        .replace('{cells}', result.per.cells);
    const perSessionText = t('coopReward.calculator.perSession')
        .replace('{label}', label)
        .replace('{value}', coopKindValueText(result.per[kind], kind));

    resultEl.innerHTML = `
        <p class="coop-ok">${resultText}</p>
        <p class="hint">${perSessionText}</p>
        ${kind === 'chunk' ? coopChunkNote(amount) : ''}`;
}

// 14 种技能碎片均匀随机：总碎片数换算成某一种指定技能的期望
function coopChunkNote(amount) {
    const text = t('coopReward.calculator.chunkNote')
        .replace('{total}', coopNumber(amount))
        .replace('{skill}', (amount / 14).toFixed(1));
    return `<p class="hint">${text}</p>`;
}

// ================================
// 期望公式弹窗
// ================================
function openCoopFormulaModal() {
    renderCoopFormulaModal();
    const modal = document.getElementById('coop-formula-modal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeCoopFormulaModal(event) {
    if (event && event.target !== event.currentTarget) return;
    const modal = document.getElementById('coop-formula-modal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = '';
}

// 稀有度权重表里每档会获得什么
function coopFormulaRewardText(config, typeName, rarityName) {
    if (typeName === 'GearMonthly' || typeName === 'GearRandom') {
        const idx = window.CoopReward.RARITY.indexOf(rarityName);
        const holes = idx - 1;
        return holes > 0 ? t('coopReward.formula.gearSlots').replace('{n}', holes) : '-';
    }
    const capsule = (config.CapsuleInside || []).find(c =>
        c.CapsuleType === typeName && c.CapsuleRarity === rarityName);
    if (!capsule) return '-';
    if (capsule.IsMoney) return `${coopNumber(capsule.Value)} ${t('coopReward.formula.moneyUnit')}`;
    if (typeName === 'Food') return `${t('coopReward.ticket.' + capsule.Ticket)} ×${capsule.Value}`;
    if (typeName === 'Drink') return `${t('coopReward.kinds.drink')} ×${capsule.Value}`;
    if (typeName === 'GearSkillChip') return `${t('coopReward.kinds.chunk')} ×${capsule.Value}`;
    if (typeName === 'UrokoSilver') return `${t('coopReward.scale.Silver')} ×${capsule.Value}`;
    if (typeName === 'UrokoGold') return `${t('coopReward.scale.Gold')} ×${capsule.Value}`;
    return '-';
}

function renderCoopFormulaModal() {
    const body = document.getElementById('coop-formula-body');
    if (!body) return;
    if (!CoopState.loaded || !window.CoopReward) {
        body.innerHTML = `<p class="hint">${t('common.loading')}</p>`;
        return;
    }

    const CR = window.CoopReward;
    const config = CoopState.config;
    const per1200 = CR.expectedUpToScore(config, 1200);
    const per4000 = CR.expectedUpToScore(config, 4000);

    const typeLabel = (type) => {
        if (type === 'Money') return t('coopReward.kinds.money');
        if (type === 'Food') return t('coopReward.kinds.ticket');
        if (type === 'Drink') return t('coopReward.kinds.drink');
        if (type === 'GearSkillChip') return t('coopReward.kinds.chunk');
        if (type === 'GearRandom' || type === 'GearMonthly') return t('coopReward.kinds.gear');
        if (type === 'UrokoSilver') return t('coopReward.scale.Silver');
        if (type === 'UrokoGold') return t('coopReward.scale.Gold');
        return type;
    };
    const money = (v) => coopNumber(Math.round(v));
    const num = (v) => (Math.round(v * 100) / 100).toFixed(2);

    const typeRows = [
        ['Money', config.RandomWeight.Money],
        ['Food', config.RandomWeight.Food],
        ['Drink', config.RandomWeight.Drink],
        ['GearSkillChip', config.RandomWeight.GearSkillChip],
        ['GearRandom', config.RandomWeight.GearRandom]
    ].map(([type, weight]) =>
        `<tr><td>${escapeRawHtml(typeLabel(type))}</td><td>${weight}</td><td>${weight}%</td></tr>`
    ).join('');

    const rarityRows = ['Money', 'Food', 'Drink', 'GearSkillChip', 'GearRandom', 'UrokoSilver', 'UrokoGold']
        .map(type => {
            const weights = (config.RarityWeight[type] && config.RarityWeight[type].Weight) || {};
            const cell = (rarity) => {
                const weight = weights[rarity] || 0;
                if (!weight) return `<td><span class="coop-formula-chance">0%</span></td>`;
                return `<td><span class="coop-formula-chance">${weight}%</span>` +
                    `<span class="coop-formula-reward">${escapeRawHtml(coopFormulaRewardText(config, type, rarity))}</span></td>`;
            };
            return `<tr><td>${escapeRawHtml(typeLabel(type))}</td>${cell('Common')}${cell('Rare')}${cell('VeryRare')}</tr>`;
        }).join('');

    const expectedRows = `
        <tr><td>${t('coopReward.kinds.money')}</td><td>${money(per1200.money)}</td><td>${money(per4000.money)}</td></tr>
        <tr><td>${t('coopReward.kinds.drink')}</td><td>${num(per1200.drink)}</td><td>${num(per4000.drink)}</td></tr>
        <tr><td>${t('coopReward.kinds.ticket')}</td><td>${num(per1200.food)}</td><td>${num(per4000.food)}</td></tr>
        <tr><td>${t('coopReward.kinds.scale')}</td><td>${num(per1200.scale)}</td><td>${num(per4000.scale)}</td></tr>
        <tr><td>${t('coopReward.kinds.chunk')}</td><td>${num(per1200.chunk)}</td><td>${num(per4000.chunk)}</td></tr>
        <tr><td>${t('coopReward.formula.cells')}</td><td>${per1200.cells}</td><td>${per4000.cells}</td></tr>`;

    const formulaText = [
        'Random cell (KumaScale 1,3,4,7,9,10):',
        'E_money = Σ_t (w_t / 100) × Σ_r (w_tr / W_t) × IsMoney(t,r) × Value(t,r)',
        'E_drink = (23/100) × (0.4 × 1 + 0.1 × 4)                     = 0.184',
        'E_food  = (23/100) × (0.4 × 1 + 0.1 × 1)                     = 0.115',
        'E_chunk = (23/100) × (0.4 × 2 + 0.1 × 4)',
        '        + (8/100)  × (0.5 × 1 + 0.4 × 2 + 0.1 × 3)           = 0.404',
        '',
        'RandomHit (KumaScale 6,12):',
        'E_money = (23/100) × 32000 = 7360',
        'E_drink = (23/100) × 4     = 0.92',
        'E_food  = (23/100) × 1     = 0.23',
        'E_chunk = (23/100) × 4 + (8/100) × 3 = 1.16',
        '',
        'Fixed cell:',
        'E_gear(chunk)  = 0.5×1 + 0.4×2 + 0.1×3 = 1.6',
        'E_urokoSilver  = 0.8×3 + 0.2×6 = 3.6',
        'E_urokoGold    = 0.8×1 + 0.2×2 = 1.2',
        '',
        'Per shift (1200):',
        'E_money = 6×4508 + 2×7360 = 41768',
        'E_drink = 6×0.184 + 2×0.92 = 2.944',
        'E_food  = 6×0.115 + 2×0.23 = 1.15',
        'E_chunk = 6×0.404 + 2×1.16 + 2×1.6 = 7.944',
        'E_scale = 3.6 + 1.2 = 4.8',
        '',
        'Per shift (4000):',
        'E_chunk = 7.944 + 14 × 1.6 = 30.344'
    ].join('\n');

    body.innerHTML = `
        <h3>${t('coopReward.formula.mechanismTitle')}</h3>
        <ul>
            <li>${t('coopReward.formula.mechanism1')}</li>
            <li>${t('coopReward.formula.mechanism2')}</li>
            <li>${t('coopReward.formula.mechanism3')}</li>
            <li>${t('coopReward.formula.mechanism4')}</li>
            <li>${t('coopReward.formula.mechanism5')}</li>
        </ul>
        <h3>${t('coopReward.formula.weightsTitle')}</h3>
        <table class="coop-formula-table">
            <thead><tr><th>${t('coopReward.formula.type')}</th><th>${t('coopReward.formula.weight')}</th><th>${t('coopReward.formula.chance')}</th></tr></thead>
            <tbody>${typeRows}</tbody>
        </table>
        <h3>${t('coopReward.formula.rarityTitle')}</h3>
        <table class="coop-formula-table coop-rarity-table">
            <thead><tr><th>${t('coopReward.formula.type')}</th><th>Common</th><th>Rare</th><th>VeryRare</th></tr></thead>
            <tbody>${rarityRows}</tbody>
        </table>
        <h3>${t('coopReward.formula.expectedTitle')}</h3>
        <table class="coop-formula-table">
            <thead><tr><th></th><th>${t('coopReward.formula.per1200')}</th><th>${t('coopReward.formula.per4000')}</th></tr></thead>
            <tbody>${expectedRows}</tbody>
        </table>
        <h3>${t('coopReward.formula.formulaTitle')}</h3>
        <pre class="coop-formula-pre">${escapeRawHtml(formulaText)}</pre>
        <p class="hint">${t('coopReward.formula.chunkNote')}</p>`;
}

function renderCoopRewardPage() {
    renderCoopSeedStatus();
    renderCoopShiftOptions();
    onCoopKindChange();
    renderCoopForecast();
}

// ================================
// 工具函数
// ================================
function getWeaponsForSchedule(schedule) {
    if (!schedule.Weapon || !Array.isArray(schedule.Weapon)) {
        return [];
    }

    return schedule.Weapon.map(weaponName => {
        return AppData.weaponNameMap.get(weaponName) || null;
    }).filter(Boolean);
}

function getBossImage(bossName) {
    if (!bossName) return null;
    // 在 boss 数据中查找
    const boss = Object.values(AppData.bosses).find(b =>
        b.name_zh === bossName || b.name_en === bossName || b.id === bossName
    );
    return boss?.image_path || null;
}

function calculateScheduleRating(weapons) {
    if (!weapons || weapons.length === 0) return null;

    // 检查是否有问号武器（overall 为 null 的武器）
    const hasQuestionMarkWeapon = weapons.some(w => w?.rating?.overall === null);
    if (hasQuestionMarkWeapon) {
        return null; // 有问号武器时返回 null，显示 "?"
    }

    // 过滤掉无效值，只计算有评分的武器
    const ratings = weapons
        .map(w => w?.rating?.overall)
        .filter(r => r !== null && r !== undefined && typeof r === 'number');

    if (ratings.length === 0) return null;

    // 计算总分（4把武器加起来除以2，总分10分制）
    const sum = ratings.reduce((a, b) => a + b, 0);
    const score = (sum / ratings.length) * 2;
    return score; // 返回 0-10 的分数
}

function getRatingClass(rating) {
    if (rating >= 4) return 'rating-high';
    if (rating >= 3) return 'rating-mid';
    return 'rating-low';
}

function getTierClass(tier) {
    if (!tier) return '';
    return 'tier-' + tier.replace('+', '-plus').replace('X', 'X');
}

function renderWeaponIcon(weapon) {
    if (!weapon) return '<div class="weapon-icon">?</div>';

    const name = getWeaponLocalizedName(weapon);
    const rating = weapon.rating?.overall;
    const ratingDisplay = rating === null ? '?' : (rating || 0).toFixed(1);
    const ratingClass = rating === null ? '' : getRatingClass(rating || 0);

    return `
        <div class="weapon-icon ${ratingClass}" title="${name} (${ratingDisplay})">
            ${weapon.image ? `<img src="${weapon.image}" alt="${name}" loading="lazy">` : name.slice(0, 2)}
        </div>
    `;
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.classList.add('hidden');
    }
}

function showError(message) {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.innerHTML = `<div class="loading-content"><p style="color: #ff6b35;">❌ ${message}</p></div>`;
    }
}

// ================================
// 调试接口（控制台可用）
// ================================
window.SalmonApp = {
    data: AppData,
    reload: init,
    clearCustomScores: () => {
        localStorage.removeItem('salmon_custom_scores');
        location.reload();
    }
};
