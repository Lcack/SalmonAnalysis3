// 排班文件统一使用东八区。只在显示时由浏览器按用户时区格式化。
function parseTimeString(value) {
    if (!value) return null;
    return new Date(value.replaceAll('/', '-').replace(' ', 'T') + ':00+08:00');
}

function parseShift(row) {
    return {
        ...row,
        startTime: parseTimeString(row.Start_time),
        endTime: parseTimeString(row.End_time),
        isBigRun: row.Is_Big_Run === 'true'
    };
}

// 结束时刻归入下一场。传入主表和历史表时，同一场优先使用主表记录。
function nextEvent(rows, now = Date.now()) {
    let result = null;
    for (const row of rows) {
        if (row.endTime > now && (!result || row.startTime < result.startTime)) {
            result = row;
        }
    }
    return result;
}

function forecastShifts(schedules, teams, now = Date.now()) {
    const shifts = new Map();
    function add(row, mode) {
        if (!(row.endTime > now) || !Number.isFinite(row.startTime?.getTime())) return;
        const key = `${mode}:${row.Start_time}`;
        if (!shifts.has(key)) {
            shifts.set(key, { key, mode, start: row.startTime, end: row.endTime });
        }
    }
    for (const row of schedules) add(row, row.isBigRun ? 'CoopBigRun' : 'Coop');
    for (const row of teams) add(row, 'CoopTeamContest');
    return [...shifts.values()].sort((a, b) => a.start - b.start);
}
