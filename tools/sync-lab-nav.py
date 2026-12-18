"""Add the shared menu to locally hosted catalog entries. Run from any directory."""
import argparse
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

root = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true', help='Report missing tags without editing files.')
args = parser.parse_args()
raw = (root / 'catalog.js').read_text(encoding='utf-8')
catalog = json.loads(raw.split('=', 1)[1].strip().removesuffix(';'))
updates = {}
for item in catalog['items']:
    if item.get('disabled'):
        continue
    url = urlsplit(item['href'])
    if url.scheme or url.netloc:
        continue
    page = (root / unquote(url.path).lstrip('/')).resolve()
    if page.is_dir():
        page = (page / 'index.html').resolve()
    if root not in page.parents or page.suffix.lower() != '.html':
        raise ValueError(item['href'])
    work = item['id']
    if not re.fullmatch(r'[a-zA-Z0-9_-]+', work):
        raise ValueError(work)
    body = page.read_bytes()
    tag = f'<script defer src="/lab-nav.js" data-work="{work}"></script>'.encode()
    if tag in body and body.count(b'src="/lab-nav.js"') == 1:
        continue
    if b'lab-nav.js' in body or b'content-security-policy' in body.lower():
        raise ValueError(f'Check the existing script or CSP in {page.name} for {work}')
    if body.lower().count(b'</head>') != 1:
        raise ValueError(f'Check the head element in {page.name}')
    end = body.lower().index(b'</head>')
    nl = b'\r\n' if b'\r\n' in body else b'\n'
    updates[page] = body[:end] + tag + nl + body[end:]
for page, data in updates.items():
    print(page.relative_to(root))
    if not args.check:
        page.write_bytes(data)
print('Pages needing a menu:', len(updates))
if args.check and updates:
    raise SystemExit(1)
