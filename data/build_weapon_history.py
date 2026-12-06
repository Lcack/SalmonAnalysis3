"""为每把武器生成跨版本参数变化索引。

输出 data/weapon_raw_changes/{weapon_id}.json：
  versions: 该武器存在的版本（升序）
  params:   {参数路径: [[版本, 值], ...]}，只记录首次出现和每次变化
"""
import json
import os

VERSIONS = json.load(open('data/weapon_versions.json', encoding='utf-8'))
OUT = 'data/weapon_raw_changes'
os.makedirs(OUT, exist_ok=True)
FAMILIES = VERSIONS['families']


def version_key(v):
    return int(v)


def flatten(obj, prefix=''):
    out = {}
    if isinstance(obj, dict):
        for k, v in obj.items():
            key = f'{prefix}.{k}' if prefix else k
            out.update(flatten(v, key))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            key = f'{prefix}[{i}]'
            out.update(flatten(v, key))
    else:
        out[prefix] = obj
    return out


def merge_path(version, wid):
    family, variant, _ = wid.split('_')
    d = os.path.join('data', f'weapon_data_{version}', family)
    name = (f'Bear_Weapon{family}Bear_Coop' if variant == 'Bear'
            else f'Merge_Weapon{family}{variant}_Coop') + '.game__GameParameterTable.json'
    return os.path.join(d, name)


def main():
    weapons = {}
    for version, ids in VERSIONS['versions'].items():
        for wid in ids:
            weapons.setdefault(wid, []).append(version)
    total = 0
    for wid, vers in sorted(weapons.items()):
        vers = sorted(vers, key=version_key)
        params = {}
        for version in vers:
            path = merge_path(version, wid)
            flat = {}
            if os.path.exists(path):
                data = json.load(open(path, encoding='utf-8'))
                flat = flatten(data.get('GameParameters', data))
            for key, value in flat.items():
                params.setdefault(key, {})[version] = value
        changes = {}
        for key, seq in params.items():
            points = []
            last = object()
            for version in vers:
                value = seq.get(version, '<absent>')
                if value != last:
                    points.append([version, value])
                    last = value
            if len(points) > 1:
                changes[key] = points
        out = {'weapon': wid, 'versions': vers, 'param_count': len(params), 'params': changes}
        with open(os.path.join(OUT, wid + '.json'), 'w', encoding='utf-8') as f:
            json.dump(out, f, ensure_ascii=False, indent=1)
        total += len(changes)
    index = {'weapons': sorted(weapons), 'files': {w: f'data/weapon_raw_changes/{w}.json' for w in sorted(weapons)}}
    with open('data/weapon_raw_changes_index.json', 'w', encoding='utf-8') as f:
        json.dump(index, f, ensure_ascii=False, indent=1)
    print('武器数', len(weapons), '变化参数条目', total)


if __name__ == '__main__':
    main()
