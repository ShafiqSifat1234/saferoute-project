#!/usr/bin/env python3
"""Inline prototype/index.html + css + js into ONE self-contained HTML file (no Leaflet, offline map grid).
Usage: python3 tools/build-single-file.py [output.html]"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / 'prototype'
html = (root / 'index.html').read_text(encoding='utf-8')
html = re.sub(r'<link[^>]*leaflet[^>]*>\s*', '', html)
html = re.sub(r'<script[^>]*leaflet[^>]*></script>\s*', '', html)
html = html.replace('<link rel="stylesheet" href="css/styles.css">', '<style>\n' + (root / 'css/styles.css').read_text(encoding='utf-8') + '</style>')
html = re.sub(r'<script src="(js/[^"]+)"></script>', lambda m: '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '</script>', html)
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'saferoute-single.html')
out.write_text(html, encoding='utf-8'); print('wrote', out, len(html), 'bytes')
