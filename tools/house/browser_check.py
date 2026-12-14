"""Run: python tools/house/browser_check.py out /path/to/private/evidence
Needs Playwright for Python and Chromium, not needed in production.
"""
import functools
import http.server
import json
import os
from pathlib import Path
import sys
import threading
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1]).resolve()
evidence = Path(sys.argv[2]).resolve()
evidence.mkdir(parents=True, exist_ok=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args): pass

server = http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=out))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin="http://127.0.0.1:"+str(server.server_port)
init="""window.__lcp=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true})"""
results={}
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox"])
    for label, dim in {"phone":{"width":390,"height":844},"desktop":{"width":1440,"height":900}}.items():
        samples=[]
        for i in range(3):
            context=browser.new_context(viewport=dim,is_mobile=label=="phone",device_scale_factor=1,has_touch=label=="phone")
            context.add_init_script(init)
            page=context.new_page()
            errors=[]
            page.on("pageerror",lambda err:errors.append(str(err)))
            cdp=context.new_cdp_session(page)
            cdp.send("Network.enable")
            cdp.send("Network.setCacheDisabled",{"cacheDisabled":True})
            if label=="phone":
                cdp.send("Emulation.setCPUThrottlingRate",{"rate":4})
                cdp.send("Network.emulateNetworkConditions",{"offline":False,"latency":150,"downloadThroughput":200000,"uploadThroughput":93750})
            response=page.goto(origin+"/house/")
            assert response and response.status==200
            assert page.get_by_role("heading",name="Una Singo",exact=True).count()==1
            page.wait_for_function("window.__lcp>0 && Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)")
            page.wait_for_timeout(600)
            data=page.evaluate("""() => ({
              lcp_ms: Math.round(window.__lcp),
              initial_plate_bytes:performance.getEntriesByType('resource').filter(x=>/\\/house\\/(entry|library).+\\.(svg|avif|webp)$/.test(x.name)).reduce((a,x)=>a+x.decodedBodySize,0),
              scripts_transfer:performance.getEntriesByType('resource').filter(x=>x.initiatorType==='script').reduce((a,x)=>a+x.transferSize,0),
              crop:document.querySelector('.house-plate img').currentSrc
            })""")
            assert ("-mobile-" if label=="phone" else "-desktop-") in data["crop"],data
            assert not errors,errors
            samples.append(data)
            if i!=2:
                context.close();continue
            page.locator("summary").click()
            page.get_by_label("Time of day").select_option("morning")
            page.wait_for_function("document.querySelector('.house-frame-cap').textContent.includes('Morning')")
            page.locator("summary").click()
            page.screenshot(path=evidence/("Singolab-"+label+"-entrance.png"),animations="disabled")
            page.get_by_role("link",name="Explore",exact=True).click()
            assert page.get_by_role("heading",name="Floor plan").is_visible()
            assert page.locator(".house-plan [aria-current=location]").inner_text().startswith("Entrance")
            page.locator(".house-plan").get_by_role("link",name="Library",exact=True).click()
            assert page.get_by_role("heading",name="Library",exact=True).is_visible()
            assert page.locator(".house-plan [aria-current=location]").inner_text().startswith("Library")
            assert page.get_by_role("link",name="Read Oh my agent!",exact=True).is_visible()
            page.locator("summary").click()
            assert page.get_by_label("Time of day").input_value()=="morning"
            assert page.get_by_label("Room light").input_value()=="linen"
            page.get_by_label("Time of day").select_option("night")
            page.wait_for_function("document.querySelector('.house-frame-cap').textContent.includes('Night')")
            page.get_by_label("Room light").select_option("violet")
            page.locator("summary").click()
            page.screenshot(path=evidence/("Singolab-"+label+"-library.png"),animations="disabled")
            page.locator(".house-rows").get_by_role("link",name="Oh my agent! Substack").click()
            a=page.get_by_role("link",name="Read on Substack")
            assert a.get_attribute("href")=="https://usingo.substack.com/p/oh-my-agent"
            page.get_by_role("link",name="Back to Library").click()
            assert "#row-oh-my-agent" in page.url
            page.locator("summary").click()
            assert page.get_by_label("Room light").input_value()=="violet"
            assert page.get_by_label("Time of day").input_value()=="night"
            page.get_by_role("link",name="Return home",exact=True).click()
            assert page.get_by_role("heading",name="Una Singo",exact=True).is_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert not errors,errors
            context.close()
        results[label]=samples
    reduced=browser.new_context(viewport={"width":320,"height":740},reduced_motion="reduce")
    page=reduced.new_page()
    page.goto(origin+"/house/")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.keyboard.press("Tab")
    assert page.evaluate("document.activeElement.textContent")=="Skip to content"
    page.keyboard.press("Enter")
    page.locator("summary").click()
    page.get_by_label("Time of day").select_option("golden")
    page.wait_for_function("document.querySelector('.house-frame-cap').textContent.includes('Golden hour')")
    assert page.locator(".house-scene").get_attribute("data-still")=="yes"
    assert not page.locator(".house-old").count()
    reduced.close()
    off=browser.new_context(java_script_enabled=False,viewport={"width":360,"height":800})
    pg=off.new_page()
    pg.goto(origin+"/house/")
    pg.get_by_role("link",name="Explore",exact=True).click()
    pg.locator(".house-plan").get_by_role("link",name="Library",exact=True).click()
    assert pg.get_by_role("heading",name="Library",exact=True).is_visible()
    pg.locator(".house-rows").get_by_role("link",name="Oh my agent! Substack").click()
    assert pg.get_by_role("link",name="Read on Substack").is_visible()
    for path in ["/","/resume/","/demos/commentator/","/robots.txt","/sitemap.xml","/404.html"]:
        assert pg.request.get(origin+path).ok,path
    off.close()
    browser.close()
(evidence/"metrics.json").write_text(json.dumps(results,indent=2)+"\n")
print(json.dumps(results,indent=2))
print("PASS: desktop/mobile journeys, responsive photos, floor plan, persistent lights, keyboard entry, reduced motion, no JavaScript, legacy routes.")
