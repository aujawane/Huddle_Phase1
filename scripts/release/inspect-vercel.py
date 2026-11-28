#!/usr/bin/env python3
"""Read-only inspection of the pinned Huddle Vercel project; never save credentials."""
import datetime
import json
import os
from pathlib import Path
import urllib.parse
import subprocess

ROOT = Path(__file__).resolve().parents[2]
PROJECT = 'prj_moZRnJvNomJ6oniB04bW7bFI5p4x'
TEAM = 'team_p20w7fu0bY7JSxZ31UeDK0zv'
HUDDLE_URL = 'https://yftlnxqiqthfzeawxvzb.supabase.co'
ALLOWED = {'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'HUDDLE_SITE_URL', 'HUDDLE_DEMO_MODE', 'HUDDLE_ENABLE_REMOTE_WRITES'}

def main():
    link = json.loads((ROOT/'.vercel/project.json').read_text())
    assert link['projectId'] == PROJECT and link['orgId'] == TEAM
    token = os.environ.get('VERCEL_TOKEN')
    if not token:
        paths = [Path.home()/'Library/Application Support/com.vercel.cli/auth.json', Path.home()/'.local/share/com.vercel.cli/auth.json']
        auth_path = next((p for p in paths if p.exists()), None)
        if auth_path is None:
            raise RuntimeError('Existing Vercel CLI authentication is unavailable; sign in to Vercel CLI for read-only Huddle inspection.')
        token = json.loads(auth_path.read_text()).get('token')
    if not token:
        raise RuntimeError('Vercel CLI credential is unavailable.')
    def get(path, **params):
        if not (path.startswith(f'/v9/projects/{PROJECT}') or path.startswith(f'/v10/projects/{PROJECT}/env') or path.startswith(f'/v1/projects/{PROJECT}/env/')):
            raise RuntimeError('Only pinned Huddle project endpoints are permitted.')
        url = 'https://api.vercel.com'+path+'?'+urllib.parse.urlencode({'teamId':TEAM, **params})
        config='header = '+json.dumps('Authorization: Bearer '+token)+'\n'
        response=subprocess.run(['curl','--silent','--show-error','--fail','--max-time','30','--config','-',url],input=config,text=True,capture_output=True)
        if response.returncode: raise RuntimeError('Huddle read-only Vercel request failed; response suppressed.')
        return json.loads(response.stdout)
    project=get(f'/v9/projects/{PROJECT}')
    assert project['id']==PROJECT and project['name']=='huddle-phase1' and project['accountId']==TEAM
    repo=project.get('link',{})
    assert repo.get('repo')=='Huddle_Phase1' and repo.get('org')=='aujawane'
    data=get(f'/v10/projects/{PROJECT}/env',decrypt='false')
    if not isinstance(data,list) and (not isinstance(data,dict) or 'envs' not in data):
        raise RuntimeError('Unexpected Vercel environment response shape.')
    entries=data if isinstance(data,list) else data['envs']
    assert isinstance(entries,list)
    local={}
    for line in (ROOT/'.env.local').read_text().splitlines():
        if line.strip() and not line.lstrip().startswith('#') and '=' in line:
            name,value=line.split('=',1); local[name.strip()]=value.strip().strip('\"\'')
    variables=[]
    for env in entries:
        row={k:env.get(k) for k in ('key','target','gitBranch','type')}
        if env['key'] in ALLOWED:
            detail=get(f'/v1/projects/{PROJECT}/env/{urllib.parse.quote(env["id"],safe="")}')
            value=detail.get('value')
            if not isinstance(value,str): row['verification']='value unavailable'
            elif env['key']=='NEXT_PUBLIC_SUPABASE_URL': row['isExactHuddleUrl']=value.rstrip('/')==HUDDLE_URL
            elif 'KEY' in env['key']:
                row['isPublicKeyFormat']=value.startswith(('sb_publishable_','eyJ')) and not value.startswith('sb_secret_')
                row['matchesVerifiedLocalPublicKey']=value==local.get('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY')
            elif env['key']=='HUDDLE_SITE_URL':
                parsed=urllib.parse.urlparse(value)
                row['canonicalOrigin']=f'{parsed.scheme}://{parsed.netloc}' if parsed.scheme=='https' and parsed.hostname and not parsed.username and not parsed.password else 'invalid non-HTTPS origin'
            else: row['isExpectedValue']=value==('true' if env['key']=='HUDDLE_ENABLE_REMOTE_WRITES' else 'false')
        else:
            row['verification']='metadata only; value not retrieved'
        variables.append(row)
    production=project.get('targets',{}).get('production',{})
    before=json.loads((ROOT/'docs/vercel-readiness.json').read_text())
    result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'project':{'id':PROJECT,'name':project['name'],'accountId':TEAM,'framework':project.get('framework'),'nodeVersion':project.get('nodeVersion'),'repository':{k:repo.get(k) for k in ('repo','org','productionBranch')},'ssoProtection':project.get('ssoProtection')},'productionDeployment':{k:production.get(k) for k in ('id','url','readyState','alias')},'productionUnchangedSincePriorAudit':production.get('id')==before['productionDeployment']['id'],'variables':variables,'requiredNames':sorted(ALLOWED-{'NEXT_PUBLIC_SUPABASE_ANON_KEY'}),'missingUnscopedByEnvironment':{target:[key for key in sorted(ALLOWED-{'NEXT_PUBLIC_SUPABASE_ANON_KEY'}) if not any(e['key']==key and target in (e.get('target') or []) and not e.get('gitBranch') for e in entries)] for target in ('development','preview','production')},'missingForFeaturePreview':[key for key in sorted(ALLOWED-{'NEXT_PUBLIC_SUPABASE_ANON_KEY'}) if not any(e['key']==key and 'preview' in (e.get('target') or []) and e.get('gitBranch') in (None,'feature/searchable-club-tags') for e in entries)],'writesPerformed':False,'secretValuesSaved':False}
    (ROOT/'docs/release-vercel-audit.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))

if __name__=='__main__':
    try: main()
    except Exception as error:
        print('Read-only Huddle Vercel audit failed:',type(error).__name__,'; credentials and response bodies suppressed.')
        raise SystemExit(1)
