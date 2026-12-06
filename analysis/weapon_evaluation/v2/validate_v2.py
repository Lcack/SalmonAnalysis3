import json,math,pathlib,hashlib,statistics
from evaluate_v2 import HERE,ROOT,AXES,read,scores,semantic_sha,tier_for_score,overall_raw_score,OVERALL_CONFIG,MECHANISM_CORRECTIONS,expected_frozen_dimensions
from scenarios import sequence_time,paint_task,MOB_HP,MOB_DENSITY,MOB_COLUMNS
from workload_sequence import run_workload

def check():
    x=read(HERE/'evaluation.json');current=read(ROOT/'data/weapon_data.json');before=read(HERE/OVERALL_CONFIG['publication_baseline'])
    manual=read(HERE/OVERALL_CONFIG['historical_manual_baseline'])
    mechanism_before=read(HERE/MECHANISM_CORRECTIONS['baseline'])
    assert len(x['weapons'])==71
    assert set(current['weapon'])==set(before['weapon'])
    ordinary_count=0;bear_count=0
    for r in x['weapons']:
        assert r['scores']==scores(r['raw'],x['calibration'])
        assert r['scores']==current['weapon'][r['id']]['rating']['dimensions']
        a=json.loads(json.dumps(current['weapon'][r['id']]))
        b=json.loads(json.dumps(before['weapon'][r['id']]))
        o=r['overall'];rating=current['weapon'][r['id']]['rating']
        assert o['original']==manual['weapon'][r['id']]['rating']['overall']
        assert o['original_tier']==manual['weapon'][r['id']]['rating']['tier']
        for scenario in o['scenarios']:
            raw=overall_raw_score(scenario['frames'],x['overall_calibration'][scenario['id']])
            assert scenario['raw_score']==raw and scenario['score']==round(raw,1)
            assert 1<=raw<=5
        raw_mean=statistics.mean(s['raw_score'] for s in o['scenarios'])
        assert o['raw_mean']==raw_mean and o['recommended']==round(raw_mean,1)
        assert o['model_tier']==tier_for_score(o['recommended'])
        assert o['published']==rating['overall'] and o['published_tier']==rating['tier']
        if r['is_bear']:
            bear_count+=1
            # v3 recomputes dimensions for every evaluated weapon, including
            # Bears, but Bear overall/tier and all non-rating fields stay put.
            assert (a['rating']['overall'],a['rating']['tier'])==(b['rating']['overall'],b['rating']['tier']),('bear_overall_changed',r['id'])
            assert {k:v for k,v in a.items() if k!='rating'}=={k:v for k,v in b.items() if k!='rating'},('bear_non_rating_changed',r['id'])
            assert not o['applied_to_product']
        else:
            ordinary_count+=1
            assert rating['overall']==o['recommended'] and rating['tier']==o['model_tier']
            assert o['applied_to_product']
            b['rating']['overall']=o['recommended'];b['rating']['tier']=o['model_tier']
            b['rating']['dimensions']=r['scores']
            assert a==b,('ordinary_outside_overall_tier_and_dimensions_changed',r['id'])
        # The LACT-450 mechanism correction is still enforced as a named value.
        for correction in MECHANISM_CORRECTIONS['changes']:
            if r['id']==correction['weapon_id']:
                axis=correction['dimension']
                assert r['scores'][axis]==correction['after_score']
                assert rating['dimensions'][axis]==correction['after_score']
        assert r['benchmarks']['boss']['frames']==sum(c['frames'] for c in r['benchmarks']['boss']['cases'])
        assert len(r['benchmarks']['boss']['cases'])==5
        assert r['benchmarks']['boss']['cases'][2]['phases']==[600,500]
        assert r['benchmarks']['mob']['layouts']['grid']['plan']['initial_hp']==list(MOB_HP)
        assert r['benchmarks']['mob']['density']==MOB_DENSITY
        assert r['benchmarks']['mob']['scenario']['columns']==MOB_COLUMNS
        assert all(.5<=s<=5 and math.isfinite(s) for s in r['scores'].values())
        assert r['features']['ground_rate']==r['features']['wall_rate']
        eff=next(m for m in r['modes'] if m['name']==r['selected_modes']['Ink Efficiency']);assert not eff.get('rolling')
        for scenario in r['overall']['scenarios']:
            assert abs(sum(scenario['components_frames'].values())-scenario['frames'])<1e-6
            plans=scenario['task_plan']
            assert abs(plans[0]['initial_ink']-1)<1e-9
            for previous,nxt in zip(plans,plans[1:]):assert abs(previous['remaining_ink']-nxt['initial_ink'])<1e-8
            for plan in plans:
                assert plan['frames']>=1
                assert 0<=plan['remaining_ink']<=1
    for wid in x['excluded']:
        assert current['weapon'][wid]==before['weapon'][wid]==mechanism_before['weapon'][wid]
    assert ordinary_count==63 and bear_count==8 and len(x['excluded'])==2
    assert x['overall_policy']==OVERALL_CONFIG
    assert x['mechanism_corrections']==MECHANISM_CORRECTIONS
    dimension_changes=[(wid,axis,old['rating']['dimensions'][axis],current['weapon'][wid]['rating']['dimensions'][axis])
                       for wid,old in mechanism_before['weapon'].items() if old.get('rating',{}).get('dimensions')
                       for axis in AXES if old['rating']['dimensions'][axis]!=current['weapon'][wid]['rating']['dimensions'][axis]]
    assert len(dimension_changes)>0
    assert any(axis=='Mob Clearing' for _,axis,_,_ in dimension_changes)
    assert ('Stringer_Short_Coop','Range',3.7,3.2) in dimension_changes
    lact=next(r for r in x['weapons'] if r['id']=='Stringer_Short_Coop')
    assert [m['name'] for m in lact['modes']]==['点射','一段蓄力','满蓄力']
    assert all(not m.get('aoe_projectiles') for m in lact['modes'])
    lact_source=read(ROOT/lact['source'])['GameParameters']
    from extract_common import extract
    from field_adapters import _sweep,adapt_modes
    assert len(extract(lact['id'],lact_source,lact['source']))==3
    # 12.0 parameter tables no longer emit the phantom detonation mode, so the
    # bootstrap itself already has three legal charge states.
    legacy=read(HERE.parent/'evaluation.json')
    historical=next(r for r in legacy['weapons'] if r['id']==lact['id'])
    assert len(historical['modes'])==3 and len(adapt_modes(lact['id'],lact_source,historical['modes']))==3
    full=next(m for m in lact['modes'] if m['name']=='满蓄力')
    rad=float(lact_source['spl__BulletStringerParam']['PaintParam']['WidthHalfMax'])
    assert math.isclose(full['paint_area'],3*math.pi*rad**2,abs_tol=1e-9)
    bullet=lact_source['spl__BulletStringerParam'];move=dict(bullet['MoveParam'],SpawnSpeed=bullet['MoveParam']['SpawnSpeedMax'])
    physical,_=_sweep(move,bullet['CollisionParam'])
    assert math.isclose(full['range_extreme_proxy'],physical,abs_tol=1e-9)
    assert lact['scores']['Range']==3.2 and lact['overall']['published']==lact['overall']['recommended']
    assert all(c['population']==63 and c['scale']==[1.0,5.0] and c['overall_version']==OVERALL_CONFIG['version'] for c in x['overall_calibration'].values())
    for path,digest in x['source_manifest'].items():assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==digest
    if 'source_semantic_manifest' in x:
        assert set(x['source_semantic_manifest'])==set(x['source_manifest'])
        for path,digest in x['source_semantic_manifest'].items():assert semantic_sha(ROOT/path)==digest,('source_semantic_hash',path)
    # A .35 charge is indivisible: five one-shot batches require two refills.
    m=dict(name='whole_batch_fixture',damage=100,interval=1,startup=10,recovery=2,
           ink=.35,batch_size=1,batch_charge=10,batch_recovery=2,release_to_swim_frames=2)
    p=run_workload([dict(kind='target',mode=m,phases=[100],label=str(i)) for i in range(5)])
    assert p['refill_count']==2
    assert sequence_time([dict(name='phase_fixture',damage=700,interval=10,startup=2,recovery=2,ink=.1)], [600,500])['actions']==2
    hydra=next(r for r in x['weapons'] if r['id']=='Spinner_Hyper_Coop');mode=next(m for m in hydra['modes'] if m['name']=='满蓄力')
    p=paint_task(mode,1,10);assert p['frames']>=mode['startup'] and p['ink_spent']>=.35-1e-9
    # Tier classification follows the final display score, with no ambiguous
    # shared endpoints between neighboring ranges.
    boundaries={1.0:'C',1.9:'C',2.0:'B',2.9:'B',3.0:'A',3.9:'A',4.0:'S',4.9:'S',5.0:'S+'}
    assert all(tier_for_score(value)==tier for value,tier in boundaries.items())
    assert round(4.96,1)==5.0 and tier_for_score(4.96)=='S+'
    raw_example=[4.94,4.94,4.99]
    assert round(statistics.mean(raw_example),1)==5.0
    assert round(statistics.mean(round(v,1) for v in raw_example),1)==4.9
    anchor=dict(log_low=math.log(1/100),log_high=math.log(1/10))
    assert overall_raw_score(100,anchor)==1 and overall_raw_score(10,anchor)==5
    assert abs(overall_raw_score(math.sqrt(1000),anchor)-3)<1e-12
    return dict(status='passed',weapons=71,dimensions=426,changes=x['changes'],source_hashes=len(x['source_manifest']),
                ordinary_overall_tier_applied=63,bear_objects_preserved=8,random_objects_preserved=2,
                dimensions_recomputed=426,dimensions_changed=x['overall_write_summary']['dimensions_changed'],
                dimension_changes=len(dimension_changes),
                mob_scenario=x['config']['mob_scenario'],
                mechanism_version=MECHANISM_CORRECTIONS['version'],overall_version=OVERALL_CONFIG['version'],
                overall_write_summary=x['overall_write_summary'],
                checks=['five_hp_sum','two_phase_no_overkill_carry','level8_30_target_mob_scenario','level8_weight_composition','level8_spacing_from_large_aabb','six_dimensions_recomputed','exclude_crush_ink_efficiency','same_skill_wall_equals_floor','source_hashes','shared_ink_carry','atomic_charge_refills','mode_specific_exits','cold_start_paint','ordinary_overall_tier_write','bear_overall_tier_preserved','LACT_no_detonation_3_modes','LACT_source_paint_and_no_blast_range','LACT_range_mechanism_value','unrounded_scenario_mean','one_to_five_scale','tier_boundaries_after_rounding'])

if __name__=='__main__':
    result=check();(HERE/'validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print(json.dumps(result,ensure_ascii=False))
