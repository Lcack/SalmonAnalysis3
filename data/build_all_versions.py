"""合并 splat3 各版本的主武器 PVP+PVE 参数，供评分与网页原始数据查看。

每个版本输出 data/weapon_data_{version}/{Family}/Merge_*.json 或 Bear_*.json。
PVE 的 Coop 文件覆盖 PVP 普通文件中的同名字段（deep merge，coop 优先）。
"""
import copy
import json
import os
import re
import sys

SRC = r'E:/Splatoon/splat3-main/data/parameter'
DST = 'data'
FAMILIES = ['Shooter', 'Blaster', 'Maneuver', 'Charger', 'Spinner', 'Roller',
            'Brush', 'Slosher', 'Shelter', 'Saber', 'Stringer']
SUFFIX = '.game__GameParameterTable.json'


def deep_merge(base, override):
    for key, value in override.items():
        if isinstance(value, dict) and key in base and isinstance(base[key], dict):
            deep_merge(base[key], value)
        else:
            base[key] = value
    return base


def normalize(name):
    return re.sub(r'(?<!_)Coop' + re.escape(SUFFIX) + '$', '_Coop' + SUFFIX, name)


def weapon_id(name):
    # Merge_WeaponShooterNormal_Coop... -> Shooter_Normal_Coop
    body = name
    if body.startswith('Merge_'):
        body = body[len('Merge_'):]
    elif body.startswith('Bear_'):
        body = body[len('Bear_'):]
    body = body.replace('_Coop' + SUFFIX, '')
    if body.startswith('Weapon'):
        body = body[len('Weapon'):]
    for fam in FAMILIES:
        if body.startswith(fam):
            variant = body[len(fam):]
            return f'{fam}_{variant}_Coop'
    return None


def build_version(version):
    src = os.path.join(SRC, version, 'weapon')
    out_root = os.path.join(DST, f'weapon_data_{version}')
    if not os.path.isdir(src):
        return None
    files = {}
    for fam in FAMILIES:
        for name in os.listdir(src):
            if not name.startswith('Weapon' + fam) or not name.endswith(SUFFIX):
                continue
            files[normalize(name)] = os.path.join(src, name)
    merged_ids = []
    for fam in FAMILIES:
        fam_files = {n: p for n, p in files.items() if n.startswith('Weapon' + fam)}
        if not fam_files:
            continue
        out_dir = os.path.join(out_root, fam)
        os.makedirs(out_dir, exist_ok=True)
        for name, path in fam_files.items():
            if '_Coop' not in name:
                continue
            base_name = name.replace('_Coop', '')
            if base_name in fam_files:
                out_name = 'Merge_' + name
                out_path = os.path.join(out_dir, out_name)
                if os.path.exists(out_path):
                    # 11.1/12.0 等已有手工合并结果，保留原文件不覆盖
                    wid = weapon_id(out_name)
                    if wid:
                        merged_ids.append(wid)
                    continue
                with open(fam_files[base_name], encoding='utf-8') as f:
                    base = json.load(f)
                with open(path, encoding='utf-8') as f:
                    over = json.load(f)
                merged = deep_merge(copy.deepcopy(base), over)
                merged.pop('$parent', None)
                with open(out_path, 'w', encoding='utf-8') as f:
                    json.dump(merged, f, ensure_ascii=False, indent=2)
            elif 'Bear' in name:
                out_name = 'Bear_' + name
                out_path = os.path.join(out_dir, out_name)
                if os.path.exists(out_path):
                    wid = weapon_id(out_name)
                    if wid:
                        merged_ids.append(wid)
                    continue
                with open(path, encoding='utf-8') as f:
                    data = json.load(f)
                data.pop('$parent', None)
                with open(out_path, 'w', encoding='utf-8') as f:
                    json.dump(data, f, ensure_ascii=False, indent=2)
            else:
                continue
            wid = weapon_id(out_name)
            if wid:
                merged_ids.append(wid)
    return sorted(merged_ids)


def main():
    versions = sorted([d for d in os.listdir(SRC)
                       if os.path.isdir(os.path.join(SRC, d, 'weapon'))])
    index = {'latest': '1200', 'versions': {}, 'families': FAMILIES}
    total = 0
    for version in versions:
        ids = build_version(version)
        if ids is None:
            continue
        # 只保留能被当前 71 把评估武器覆盖的版本
        index['versions'][version] = ids
        total += len(ids)
        print(version, len(ids))
    with open(os.path.join(DST, 'weapon_versions.json'), 'w', encoding='utf-8') as f:
        json.dump(index, f, ensure_ascii=False, indent=2)
    print('版本数', len(index['versions']), '武器条目', total)


if __name__ == '__main__':
    main()
