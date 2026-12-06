"""把 12.0 解包的普通参数与 Coop 覆盖合并为项目评估使用的 Merge 文件。

普通武器：Merge_WeaponX_Coop...json = deep_merge(WeaponX, WeaponX_Coop)
熊武器：  Bear_WeaponXBear_Coop...json = 原始 Coop 文件（无普通基础文件）
"""
import copy
import json
import os
import re
import shutil

SRC = r'E:/Splatoon/splat3-main/data/parameter/1200/weapon'
DST = r'data/weapon_data_1200'
FAMILIES = ['Shooter', 'Blaster', 'Maneuver', 'Charger', 'Spinner', 'Roller',
            'Brush', 'Slosher', 'Shelter', 'Saber', 'Stringer']
COOP_SUFFIX = '.game__GameParameterTable.json'


def deep_merge(base, override):
    for key, value in override.items():
        if isinstance(value, dict) and key in base and isinstance(base[key], dict):
            deep_merge(base[key], value)
        else:
            base[key] = value
    return base


def normalize(name):
    # 12.0 中 QuickMiddleCoop 少了分隔下划线，统一成 WeaponX_Coop
    return re.sub(r'(?<!_)Coop\.game__GameParameterTable\.json$',
                  '_Coop.game__GameParameterTable.json', name)


def main():
    copied_total = merged_total = bear_total = 0
    for family in FAMILIES:
        src_files = [f for f in os.listdir(SRC)
                     if f.startswith('Weapon' + family) and f.endswith(COOP_SUFFIX)]
        out_dir = os.path.join(DST, family)
        os.makedirs(out_dir, exist_ok=True)
        copied = {}
        for name in src_files:
            target = normalize(name)
            shutil.copyfile(os.path.join(SRC, name), os.path.join(out_dir, target))
            copied[target] = os.path.join(out_dir, target)
            copied_total += 1
        for name, path in sorted(copied.items()):
            if '_Coop' not in name:
                continue
            base_name = name.replace('_Coop', '')
            if base_name in copied:
                with open(copied[base_name], encoding='utf-8') as f:
                    base = json.load(f)
                with open(path, encoding='utf-8') as f:
                    over = json.load(f)
                merged = deep_merge(copy.deepcopy(base), over)
                merged.pop('$parent', None)
                out = os.path.join(out_dir, 'Merge_' + name)
                with open(out, 'w', encoding='utf-8') as f:
                    json.dump(merged, f, ensure_ascii=False, indent=2)
                merged_total += 1
            elif 'Bear' in name:
                out = os.path.join(out_dir, 'Bear_' + name)
                shutil.copyfile(path, out)
                bear_total += 1
            else:
                raise SystemExit('缺少基础文件: ' + name)
    print('复制', copied_total, '合并', merged_total, '熊武器', bear_total)


if __name__ == '__main__':
    main()
