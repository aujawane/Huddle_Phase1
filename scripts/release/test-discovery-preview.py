#!/usr/bin/env python3
"""Run approved read-only discovery Preview tests with temporary alias access."""
from importlib.machinery import SourceFileLoader
import datetime
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import urllib.parse
m=SourceFileLoader('huddle_preview',str(Path(__file__).with_name('preview-vercel.py'))).load_module()
ORIGIN='https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app'
HOST=urllib.parse.urlparse(ORIGIN).hostname

def main():
    if os.environ.get('HUDDLE_APPROVE_PREVIEW_ACCESS')!='true':raise RuntimeError('Separate alias-only temporary test access approval is required.')
    api=m.Preview();api.verify()
    alias=api.request('/v4/aliases/'+HOST)
    assert alias['alias']==HOST and alias['projectId']==m.PROJECT
    deployment=api.inspect(alias['deploymentId']);assert deployment['readyState']=='READY'
    assert deployment['meta']['githubCommitSha']=='5dc0122be2459d1d49e32e7e122ae6cd5899385e'
    original=alias.get('protectionBypass') or {}
    def patch(body):
        # No project-wide automation-token endpoint or protection override is allowed.
        assert set(body) in ({'ttl'},{'revoke'})
        if 'ttl' in body:assert body['ttl']==3600
        if 'revoke' in body:assert body['revoke']['regenerate'] is False
        current=api.request('/v4/aliases/'+HOST);assert current['uid']==alias['uid'] and current['projectId']==m.PROJECT
        url='https://api.vercel.com/aliases/'+urllib.parse.quote(alias['uid'],safe='')+'/protection-bypass?'+urllib.parse.urlencode({'teamId':m.TEAM})
        config='header = '+json.dumps('Authorization: Bearer '+api.token)+'\nheader = "Content-Type: application/json"\ndata-binary = '+json.dumps(json.dumps(body))+'\n'
        response=subprocess.run(['curl','--silent','--show-error','--max-time','60','--config','-','--request','PATCH','--write-out','\n%{http_code}',url],input=config,text=True,capture_output=True)
        raw,status=response.stdout.rsplit('\n',1)
        if response.returncode or not status.startswith('2'):raise RuntimeError('Alias-only access request failed; response suppressed.')
        return json.loads(raw)
    secret=None
    evidence={'previewOrigin':ORIGIN,'deploymentId':alias['deploymentId'],'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'accessScope':'one Preview alias only','ttlSeconds':3600,'projectWideProtectionUnchanged':True,'productionUnchanged':True}
    code=1
    try:
        patch({'ttl':3600})
        updated=api.request('/v4/aliases/'+HOST)
        created=[(key,details) for key,details in (updated.get('protectionBypass') or {}).items() if key not in original and details.get('scope')=='shareable-link']
        assert len(created)==1
        secret=created[0][0];evidence['temporaryAccessCreated']=True
        access_cookie=None
        for parameter in ['__vercel_share','_vercel_share']:
            share_url=ORIGIN+'/?'+urllib.parse.urlencode({parameter:secret})
            config='url = '+json.dumps(share_url)+'\n'
            response=subprocess.run(['curl','--silent','--dump-header','-','--output','/dev/null','--config','-'],input=config,text=True,capture_output=True)
            cookies=[line.split(':',1)[1].strip().split(';',1)[0] for line in response.stdout.splitlines() if line.lower().startswith('set-cookie:') and '_vercel_jwt=' in line]
            if cookies:
                cookie=cookies[0]
                config='header = '+json.dumps('Cookie: '+cookie)+'\n'
                check=subprocess.run(['curl','--silent','--output','/dev/null','--write-out','%{http_code}','--config','-',ORIGIN+'/manager/login'],input=config,text=True,capture_output=True)
                if check.stdout.strip()=='200':
                    access_cookie=cookie;evidence['authorizedLoginPageStatus']=200;evidence['accessHandshakeParameter']=parameter;break
        if not access_cookie:raise RuntimeError('Preview share-link handshake did not authorize the login page; no browser verification was attempted.')
        env={**os.environ,'HUDDLE_PREVIEW_ORIGIN':ORIGIN,'HUDDLE_PREVIEW_ACCESS_COOKIE':access_cookie}
        print('Running read-only Huddle Preview discovery browser tests with temporary alias-only access; credentials suppressed.',flush=True)
        process=subprocess.Popen(['npx','playwright','test','--config=playwright.discovery-preview.config.ts'],cwd=m.ROOT,env=env,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,bufsize=1)
        assert process.stdout is not None
        for line in process.stdout:
            output=line.replace(secret,'[redacted]').replace(api.token,'[redacted]').replace(access_cookie,'[redacted]')
            output=re.sub(r'(?:sb_secret_|sbp_)[A-Za-z0-9_-]+','[redacted]',output)
            output=re.sub(r'eyJ[A-Za-z0-9_.-]+','[redacted]',output)
            output=re.sub(r'([?&](?:token_hash|code|access_token|refresh_token)=)[^\s&]+',r'\1[redacted]',output)
            print(output,end='',flush=True)
        code=process.wait(timeout=1200);evidence['testExitCode']=code
    finally:
        if secret:
            patch({'revoke':{'secret':secret,'regenerate':False}})
            final=api.request('/v4/aliases/'+HOST)
            evidence['temporaryAccessRevoked']=secret not in (final.get('protectionBypass') or {})
            assert evidence['temporaryAccessRevoked']
        api.verify()
        evidence['completedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
        (m.ROOT/'docs/discovery-preview-access.json').write_text(json.dumps(evidence,indent=2)+'\n')
        print('Temporary Preview alias access revoked; project-wide/Production protection unchanged.',flush=True)
    return code
if __name__=='__main__':
    try:sys.exit(main())
    except Exception as error:
        print(str(error) if isinstance(error,RuntimeError) else 'Preview verification failed; tokens and response bodies suppressed.')
        sys.exit(1)
