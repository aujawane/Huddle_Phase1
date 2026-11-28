#!/usr/bin/env python3
"""Approved Huddle Preview operations. No Production/config/protection mutations."""
import datetime
import json
import os
from pathlib import Path
import subprocess
import sys
import urllib.parse

ROOT=Path(__file__).resolve().parents[2]
PROJECT='prj_moZRnJvNomJ6oniB04bW7bFI5p4x'
TEAM='team_p20w7fu0bY7JSxZ31UeDK0zv'
BRANCH='feature/searchable-club-tags'
BACKEND='https://yftlnxqiqthfzeawxvzb.supabase.co'
REPORT=ROOT/'docs/preview-deployment.json'

class Preview:
    def __init__(self):
        link=json.loads((ROOT/'.vercel/project.json').read_text())
        assert link['projectId']==PROJECT and link['orgId']==TEAM
        self.token=os.environ.get('VERCEL_TOKEN')
        if not self.token:
            paths=[Path.home()/'Library/Application Support/com.vercel.cli/auth.json',Path.home()/'.local/share/com.vercel.cli/auth.json']
            auth=next((p for p in paths if p.exists()),None)
            if auth is None: raise RuntimeError('Existing Vercel CLI login unavailable')
            self.token=json.loads(auth.read_text()).get('token')
        if not self.token: raise RuntimeError('Vercel token unavailable')
    def request(self,path,method='GET',body=None,**query):
        allowed_get=path in [f'/v9/projects/{PROJECT}',f'/v10/projects/{PROJECT}/env','/v6/deployments'] or path.startswith('/v13/deployments/') or path.startswith('/v3/deployments/') or path.startswith('/v4/aliases/')
        allowed_post=path==f'/v10/projects/{PROJECT}/env' or path=='/v13/deployments'
        assert method=='GET' and allowed_get or method=='POST' and allowed_post
        if method=='POST' and path.endswith('/env'):
            assert isinstance(body,list) and all(e['target']==['preview'] and e.get('gitBranch')==BRANCH for e in body)
            assert {e['key'] for e in body}<={'NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY','HUDDLE_DEMO_MODE','HUDDLE_ENABLE_REMOTE_WRITES','HUDDLE_SITE_URL'}
        if method=='POST' and path=='/v13/deployments':
            assert body['project']==PROJECT and body['gitSource']['ref']==BRANCH and 'target' not in body
        url='https://api.vercel.com'+path+'?'+urllib.parse.urlencode({'teamId':TEAM,**query})
        config='header = '+json.dumps('Authorization: Bearer '+self.token)+'\n'
        args=['curl','--silent','--show-error','--max-time','60','--config','-','--request',method,'--write-out','\n%{http_code}',url]
        if body is not None:
            config+='header = "Content-Type: application/json"\n'+'data-binary = '+json.dumps(json.dumps(body))+'\n'
        response=subprocess.run(args,input=config,text=True,capture_output=True)
        if response.returncode: raise RuntimeError('Vercel request transport failed; output suppressed')
        raw,status=response.stdout.rsplit('\n',1)
        if not status.startswith('2'):
            try: code=json.loads(raw).get('error',{}).get('code','unknown')
            except ValueError: code='unknown'
            message=json.loads(raw).get('error',{}).get('message','')
            for secret in [self.token]+([e['value'] for e in body] if isinstance(body,list) else []):
                message=message.replace(secret,'[redacted]')
            raise RuntimeError(f'Vercel request failed HTTP {status}, code {code}: {message[:450]}')
        return json.loads(raw)
    def verify(self):
        p=self.request(f'/v9/projects/{PROJECT}')
        assert p['id']==PROJECT and p['name']=='huddle-phase1' and p['accountId']==TEAM
        assert p['link']['org']=='aujawane' and p['link']['repo']=='Huddle_Phase1' and p['link']['productionBranch']=='main'
        baseline=json.loads((ROOT/'docs/vercel-readiness.json').read_text())
        assert p['targets']['production']['id']==baseline['productionDeployment']['id']
        assert p.get('ssoProtection')=={'deploymentType':'all_except_custom_domains'}
        return p
    def variables(self):
        data=self.request(f'/v10/projects/{PROJECT}/env',decrypt='false')
        return data if isinstance(data,list) else data['envs']
    def configure(self,origin=None):
        self.verify(); before=self.variables()
        local={}
        for line in (ROOT/'.env.local').read_text().splitlines():
            if line.strip() and not line.lstrip().startswith('#') and '=' in line:
                k,v=line.split('=',1);local[k.strip()]=v.strip().strip('\"\'')
        assert local['NEXT_PUBLIC_SUPABASE_URL'].rstrip('/')==BACKEND
        key=local['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
        assert key.startswith('sb_publishable_') or key.startswith('eyJ')
        if key.startswith('eyJ'):
            import base64
            payload=json.loads(base64.urlsafe_b64decode(key.split('.')[1]+'='*(-len(key.split('.')[1])%4)))
            assert payload['role']=='anon' and payload['ref']=='yftlnxqiqthfzeawxvzb'
        values={'NEXT_PUBLIC_SUPABASE_URL':BACKEND,'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY':key,'HUDDLE_DEMO_MODE':'false','HUDDLE_ENABLE_REMOTE_WRITES':'true' if origin else 'false'}
        if origin:
            parsed=urllib.parse.urlparse(origin)
            assert parsed.scheme=='https' and parsed.hostname.endswith('.vercel.app') and parsed.hostname.startswith('huddle-phase1-') and not parsed.username and not parsed.password and parsed.path in ('','/')
            protected=json.loads((ROOT/'docs/vercel-readiness.json').read_text())['productionDeployment']['alias']
            assert parsed.hostname not in protected
            values['HUDDLE_SITE_URL']=origin.rstrip('/')
        body=[{'key':k,'value':v,'type':'encrypted','target':['preview'],'gitBranch':BRANCH} for k,v in values.items()]
        self.request(f'/v10/projects/{PROJECT}/env','POST',body,upsert='true')
        after=self.variables()
        prod=lambda rows:sorted([json.dumps(e,sort_keys=True) for e in rows if 'production' in (e.get('target') or [])])
        assert prod(before)==prod(after)
        self.verify()
        return {'configuredNames':sorted(values),'scope':'preview','gitBranch':BRANCH,'canonicalOrigin':origin,'managerWritesEnabled':bool(origin),'productionVariablesUnchanged':True,'protectionUnchanged':True}
    def list(self):
        self.verify()
        data=self.request('/v6/deployments',projectId=PROJECT,target='preview',limit=20)
        rows=[d for d in data.get('deployments',[]) if d.get('meta',{}).get('githubCommitRef')==BRANCH or d.get('gitSource',{}).get('ref')==BRANCH]
        return [{k:d.get(k) for k in ('uid','id','url','state','readyState','target','created','meta')} for d in rows]
    def inspect(self,id):
        self.verify()
        d=self.request('/v13/deployments/'+urllib.parse.quote(id,safe=''))
        assert d.get('projectId',PROJECT)==PROJECT and d.get('target')!='production'
        assert d.get('meta',{}).get('githubCommitRef')==BRANCH or d.get('gitSource',{}).get('ref')==BRANCH
        return {k:d.get(k) for k in ('id','url','readyState','target','alias','automaticAliases','aliasAssigned','aliasError','errorCode','errorMessage','gitSource','meta','createdAt','ready','inspectorUrl')}
    def create(self):
        p=self.verify()
        sha=subprocess.check_output(['git','rev-parse',BRANCH],cwd=ROOT,text=True).strip()
        remote=subprocess.check_output(['git','ls-remote','origin','refs/heads/'+BRANCH],cwd=ROOT,text=True).split()[0]
        assert sha==remote and len(sha)==40
        d=self.request('/v13/deployments','POST',{'name':'huddle-phase1','project':PROJECT,'gitSource':{'type':'github','repoId':str(p['link']['repoId']),'ref':BRANCH,'sha':sha}})
        assert d.get('target')!='production'
        return {'id':d.get('id'),'url':d.get('url'),'readyState':d.get('readyState'),'target':d.get('target'),'sourceSha':sha}

def main():
    p=Preview(); mode=sys.argv[1]
    if mode=='bootstrap':result=p.configure()
    elif mode=='configure':result=p.configure(sys.argv[2])
    elif mode=='list':result=p.list()
    elif mode=='inspect':result=p.inspect(sys.argv[2])
    elif mode=='create':result=p.create()
    else:raise RuntimeError('Unknown Preview operation')
    history=json.loads(REPORT.read_text()) if REPORT.exists() else {'projectId':PROJECT,'branch':BRANCH,'operations':[]}
    history['operations'].append({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'operation':mode,'result':result})
    REPORT.write_text(json.dumps(history,indent=2)+'\n')
    print(json.dumps(result,indent=2))
if __name__=='__main__':
    try:main()
    except Exception as e:
        print(str(e) if isinstance(e,RuntimeError) else 'Huddle Preview invariant failed; credentials/response bodies suppressed.')
        raise SystemExit(1)
