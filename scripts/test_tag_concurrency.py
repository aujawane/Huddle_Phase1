"""Concurrent transactions in the disposable local PostgreSQL cluster only."""
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor

def run_tag_concurrency(psql, root):
    def sql(query, capture=False):
        result = subprocess.run([*psql, '-Atq', '-c', query], cwd=root, text=True, capture_output=True, check=True)
        return result.stdout.strip() if capture else None
    ids=[]
    for suffix in ['71','72']:
        uid='00000000-0000-0000-0000-0000000000'+suffix
        sql(f"insert into auth.users values('{uid}','race-{suffix}@example.test')")
        result=sql(f"set role authenticated; select set_config('request.jwt.claim.sub','{uid}',false); select public.save_club(null,jsonb_build_object('university_id',(select min(university_id) from public.university),'name','Concurrency Club {suffix}','description','','status','pending','categories','[]'::jsonb,'meetings','[]'::jsonb,'links','[]'::jsonb))",True)
        ids.append(int(result.splitlines()[-1]))
    def writer(index):
        suffix=['71','72'][index]
        spelling=['Concurrency Robotics','  CONCURRENCY   robotics  '][index]
        sql(f"begin; set local role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000{suffix}',true); select public.save_club({ids[index]},jsonb_build_object('university_id',(select min(university_id) from public.university),'name','Concurrency Club {suffix}','description','','status','pending','categories','[]'::jsonb,'custom_tags',jsonb_build_array('{spelling}'),'meetings','[]'::jsonb,'links','[]'::jsonb)); select pg_sleep(0.3); commit;")
    with ThreadPoolExecutor(max_workers=2) as executor:
        list(executor.map(writer,[0,1]))
    result=json.loads(sql("select json_build_object('tags',(select count(*) from public.category where normalized_name='concurrency robotics'),'assignments',(select count(*) from public.club_category cc join public.category c using(category_id) where c.normalized_name='concurrency robotics'))",True))
    assert result=={'tags':1,'assignments':2},result
    sql(f"delete from public.club where club_id in ({ids[0]},{ids[1]}); delete from public.category where normalized_name='concurrency robotics'; delete from auth.users where email in ('race-71@example.test','race-72@example.test')")
    print('Concurrent case/whitespace duplicate creation: one category, two authorized assignments.',flush=True)
