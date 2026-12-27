"""Generate a self-contained German preview from the local reviewed snapshot."""
import json
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
js = (root / "family-story.mjs").read_text()
css = (root / "showbox-family.css").read_text()
packs = {p.parent.name: json.loads(p.read_text()) for p in (root / "stories").glob("*/de.json")}
data = json.dumps(packs, ensure_ascii=False).replace("<", "\\u003c")
js = js.replace('let pack = read(cacheKey);','let pack = previewPacks[app];')
js = js.replace("function refresh(){","function refresh(){ return;")
js = js.replace('const product = {blockdesign:', 'const product = {kirabridge:"KiraBridge",threaddesk:"ThreadDesk",kiros:"KirOS",tollgate:"TollGate","4allpass":"4AllPass","agent-authority":"Agent Authority",blockdesign:')
js = js.replace('"family.story.v1."', '"preview.story.v1."')
html = (root / "family.html").read_text()
head = html[:html.index('<script type="module">')].replace('<link rel="stylesheet" href="showbox-family.css">', '<style>'+css+'</style>')
controls = html[html.index("const apps ="):html.index("list.onchange")]
page = head + '<script type="module">\nconst previewPacks='+data+';\n'+js+'\n'+controls+'''
let dispose;
function renderChapter(){
  dispose?.();
  dispose=mountPair(document.querySelector("main"), list.value);
}
list.onchange=renderChapter;
renderChapter();
</script></html>'''
Path(sys.argv[1]).write_text(page)
