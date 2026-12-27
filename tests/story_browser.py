"""Run with Playwright and a browser. The staging pin is test-only."""
import functools
import http.server
import json
import os
from pathlib import Path
import tempfile
import threading
import urllib.request
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
PIN = "11572715dbadcc23ea808fd133c9d99dfda4ea59"
BASE = f"https://raw.githubusercontent.com/landjunge/KirasShowbox/{PIN}/stories/"
apps = ["kirabridge", "threaddesk", "kiros", "tollgate", "4allpass",
        "agent-authority", "blockdesign", "kams", "kirasshowbox"]


class Host(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(browser, origin):
    p = browser.new_page(viewport={"width": 720, "height": 830})
    p.set_default_timeout(10000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.clock.install()
    for i, app in enumerate(apps):
        p.goto(origin + "/family.html?app=" + app)
        expect(p.locator(".fs-story:visible")).to_have_count(2)
        expect(p.locator(".fs-status").first).to_contain_text("Fortsetzung" if i else "Frage")
        p.get_by_label("Stopp", exact=True).last.click()
        p.get_by_label("Nächste Frage").first.click()
        titles = p.locator(".fs-title").all_text_contents()
        assert len(set(titles)) == 1 and "2 /" in titles[0], titles
        p.get_by_label("Vorige Frage").first.click()
        p.get_by_label("Start", exact=True).last.click()
        before = p.locator(".fs-sky").first.evaluate("c=>c.toDataURL()")
        p.clock.fast_forward(3300)
        p.wait_for_timeout(570)
        assert before != p.locator(".fs-sky").first.evaluate("c=>c.toDataURL()")
        assert "···" not in p.locator(".fs-copy").all_text_contents()
        if os.getenv("STORY_SHOTS"):
            p.screenshot(path=str(Path(os.environ["STORY_SHOTS"]) / (app+".png")))
        p.get_by_label("Autoplay", exact=True).first.click()
        count = int(titles[0].split("/")[-1])
        for _ in range(count):
            p.get_by_label("Nächste Frage").last.click()
        expect(p.locator(".fs-status").first).to_contain_text("Ende")
        p.evaluate("window.dispatchEvent(new Event('focus'))")
        expect(p.locator(".fs-status").last).to_contain_text("Ende")
        p.get_by_label("Next Show").first.click()
        assert all(v != "intro" for v in p.locator(".fs-topics").evaluate_all("els=>els.map(e=>e.value)"))
        p.get_by_label("Shuffle", exact=True).last.click()
        p.get_by_label("Next Show").last.click()
        assert len(set(p.locator(".fs-title").all_text_contents())) == 1
        pack = json.loads((ROOT/"stories"/app/"de.json").read_text())
        extra = pack["shows"][0]
        p.locator(".fs-topics").first.select_option(extra["id"])
        p.clock.fast_forward(3400)
        expect(p.locator(".fs-copy").last).to_have_text(extra["pairs"][0][1])
        assert all(app == node for node in p.locator(".fs-story").evaluate_all("els=>els.map(e=>e.dataset.product)"))
        print(app,extra["title"],"OK",flush=True)
    p.route("https://raw.githubusercontent.com/**",lambda r:r.abort())
    p.goto(origin+"/family.html?app=kirabridge")
    p.locator("#links [data-sf-tab=story]").click()
    p.locator(".fs-topics").first.select_option("echo")
    expect(p.locator(".fs-copy").first).to_contain_text("wirklich")
    p.locator("#rechts [data-sf-tab=help]").click()
    p.clock.fast_forward(3500)
    expect(p.locator(".fs-answer").first).to_contain_text("angenommene")
    assert not errors,errors
    p.close()
    p = browser.new_page(reduced_motion="reduce",viewport={"width":375,"height":700})
    p.route("https://raw.githubusercontent.com/**",lambda r:r.abort())
    p.goto(origin+"/family.html")
    expect(p.locator(".fs-status").first).to_contain_text("Pause")
    expect(p.locator(".fs-copy").last).to_contain_text("beschreibst")
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.close()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory, sync_playwright() as pw:
        dest=Path(directory)
        for file in ROOT.iterdir():
            if file.suffix in {".css",".mjs",".html"}:
                (dest/file.name).write_bytes(file.read_bytes())
        # Exercise the real network loader against immutable GitHub data. The vault
        # preview uses a test-only loopback relay instead of a remote browser call.
        module=dest/"family-story.mjs"
        module.write_text(module.read_text().replace("/main/stories/",f"/{PIN}/stories/"))
        preview=dest/"family.html"
        preview.write_text(preview.read_text().replace("{app,side:host.id}",'{app,side:host.id,relay:"/"}'))
        relay=dest/"4allpass/story"
        relay.mkdir(parents=True)
        with urllib.request.urlopen(BASE+"4allpass/de.json",timeout=15) as result:
            (relay/"de.json").write_bytes(result.read())
        handler=functools.partial(Host,directory=directory)
        with http.server.ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            browser=getattr(pw,os.getenv("ENGINE","chromium")).launch(executable_path=os.getenv("BROWSER"))
            verify(browser,f"http://127.0.0.1:{server.server_port}")
            browser.close()
            server.shutdown()
