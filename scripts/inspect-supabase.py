#!/usr/bin/env python3
"""Huddle-only metadata inspection. Never issues a writable SQL/API request."""
import json
import base64
import os
from pathlib import Path
import subprocess

REF = 'yftlnxqiqthfzeawxvzb'
ROOT = Path(__file__).resolve().parents[1]
if (ROOT / 'supabase/.temp/project-ref').read_text().strip() != REF:
    raise SystemExit('Refusing inspection: linked project is not Huddle.')
token = os.environ.get('SUPABASE_ACCESS_TOKEN')
if not token:
    token = subprocess.check_output(['security', 'find-generic-password', '-s', 'Supabase CLI', '-a', 'access-token', '-w'], text=True).strip()
    if token.startswith('go-keyring-encoded:'):
        token = bytes.fromhex(token.split(':', 1)[1]).decode()
    elif token.startswith('go-keyring-base64:'):
        token = base64.b64decode(token.split(':', 1)[1]).decode()
if not token.startswith('sbp_'):
    raise SystemExit('Unrecognized CLI credential format; credential was not displayed.')

def request(path, query=None):
    if path not in [f'/projects/{REF}', f'/projects/{REF}/database/migrations', f'/projects/{REF}/database/query/read-only']:
        raise ValueError('Endpoint is not permitted.')
    command = ['curl', '--silent', '--show-error', '--fail-with-body', '--config', '-', 'https://api.supabase.com/v1' + path]
    if query is not None:
        if not query.lstrip().lower().startswith('select '):
            raise ValueError('Only catalog SELECT queries are permitted.')
        command += ['--header', 'Content-Type: application/json', '--data-binary', json.dumps({'query': query})]
    config = 'header = ' + json.dumps('Authorization: Bearer ' + token) + '\n'
    result = subprocess.run(command, input=config, text=True, capture_output=True)
    if result.returncode:
        raise RuntimeError(f'Inspection failed ({result.returncode}): {result.stdout[:500]}')
    return json.loads(result.stdout)

queries = {
    'relations': "SELECT n.nspname AS schema, c.relname AS name, c.relkind, c.relrowsecurity AS rls FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT LIKE 'pg_%' AND n.nspname <> 'information_schema' AND c.relkind IN ('r','p','v','m') ORDER BY 1,2",
    'columns': "SELECT table_schema, table_name, column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_schema IN ('public','supabase_migrations') ORDER BY table_schema,table_name,ordinal_position",
    'extensions': "SELECT e.extname, n.nspname AS schema, e.extversion FROM pg_catalog.pg_extension e JOIN pg_catalog.pg_namespace n ON n.oid=e.extnamespace ORDER BY 1",
    'policies': "SELECT schemaname,tablename,policyname,roles,cmd,qual,with_check FROM pg_catalog.pg_policies WHERE schemaname='public' ORDER BY tablename,policyname",
    'routines': "SELECT n.nspname AS schema, p.proname AS name, p.prosecdef AS security_definer FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' ORDER BY 1,2",
    'grants': "SELECT table_name,grantee,privilege_type FROM information_schema.role_table_grants WHERE table_schema='public' AND grantee IN ('anon','authenticated') ORDER BY 1,2,3",
    'constraints': "SELECT c.conname, n.nspname AS schema, t.relname AS table_name, pg_catalog.pg_get_constraintdef(c.oid) AS definition FROM pg_catalog.pg_constraint c JOIN pg_catalog.pg_class t ON t.oid=c.conrelid JOIN pg_catalog.pg_namespace n ON n.oid=t.relnamespace WHERE n.nspname='public' ORDER BY t.relname,c.conname",
    'function_privileges': "SELECT p.proname AS name,p.prosecdef AS security_definer,p.proconfig AS config,p.proacl::text AS grants FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname IN ('public','private') ORDER BY n.nspname,p.proname",
    'migration_relation': "SELECT pg_catalog.to_regclass('supabase_migrations.schema_migrations')::text AS migration_table",
    'capabilities': "SELECT version() AS postgres_version, current_user AS inspection_role, EXISTS (SELECT 1 FROM pg_catalog.pg_available_extensions WHERE name='citext') AS citext_available, EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='auth' AND c.relname='users') AS auth_users_exists",
}
report = {'project': request(f'/projects/{REF}'), 'inspection_method': 'Management API read-only query endpoint'}
for name, query in queries.items():
    report[name] = request(f'/projects/{REF}/database/query/read-only', query)
report['migrations'] = request(f'/projects/{REF}/database/migrations')
# Deliberately retain metadata only, never API keys or database rows.
output = ROOT / 'docs/database-snapshot.json'
output.write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps({'project': report['project'].get('name'), 'ref': REF, 'public_relations': [r['name'] for r in report['relations'] if r['schema']=='public'], 'migration_relation': report['migration_relation'], 'migrations': [{k: row.get(k) for k in ['version','name']} for row in report['migrations']], 'capabilities': report['capabilities'], 'snapshot': str(output)}, indent=2))
