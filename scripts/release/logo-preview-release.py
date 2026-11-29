#!/usr/bin/env python3
"""Pinned logo/deletion Preview operations; never deploys or configures Production."""
from importlib.machinery import SourceFileLoader
from pathlib import Path
import json,subprocess,urllib.parse,datetime,sys
m=SourceFileLoader('huddle_preview',str(Path(__file__).with_name('preview-vercel.py'))).load_module()
BRANCH='feature/logo-deletion-ux'
ORIGIN='https://huddle-phase1-git-feature-logo-deletion-ux-aujawanes-projects.vercel.app'
PRODUCTION='dpl_DwmZZzArfLTzNgnDnuFMmK2zMB8g'
SHA=subprocess.check_output(['git','rev-parse','be1b64e'],cwd=m.ROOT,text=True).strip()
class LogoPreview:
 def __init__(self):self.api=m.Preview();self.token=self.api.token
 def verify(self):
  p=self.api.request('/v9/projects/'+m.PROJECT)
  assert p['id']==m.PROJECT and p['accountId']==m.TEAM and p['name']=='huddle-phase1'
  assert p['link']['org']=='aujawane' and p['link']['repo']=='Huddle_Phase1' and p['link']['productionBranch']=='main'
  assert p['targets']['production']['id']==PRODUCTION and p.get('ssoProtection')=={'deploymentType':'all_except_custom_domains'} and not p.get('protectionBypass')
  return p
 def request(self,path,method='GET',body=None,**query):
  allowed=(method=='GET' and (path.startswith('/v1/projects/'+m.PROJECT+'/env/') or path.startswith('/v13/deployments/') or path.startswith('/v4/aliases/'))) or (method=='POST' and path in ['/v10/projects/'+m.PROJECT+'/env','/v13/deployments'])
  assert allowed
  if method=='POST' and path.endswith('/env'):assert isinstance(body,list) and len(body)==5 and all(e['target']==['preview'] and e['gitBranch']==BRANCH for e in body)
  if method=='POST' and path=='/v13/deployments':assert body['project']==m.PROJECT and body['gitSource']['ref']==BRANCH and body['gitSource']['sha']==SHA and 'target' not in body
  url='https://api.vercel.com'+path+'?'+urllib.parse.urlencode({'teamId':m.TEAM,**query})
  config='header = '+json.dumps('Authorization: Bearer '+self.token)+'\n'
  if body is not None:config+='header = "Content-Type: application/json"\ndata-binary = '+json.dumps(json.dumps(body))+'\n'
  r=subprocess.run(['curl','--silent','--show-error','--max-time','60','--config','-','--request',method,'--write-out','\n%{http_code}',url],input=config,text=True,capture_output=True)
  if r.returncode:raise RuntimeError('Vercel request failed; output suppressed.')
  raw,status=r.stdout.rsplit('\n',1)
  if not status.startswith('2'):raise RuntimeError('Vercel request failed HTTP '+status+'; response suppressed.')
  return json.loads(raw)
 def inspect(self,identifier):
  self.verify();d=self.request('/v13/deployments/'+identifier)
  assert d['projectId']==m.PROJECT and d.get('target')!='production' and d['meta']['githubCommitRef']==BRANCH and d['meta']['githubCommitSha']==SHA
  return d
 def configure(self):
  self.verify();before=self.api.variables()
  rows=[e for e in before if e['key']=='NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY' and e.get('gitBranch')=='feature/searchable-club-tags' and e.get('target')==['preview']];assert len(rows)==1
  key=self.request('/v1/projects/'+m.PROJECT+'/env/'+rows[0]['id'])['value']
  local={}
  for line in (m.ROOT/'.env.local').read_text().splitlines():
   if '=' in line and not line.lstrip().startswith('#'):
    k,v=line.split('=',1);local[k.strip()]=v.strip().strip('\"\'')
  assert key==local['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'] and local['NEXT_PUBLIC_SUPABASE_URL'].rstrip('/')==m.BACKEND and key.startswith(('sb_publishable_','eyJ')) and not key.startswith('sb_secret_')
  values={'NEXT_PUBLIC_SUPABASE_URL':m.BACKEND,'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY':key,'HUDDLE_DEMO_MODE':'false','HUDDLE_ENABLE_REMOTE_WRITES':'true','HUDDLE_SITE_URL':ORIGIN}
  self.request('/v10/projects/'+m.PROJECT+'/env','POST',[{'key':k,'value':v,'target':['preview'],'gitBranch':BRANCH,'type':'encrypted'} for k,v in values.items()],upsert='true')
  after=self.api.variables()
  unchanged=lambda xs:sorted(json.dumps(e,sort_keys=True) for e in xs if e.get('gitBranch')!=BRANCH)
  assert unchanged(before)==unchanged(after)
  for k,v in values.items():
   rows=[e for e in after if e['key']==k and e.get('gitBranch')==BRANCH and e.get('target')==['preview']];assert len(rows)==1 and self.request('/v1/projects/'+m.PROJECT+'/env/'+rows[0]['id'])['value']==v
  self.verify()
  return {'configuredNames':sorted(values),'scope':'preview only','gitBranch':BRANCH,'backend':'yftlnxqiqthfzeawxvzb','publicKeyMatchesVerifiedHuddlePreview':True,'canonicalOrigin':ORIGIN,'allOtherEnvironmentEntriesUnchanged':True,'productionUnchanged':True,'protectionUnchanged':True,'sensitiveValuesSaved':False}
 def deploy(self):
  p=self.verify();remote=subprocess.check_output(['git','ls-remote','origin','refs/heads/'+BRANCH],cwd=m.ROOT,text=True).split()[0];assert remote==SHA
  d=self.request('/v13/deployments','POST',{'name':'huddle-phase1','project':m.PROJECT,'gitSource':{'type':'github','repoId':str(p['link']['repoId']),'ref':BRANCH,'sha':SHA}})
  assert d.get('target')!='production';return {k:d.get(k) for k in ['id','url','readyState','target']}

def main():
 p=LogoPreview();mode=sys.argv[1]
 if mode=='configure':result=p.configure()
 elif mode=='deploy':result=p.deploy()
 elif mode=='inspect':
  d=p.inspect(sys.argv[2]);result={'projectId':m.PROJECT,'deploymentId':d['id'],'sourceSha':d['meta']['githubCommitSha'],'state':d['readyState'],'previewOrigin':ORIGIN,'immutableUrl':'https://'+d['url'],'stableAliasAssigned':ORIGIN.removeprefix('https://') in d.get('alias',[]),'productionUnchanged':True,'protectionUnchanged':True}
 else:raise RuntimeError('Unknown operation')
 result['checkedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
 target='docs/logo-preview-deployment.json' if mode=='inspect' else 'docs/logo-preview-'+mode+'.json'
 (m.ROOT/target).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
if __name__=='__main__':
 try:main()
 except Exception:print('Pinned Huddle Preview operation failed; credentials and response bodies suppressed.');sys.exit(1)
