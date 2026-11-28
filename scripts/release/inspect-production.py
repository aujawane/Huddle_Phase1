#!/usr/bin/env python3
"""Read-only Huddle Production source/alias verification. No deploy/config writes."""
from importlib.machinery import SourceFileLoader
from pathlib import Path
import datetime
import json
import subprocess
import sys
m=SourceFileLoader('huddle_preview',str(Path(__file__).with_name('preview-vercel.py'))).load_module()
try:
    api=m.Preview();p=api.request('/v9/projects/'+m.PROJECT)
    assert p['id']==m.PROJECT and p['name']=='huddle-phase1' and p['accountId']==m.TEAM
    assert p['link']['org']=='aujawane' and p['link']['repo']=='Huddle_Phase1' and p['link']['productionBranch']=='main'
    assert p.get('ssoProtection')=={'deploymentType':'all_except_custom_domains'}
    target=p['targets']['production'];d=api.request('/v13/deployments/'+target['id'])
    assert d['projectId']==m.PROJECT and d['target']=='production'
    sha=d.get('meta',{}).get('githubCommitSha')
    expected=subprocess.check_output(['git','rev-parse','main'],cwd=m.ROOT,text=True).strip()
    result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'project':'huddle-phase1','deploymentId':d['id'],'url':'https://huddle-phase1.vercel.app','immutableUrl':'https://'+d['url'],'readyState':d['readyState'],'target':d['target'],'sourceSha':sha,'expectedMainSha':expected,'matchesMain':sha==expected,'stableAliasAssigned':'huddle-phase1.vercel.app' in d.get('alias',[]),'protectionUnchanged':True,'noProjectWideBypass':not bool(p.get('protectionBypass')),'writesPerformed':False}
    (m.ROOT/'docs/production-deployment.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))
except Exception:
    print('Huddle read-only Production inspection failed; credentials/responses suppressed.');sys.exit(1)
