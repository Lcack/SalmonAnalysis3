"""生成可双击打开的自包含武器原始数据预览页。

数据全部内嵌，file:// 下不需要 fetch。
输出：preview/weapon-raw-viewer.html
"""
import json
import os

DATA_JSON = json.load(open('data/weapon_versions.json', encoding='utf-8'))
WEAPON_META = json.load(open('data/weapon_data.json', encoding='utf-8'))['weapon']
FAMILIES = DATA_JSON['families']
OUT = 'preview/weapon-raw-viewer.html'


def flatten(obj, prefix='', out=None):
    if out is None:
        out = {}
    if obj is None or not isinstance(obj, (dict, list)):
        out[prefix] = obj
        return out
    if isinstance(obj, list):
        for i, v in enumerate(obj):
            flatten(v, f'{prefix}[{i}]', out)
    else:
        for k, v in obj.items():
            flatten(v, f'{prefix}.{k}' if prefix else k, out)
    return out


def merge_path(version, wid):
    family, variant, _ = wid.split('_')
    name = (f'Bear_Weapon{family}Bear_Coop' if variant == 'Bear'
            else f'Merge_Weapon{family}{variant}_Coop') + '.game__GameParameterTable.json'
    return os.path.join('data', f'weapon_data_{version}', family, name)


def build_data():
    order = {f: i for i, f in enumerate(FAMILIES)}
    weapons = []
    for wid, meta in WEAPON_META.items():
        if '_Coop' not in wid or meta.get('type') == '?':
            continue
        family = wid.split('_')[0]
        if family not in order:
            continue
        weapons.append({'id': wid, 'name': meta.get('name_zh') or wid, 'type': family,
                        'order': (order[family], meta.get('name_zh') or wid)})
    weapons.sort(key=lambda w: w['order'])
    for w in weapons:
        del w['order']

    params = {}
    for w in weapons:
        wid = w['id']
        per_version = {}
        for version, ids in DATA_JSON['versions'].items():
            if wid not in ids:
                continue
            path = merge_path(version, wid)
            if not os.path.exists(path):
                continue
            data = json.load(open(path, encoding='utf-8'))
            per_version[version] = flatten(data.get('GameParameters', data))
        params[wid] = per_version

    payload = {
        'versions': sorted(DATA_JSON['versions'], key=int),
        'weapons': weapons,
        'params': params,
    }
    return payload


HTML = r'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>武器原始数据 · 本地预览</title>
<style>
:root {
  --bg: #0d0d0d; --panel: #1b1b1b; --panel2: #242424; --line: #333;
  --text: #e8e8e8; --muted: #b0b0b0; --yellow: #eaff00; --cyan: #23e6d0;
}
* { box-sizing: border-box; }
body {
  margin: 0; background: var(--bg); color: var(--text);
  font-family: "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif;
  min-height: 100vh;
}
header {
  position: sticky; top: 0; z-index: 10;
  display: flex; flex-wrap: wrap; align-items: center; gap: 1rem;
  padding: 1rem 1.4rem; background: rgba(13,13,13,.96);
  border-bottom: 2px solid var(--yellow);
}
header h1 { font-size: 1.1rem; margin: 0; color: var(--yellow); }
header .spacer { flex: 1; }
label { display: flex; align-items: center; gap: .45rem; font-size: .85rem; color: var(--muted); }
select, input {
  background: var(--panel2); color: var(--text); border: 1px solid var(--line);
  border-radius: 6px; padding: .35rem .55rem; font-size: .85rem;
}
input { width: 18rem; }
main { padding: 1.2rem 1.4rem 3rem; display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 1.2rem; }
@media (max-width: 1100px) { main { grid-template-columns: 1fr; } }
section { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 1rem; min-width: 0; }
section h2 { font-size: 1rem; margin: 0 0 .6rem; color: var(--yellow); display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
section h2 small { color: var(--muted); font-weight: normal; font-size: .78rem; }
.table-wrap { max-height: 62vh; overflow: auto; border: 1px solid var(--line); border-radius: 8px; }
table { width: 100%; border-collapse: collapse; font-size: .78rem; }
th { position: sticky; top: 0; z-index: 1; background: var(--panel2); color: var(--muted); text-align: left; padding: .4rem .6rem; }
td { padding: .28rem .6rem; border-top: 1px solid rgba(255,255,255,.05); vertical-align: top; word-break: break-all; font-family: ui-monospace, Consolas, monospace; }
td:first-child { color: var(--muted); width: 52%; }
td:last-child { color: var(--text); }
.changes { max-height: 62vh; overflow: auto; font-size: .78rem; }
.change-row { display: flex; gap: 1rem; padding: .35rem 0; border-top: 1px solid rgba(255,255,255,.05); }
.change-row code { flex: 0 0 42%; color: var(--muted); word-break: break-all; }
.change-row .values { color: var(--text); word-break: break-all; }
.arrow { color: var(--yellow); margin: 0 .2rem; }
.empty { color: var(--muted); font-size: .85rem; padding: .5rem 0; }
.badge { color: var(--cyan); }
</style>
</head>
<body>
<header>
  <h1>武器原始数据 · 本地预览</h1>
  <label>武器 <select id="weapon-select"></select></label>
  <label>版本 <select id="version-select"></select></label>
  <label><input id="filter" type="search" placeholder="筛选参数名或值"></label>
  <span class="spacer"></span>
  <span class="badge" id="status"></span>
</header>
<main>
  <section>
    <h2>原始参数 <small id="param-count"></small></h2>
    <div class="table-wrap">
      <table id="param-table"><thead><tr><th>参数名</th><th>参数值</th></tr></thead><tbody></tbody></table>
    </div>
  </section>
  <section>
    <h2>随版本变化的参数 <small id="change-count"></small></h2>
    <div class="changes" id="change-list"></div>
  </section>
</main>
<script id="raw-data" type="application/json">__DATA__</script>
<script>
const DATA = JSON.parse(document.getElementById('raw-data').textContent);
const TYPE_NAMES = {
  Shooter: '射击枪', Blaster: '爆破枪', Maneuver: '机动枪', Charger: '蓄力狙击枪',
  Spinner: '旋转枪', Roller: '滚筒', Brush: '画笔', Slosher: '泼桶',
  Shelter: '防空伞', Saber: '刮水刀', Stringer: '猎鱼弓'
};
const weaponSelect = document.getElementById('weapon-select');
const versionSelect = document.getElementById('version-select');
const filterInput = document.getElementById('filter');
const statusEl = document.getElementById('status');

function esc(v) {
  return String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function fmt(v) {
  if (v === '<absent>') return '（无）';
  if (v === null) return 'null';
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}
function formatVersion(version) {
  const v = String(version || '');
  if (v.length === 4) {
    const minor = v.slice(2) === '00' ? '0' : v.slice(2);
    return `${v.slice(0, 2)}.${minor}`;
  }
  if (v.length === 3) return `${v[0]}.${v.slice(1)}`;
  return v;
}
function versionsOf(wid) {
  return Object.keys(DATA.params[wid] || {}).sort((a, b) => parseInt(a) - parseInt(b));
}

function init() {
  const groups = {};
  DATA.weapons.forEach(w => {
    (groups[w.type] = groups[w.type] || []).push(w);
  });
  weaponSelect.innerHTML = Object.keys(groups).map(type =>
    `<optgroup label="${esc(TYPE_NAMES[type] || type)}">` +
    groups[type].map(w => `<option value="${esc(w.id)}">${esc(w.name)}</option>`).join('') +
    '</optgroup>'
  ).join('');
  weaponSelect.value = DATA.weapons[0]?.id || '';
  renderVersions();
  renderAll();
}
function renderVersions() {
  const wid = weaponSelect.value;
  const vers = versionsOf(wid);
  versionSelect.innerHTML = vers.slice().reverse().map(v => `<option value="${v}">${formatVersion(v)}</option>`).join('');
  versionSelect.value = vers[vers.length - 1] || '';
}
function renderAll() {
  renderParams();
  renderChanges();
}
function renderParams() {
  const wid = weaponSelect.value;
  const version = versionSelect.value;
  const params = (DATA.params[wid] || {})[version] || {};
  const filter = filterInput.value.trim().toLowerCase();
  const keys = Object.keys(params).sort();
  const rows = keys.filter(k => {
    if (!filter) return true;
    return k.toLowerCase().includes(filter) || fmt(params[k]).toLowerCase().includes(filter);
  }).map(k => `<tr><td>${esc(k)}</td><td>${esc(fmt(params[k]))}</td></tr>`).join('');
  document.querySelector('#param-table tbody').innerHTML = rows;
  document.getElementById('param-count').textContent = `共 ${keys.length} 个参数` + (filter ? `，匹配 ${keys.filter(k => k.toLowerCase().includes(filter) || fmt(params[k]).toLowerCase().includes(filter)).length} 个` : '');
  statusEl.textContent = `${formatVersion(version)} · ${keys.length} params`;
}
function renderChanges() {
  const wid = weaponSelect.value;
  const byVer = DATA.params[wid] || {};
  const vers = versionsOf(wid);
  const keys = new Set();
  vers.forEach(v => Object.keys(byVer[v]).forEach(k => keys.add(k)));
  const changes = [];
  keys.forEach(k => {
    const points = [];
    let last;
    vers.forEach(v => {
      const value = (k in byVer[v]) ? byVer[v][k] : '<absent>';
      const sig = JSON.stringify(value);
      if (sig !== last) { points.push([v, value]); last = sig; }
    });
    if (points.length > 1) changes.push([k, points]);
  });
  changes.sort((a, b) => a[0].localeCompare(b[0]));
  document.getElementById('change-count').textContent = `${changes.length} 个参数`;
  document.getElementById('change-list').innerHTML = changes.length ? changes.map(([k, points]) =>
    `<div class="change-row"><code>${esc(k)}</code><div class="values">` +
    points.map(([v, value]) => `<span class="badge">${esc(formatVersion(v))}</span>=${esc(fmt(value))}`).join('<span class="arrow">→</span>') +
    '</div></div>'
  ).join('') : '<p class="empty">该武器在各版本中没有参数变化</p>';
}
weaponSelect.addEventListener('change', () => { renderVersions(); renderAll(); });
versionSelect.addEventListener('change', renderParams);
filterInput.addEventListener('input', renderParams);
init();
</script>
</body>
</html>'''

if __name__ == '__main__':
    payload = build_data()
    raw = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    html = HTML.replace('__DATA__', raw)
    os.makedirs('preview', exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(html)
    print('输出', OUT, f'{os.path.getsize(OUT)/1024/1024:.1f} MB',
          '武器', len(payload['weapons']), '版本', len(payload['versions']))
