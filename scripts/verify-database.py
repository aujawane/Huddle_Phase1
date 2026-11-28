#!/usr/bin/env python3
"""Read-only post-migration verification of the approved Huddle contract."""
import json
from pathlib import Path
import runpy

root = Path(__file__).resolve().parents[1]
context = runpy.run_path(str(root / 'scripts/inspect-supabase.py'))
report = context['report']
assert [(x['version'], x['name']) for x in report['migrations']] == [
    ('0001','initial_schema'), ('0002','catalog_and_manager_security'), ('0003','reference_data'), ('0004','club_logos'), ('0005','searchable_tags')]
tables = [r for r in report['relations'] if r['schema']=='public' and r['relkind']=='r']
assert len(tables)==10 and all(r['rls'] for r in tables)
query = """SELECT
(select count(*) from public.university) as universities,
(select count(*) from public.category_type) as category_types,
(select count(*) from public.category) as categories,
(select count(*) from public.category where tag_origin='official' and tag_status='active') as official_tags,
(select count(distinct type_id) from public.category where tag_origin='official') as official_groups,
(select count(*) from public.club) as clubs,
(select count(*) from public.manager) as managers,
(select count(*) from public.meeting) as meetings,
pg_catalog.has_function_privilege('anon','public.save_club(bigint,jsonb)','execute') as anon_save,
pg_catalog.has_function_privilege('authenticated','public.save_club(bigint,jsonb)','execute') as authenticated_save,
pg_catalog.has_function_privilege('anon','public.delete_club(bigint)','execute') as anon_delete,
pg_catalog.has_table_privilege('authenticated','public.club_manager','insert') as can_assign_owner,
pg_catalog.has_table_privilege('authenticated','public.club','update') as direct_club_update
"""
result = context['request'](f"/projects/{context['REF']}/database/query/read-only",query)[0]
assert result['universities']==10 and result['category_types']>=8 and result['categories']>=144 and result['official_tags']==70 and result['official_groups']==8
assert result['clubs'] >= 0 and result['managers'] >= 0 and result['meetings'] >= 0
assert result['anon_save'] is False and result['anon_delete'] is False
assert result['authenticated_save'] is True and result['can_assign_owner'] is False and result['direct_club_update'] is False
(root/'docs/database-verification-results.json').write_text(json.dumps(result,indent=2)+'\n')
print('Read-only post-migration checks passed:',json.dumps(result))
