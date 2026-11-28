#!/usr/bin/env python3
"""Inspect candidate release files without modifying the Git index or revealing secrets."""
import base64
import datetime
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[2]
def git(*args):
    return subprocess.check_output(['git',*args],cwd=ROOT).decode()

def main():
    paths=git('ls-files','--cached','--others','--exclude-standard','-z').split('\0')
    findings=[]
    files=[]
    for name in sorted(set(filter(None,paths))):
        path=ROOT/name
        if not path.is_file(): continue
        if name.startswith(('.huddle-tests/','.vercel/','supabase/.temp/')) or (Path(name).name.startswith('.env') and name!='.env.example'):
            findings.append({'path':name,'kind':'private artifact in candidate files'});continue
        raw=path.read_bytes();files.append({'path':name,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()})
        if b'\0' in raw: continue
        text=raw.decode('utf8',errors='replace')
        for label,pattern in [('Supabase management token',r'\bsbp_[A-Za-z0-9_-]{20,}\b'),('Supabase secret key',r'\bsb_secret_[A-Za-z0-9_-]{20,}\b'),('Google client secret',r'\bGOCSPX-[A-Za-z0-9_-]{15,}\b'),('private key',r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----')]:
            if re.search(pattern,text): findings.append({'path':name,'kind':label})
        for encoded in re.findall(r'eyJ[A-Za-z0-9_-]+\.([A-Za-z0-9_-]+)\.[A-Za-z0-9_-]+',text):
            try: payload=json.loads(base64.urlsafe_b64decode(encoded+'='*(-len(encoded)%4)))
            except (ValueError,UnicodeDecodeError): continue
            if payload.get('role')!='anon':findings.append({'path':name,'kind':'credential JWT'})
    app_paths=[p for p in paths if p.startswith(('app/','components/','lib/')) and p.endswith(('.ts','.tsx'))]
    forbidden_imports=[]
    for name in app_paths:
        if re.search(r'(?:from\s+|import\s*\()[\"\'][^\"\']*scripts/(?:hosted|release)',(ROOT/name).read_text()):forbidden_imports.append(name)
    staged=git('diff','--cached','--name-only').splitlines()
    private_ignored={name:subprocess.run(['git','check-ignore','--quiet',name],cwd=ROOT).returncode==0 for name in ['.env.local','.vercel/project.json','.huddle-tests/run.json','supabase/.temp/project-ref','scripts/__pycache__/test_tag_concurrency.cpython-313.pyc']}
    result={'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'phase':'working tree inspected before local integration commit','branch':git('branch','--show-current').strip(),'baseCommit':git('rev-parse','HEAD').strip(),'mainCommit':git('rev-parse','main').strip(),'mainDivergence':git('rev-list','--left-right','--count','main...HEAD').strip(),'unstagedTracked':git('diff','--name-only').splitlines(),'untracked':git('ls-files','--others','--exclude-standard').splitlines(),'stagedAtAudit':staged,'candidateFileCount':len(files),'privateArtifactsIgnored':private_ignored,'suspectedSecrets':findings,'adminImportsInApplication':forbidden_imports,'scanLimitations':'Deterministic token/private-key scan; not a guarantee against all secret formats. No matching values are emitted.'}
    (ROOT/('docs/preview-git-audit.json' if '--preview' in sys.argv else 'docs/release-git-audit.json')).write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({k:v for k,v in result.items() if k not in ['unstagedTracked','untracked','stagedAtAudit']},indent=2))
    if findings or forbidden_imports or not all(private_ignored.values()):raise SystemExit(1)

if __name__=='__main__':main()
