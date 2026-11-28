#!/usr/bin/env python3
"""Run SQL tests in a new, private unix-socket Postgres. No remote URLs accepted."""
from pathlib import Path
import os
import subprocess
import tempfile
from test_tag_concurrency import run_tag_concurrency

root = Path(__file__).resolve().parents[1]
bin_dir = Path(os.environ.get('HUDDLE_TEST_PG_BIN', '/opt/homebrew/opt/postgresql@17/bin'))
if not (bin_dir / 'initdb').exists():
    raise SystemExit('PostgreSQL 17 binaries required. Set HUDDLE_TEST_PG_BIN to their directory.')
with tempfile.TemporaryDirectory(prefix='huddle-pg-') as directory:
    base = Path(directory)
    data = base / 'data'
    def run(args, **kwargs):
        return subprocess.run(args, check=True, text=True, cwd=root, **kwargs)
    run([str(bin_dir/'initdb'), '-D', str(data), '-A', 'trust', '--no-locale', '-E', 'UTF8'], stdout=subprocess.DEVNULL)
    started = False
    try:
        run([str(bin_dir/'pg_ctl'), '-D', str(data), '-l', str(base/'postgres.log'), '-o', f"-k {base} -c listen_addresses='' -p 55439", '-w', 'start'], stdout=subprocess.DEVNULL)
        started = True
        psql = [str(bin_dir/'psql'), '-X', '-h', str(base), '-p', '55439', '-U', os.environ.get('USER', 'postgres'), '-d', 'postgres', '-v', 'ON_ERROR_STOP=1']
        files = [root/'tests/sql/bootstrap.sql']
        for migration in sorted((root/'supabase/migrations').glob('*.sql')):
            if migration.name.startswith('0005_'): files.append(root/'tests/sql/tags-before.sql')
            files.append(migration)
            if migration.name.startswith('0005_'): files.append(root/'tests/sql/tags-migration.sql')
        files += [root/'tests/sql/security.sql', root/'tests/sql/logos.sql', root/'tests/sql/tags.sql']
        for file in files:
            if file.exists():
                print('Testing', file.relative_to(root), flush=True)
                run([*psql, '-f', str(file)], stdout=subprocess.DEVNULL)
        run_tag_concurrency(psql, root)
        print('All local migration, SQL security, and concurrency tests passed.')
    finally:
        if started:
            run([str(bin_dir/'pg_ctl'), '-D', str(data), '-m', 'immediate', '-w', 'stop'], stdout=subprocess.DEVNULL)
