"""Sync release dates from a complete Git checkout. No network or dependencies."""
from datetime import datetime, timedelta, timezone
from functools import cache
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
KST = timezone(timedelta(hours=9))
# This change only inserted the same navigation script into 124 existing works.
MENU_INSTALL = '7fcd17ad3dcd1ff2ca312542ec8500df1531a7d4'


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, encoding='utf-8')


def work_path(item):
    link = urlsplit(item['href'])
    if link.netloc or link.scheme or item.get('disabled'):
        return None
    path = Path(unquote(link.path).lstrip('/'))
    if not path.parts or '..' in path.parts:
        raise ValueError(item['href'])
    # A standalone page shares its parent with other works. A packaged game
    # owns its directory, including its own JS, CSS and assets.
    if path.parent != Path('.') and (path.name == 'index.html' or item.get('trackFolder')):
        return path.parent.as_posix()
    return path.as_posix()


def history(path):
    log = git('--literal-pathspecs', 'log', '--first-parent', '-z',
              '--format=%H%x09%ct%x09%s', '--', path)
    for record in log.split('\0'):
        if not record:
            continue
        sha, stamp, title = record.split('\t', 2)
        if sha != MENU_INSTALL and '[lab-nav-only]' not in title:
            yield sha, datetime.fromtimestamp(int(stamp), KST)


def parse_catalog(source):
    return json.loads(source.split('=', 1)[1].strip().removesuffix(';'))


@cache
def previous_items(sha):
    """Look up stable IDs before a versioned filename first appeared."""
    result = subprocess.run(['git', 'show', sha + '^:catalog.js'], cwd=ROOT,
                            capture_output=True, encoding='utf-8')
    if result.returncode:
        return {}  # Many works predate catalog.js.
    return {entry['id']: entry for entry in parse_catalog(result.stdout)['items']}


def sync(item, changes):
    if not changes:
        return
    first_sha, first = changes[-1]
    last = changes[0][1]
    first_day, last_day = first.date().isoformat(), last.date().isoformat()
    old = previous_items(first_sha).get(item['id'])
    replaced = old is not None and old['href'] != item['href']
    if replaced and old.get('added'):
        item['added'] = old['added']
        if old.get('addedTime'):
            item['addedTime'] = old['addedTime']
    # Previously published registration dates can predate a file rename or upload.
    if not item.get('added'):
        item['added'] = first_day
    if not replaced and item['added'] == first_day:
        item.setdefault('addedTime', first.strftime('%H:%M:%S'))
    if (replaced or len(changes) > 1) and last_day >= item['added'] and last_day > (item.get('updated') or ''):
        item['updated'] = last_day
    if item.get('updated') == last_day:
        item['updatedTime'] = last.strftime('%H:%M:%S')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Fail if catalog dates need updating.')
    args = parser.parse_args()
    if git('rev-parse', '--is-shallow-repository').strip() == 'true':
        raise SystemExit('Complete Git history required for registration dates.')
    file = ROOT / 'catalog.js'
    source = file.read_text(encoding='utf-8')
    data = parse_catalog(source)
    changed = []
    for item in data['items']:
        path = work_path(item)
        if not path:
            continue
        before = item.copy()
        sync(item, list(history(path)))
        if before != item:
            changed.append(item['id'])
    if not changed:
        print('Catalog dates are current.')
        return
    print('Date changes:', ', '.join(changed))
    if args.check:
        raise SystemExit(1)
    file.write_text('window.JJ_CATALOG = ' + json.dumps(data, ensure_ascii=False, indent=2)
                    + ';' + ('\n' if source.endswith('\n') else ''), encoding='utf-8')


if __name__ == '__main__':
    main()
