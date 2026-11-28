#!/usr/bin/env python3
"""Owner-approved Huddle Production env correction only. Never deploys or prints keys."""
from importlib.machinery import SourceFileLoader
from pathlib import Path
import datetime
import json
import os
import subprocess
import sys
import urllib.parse

ROOT=Path(__file__).resolve().parents[2]
m=SourceFileLoader('huddle_preview',str(Path(__file__).with_name('preview-vercel.py'))).load_module()
ORIGIN='https://huddle-phase1.vercel.app'

def main():
    if os.environ.get('HUDDLE_APPROVE_PRODUCTION_ENV')!='true':
        raise RuntimeError('Explicit Production-only environment approval is required.')
    api=m.Preview();project_before=api.verify();before=api.variables()
    def detail(row):
        url='https://api.vercel.com/v1/projects/'+m.PROJECT+'/env/'+urllib.parse.quote(row['id'],safe='')+'?'+urllib.parse.urlencode({'teamId':m.TEAM})
        config='header = '+json.dumps('Authorization: Bearer '+api.token)+'\n'
        response=subprocess.run(['curl','--silent','--show-error','--fail','--max-time','30','--config','-',url],input=config,text=True,capture_output=True)
        if response.returncode:raise RuntimeError('Environment readback failed; response suppressed.')
        return json.loads(response.stdout)['value']
    preview=[e for e in before if e['key']=='NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY' and e.get('target')==['preview'] and e.get('gitBranch')==m.BRANCH]
    assert len(preview)==1
    key=detail(preview[0]);assert isinstance(key,str) and key.startswith(('sb_publishable_','eyJ')) and not key.startswith('sb_secret_')
    local={}
    for line in (ROOT/'.env.local').read_text().splitlines():
        if line.strip() and not line.lstrip().startswith('#') and '=' in line:
            name,value=line.split('=',1);local[name.strip()]=value.strip().strip('\"\'')
    assert local['NEXT_PUBLIC_SUPABASE_URL'].rstrip('/')==m.BACKEND
    assert key==local['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
    if key.startswith('eyJ'):
        import base64
        payload=json.loads(base64.urlsafe_b64decode(key.split('.')[1]+'='*(-len(key.split('.')[1])%4)))
        assert payload['role']=='anon' and payload['ref']=='yftlnxqiqthfzeawxvzb'
    # Successful gateway authentication proves the opaque public key is accepted by Huddle.
    config='header = '+json.dumps('apikey: '+key)+'\n'
    probe=subprocess.run(['curl','--silent','--show-error','--max-time','30','--config','-','--output','/dev/null','--write-out','%{http_code}',m.BACKEND+'/auth/v1/settings'],input=config,text=True,capture_output=True)
    assert probe.returncode==0 and probe.stdout.strip()=='200'
    values={'NEXT_PUBLIC_SUPABASE_URL':m.BACKEND,'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY':key,'HUDDLE_DEMO_MODE':'false','HUDDLE_ENABLE_REMOTE_WRITES':'true','HUDDLE_SITE_URL':ORIGIN}
    # Refuse a multi-environment row to prevent upsert affecting another environment.
    assert all(e.get('target')==['production'] and not e.get('gitBranch') for e in before if e['key'] in values and 'production' in (e.get('target') or []))
    body=[{'key':name,'value':value,'type':'encrypted','target':['production']} for name,value in values.items()]
    assert len(body)==5 and all(e['target']==['production'] and 'gitBranch' not in e for e in body)
    url='https://api.vercel.com/v10/projects/'+m.PROJECT+'/env?'+urllib.parse.urlencode({'teamId':m.TEAM,'upsert':'true'})
    config='header = '+json.dumps('Authorization: Bearer '+api.token)+'\nheader = "Content-Type: application/json"\ndata-binary = '+json.dumps(json.dumps(body))+'\n'
    response=subprocess.run(['curl','--silent','--show-error','--max-time','60','--config','-','--request','POST','--write-out','\n%{http_code}',url],input=config,text=True,capture_output=True)
    if response.returncode or not response.stdout.rsplit('\n',1)[-1].startswith('2'):raise RuntimeError('Production environment correction failed; credential-bearing response suppressed.')
    after=api.variables()
    nonproduction=lambda rows:sorted(json.dumps(e,sort_keys=True) for e in rows if 'production' not in (e.get('target') or []))
    assert nonproduction(before)==nonproduction(after)
    verified=[]
    for name,expected in values.items():
        rows=[e for e in after if e['key']==name and e.get('target')==['production'] and not e.get('gitBranch')]
        assert len(rows)==1 and detail(rows[0])==expected
        verified.append({'name':name,'scope':['production'],'value':'[public key withheld; matches verified Preview key and authenticates to Huddle]' if 'KEY' in name else expected,'verified':True})
    project_after=api.verify()
    assert project_before['targets']['production']['id']==project_after['targets']['production']['id']
    assert project_before.get('ssoProtection')==project_after.get('ssoProtection')
    output={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'projectId':m.PROJECT,'projectName':'huddle-phase1','backend':'yftlnxqiqthfzeawxvzb','variables':verified,'publicKeyMatchesPreview':True,'publicKeyVerifiedWithHuddleGateway':True,'previewAndDevelopmentUnchanged':True,'productionDeploymentUnchanged':True,'deploymentProtectionUnchanged':True,'deploymentInitiated':False,'secretsPrintedOrPersisted':False}
    (ROOT/'docs/production-environment-verification.json').write_text(json.dumps(output,indent=2)+'\n')
    print(json.dumps(output,indent=2))

if __name__=='__main__':
    try:main()
    except Exception:
        print('Huddle Production environment verification failed; credentials and responses suppressed. Inspect read-only state before retrying.')
        sys.exit(1)
