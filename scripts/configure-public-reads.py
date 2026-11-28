#!/usr/bin/env python3
"""Configure Huddle public reads only, after explicit credential-use approval."""
import base64
import json
import os
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
ref = 'yftlnxqiqthfzeawxvzb'
assert (root/'supabase/.temp/project-ref').read_text().strip()==ref, 'Unexpected project link'
token = os.environ.get('SUPABASE_ACCESS_TOKEN')
if not token:
    token = subprocess.check_output(['security','find-generic-password','-s','Supabase CLI','-a','access-token','-w'],text=True).strip()
    if token.startswith('go-keyring-encoded:'):
        token = bytes.fromhex(token.split(':',1)[1]).decode()
    elif token.startswith('go-keyring-base64:'):
        token = base64.b64decode(token.split(':',1)[1]).decode()
assert token.startswith('sbp_'), 'Unrecognized credential format'
# reveal=false prevents secret/service-role key material from being returned.
result = subprocess.run(['curl','--silent','--show-error','--fail','--config','-',f'https://api.supabase.com/v1/projects/{ref}/api-keys?reveal=false'],input='header = '+json.dumps('Authorization: Bearer '+token)+'\n',text=True,capture_output=True)
if result.returncode:
    raise SystemExit('Public-key metadata request failed; no credential output was retained.')
keys = json.loads(result.stdout)
public_keys = [k for k in keys if k.get('type')=='publishable' or (k.get('type')=='legacy' and k.get('name')=='anon')]
usable = [k for k in public_keys if isinstance(k.get('api_key'),str) and (k['api_key'].startswith('sb_publishable_') or k['api_key'].startswith('eyJ')) and '*' not in k['api_key']]
if not usable:
    raise SystemExit('No revealed public key is available from the non-secret metadata endpoint; no key was written.')
chosen = next((k for k in usable if k.get('type')=='publishable'), usable[0])
key = chosen['api_key']
if not key.startswith('sb_publishable_'):
    payload = json.loads(base64.urlsafe_b64decode(key.split('.')[1]+'==='))
    assert payload['role']=='anon' and payload['ref']==ref
path = root/'.env.local'
content = path.read_text() if path.exists() else (root/'.env.example').read_text()
values = {'NEXT_PUBLIC_SUPABASE_URL':f'https://{ref}.supabase.co','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY':key,'HUDDLE_DEMO_MODE':'false','HUDDLE_ENABLE_REMOTE_WRITES':'false'}
lines = content.splitlines()
for name,value in values.items():
    matches = [i for i,l in enumerate(lines) if l.startswith(name+'=')]
    if matches:
        assert len(matches)==1, 'Duplicate environment assignment'
        lines[matches[0]]=name+'='+value
    else: lines.append(name+'='+value)
path.write_text('\n'.join(lines)+'\n')
path.chmod(0o600)
print('Configured Huddle public reads in .env.local; key values were not printed; hosted auth and manager writes remain disabled.')
