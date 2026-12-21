"""Solo-Test gegen Bots: python3 tools/bot_test.py <spiel-ordner> <bots> <sekunden>
Der Host spielt nur seine eigenen Züge (keine „Für … drehen“-Knöpfe); Bots müssen ihre Züge selbst machen.
Ausgabe: gesehene Situationen und alle JavaScript-Fehler (ERRORS: [] = gut)."""
import sys,subprocess,time,random,os
from collections import Counter
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
from playwright.sync_api import sync_playwright
game,n,secs=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
OWN={'flasche':['#spin','[data-k]','#done'],'wop':['[data-k]','#done'],'wer-wuerde-eher':['[data-id]:not(.on):not([disabled])','#next'],
 'ich-hab-noch-nie':['[data-y]:not(.on)','#next'],'imposter':['[data-g]','[data-v]:not([disabled]):not(.on)','#sv','#nx'],
 'activity':['#go','#stop','#next'],'schaetzen':['#send','#next','#again'],
 'farbwechsel':['.modal [data-c]','#accept','#take','.slot.ok','#keep','#draw','#next'],'hellseher':['[data-s]','[data-bid]:not([disabled])','.slot.ok','#next']}[game]
PORT='8766';srv=subprocess.Popen(["python3","-m","http.server",PORT,"-d",ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1);errs=[];seen=Counter();exe='/usr/bin/google-chrome'
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe if os.path.exists(exe) else None);ctx=b.new_context(viewport={"width":360,"height":800})
    ctx.route("**/peerjs.min.js",lambda r:r.fulfill(body=open(os.path.join(HERE,'fakepeer.js')).read(),content_type="application/javascript"));ctx.route("**/fonts.g*/**",lambda r:r.abort())
    pg=ctx.new_page();pg.set_default_timeout(5000);pg.on("pageerror",lambda e:errs.append(str(e)));pg.on("console",lambda m:m.type=='error' and 'ERR_FAILED' not in m.text and errs.append(m.text))
    pg.goto(f"http://localhost:{PORT}/{game}/",wait_until="domcontentloaded");pg.fill("#pname","Tester");pg.click("#create");pg.wait_for_selector("#addp")
    for _ in range(n): pg.locator("#addbot").evaluate("e=>e.click()");pg.wait_for_timeout(80)
    for c in ('spicy','strip'):
        l=pg.locator(f'[data-k="cats"][data-v="{c}"]:not(.on)')
        if l.count(): l.click();pg.wait_for_timeout(80)
    pg.screenshot(path=f"/tmp/bot_{game}_lobby.png",full_page=True);pg.click("#go");end=time.time()+secs;last='';shot=0
    while time.time()<end:
        pg.wait_for_timeout(350)
        t=pg.locator("#gamebox").inner_text().strip().split("\n");k=' / '.join(t[:2] if game=='activity' else t[:3])
        if k!=last: last=k;seen[k]+=1
        if pg.evaluate("document.documentElement.scrollWidth>innerWidth"): errs.append('zu breit: '+k)
        for s in OWN:
            l=pg.locator(s)
            if not l.count(): continue
            txt=l.first.inner_text()
            if txt.startswith('Für '): break
            if game=='flasche' and s=='#done' and 'auf dich' not in k: break
            if game=='wop' and s=='#done' and not('Antworte' in k or 'Los' in k): break
            if game=='activity' and s=='#next' and 'Tester' in k: break
            if pg.locator('#num').count(): pg.locator('#num').fill(str(random.randint(1,3000)))
            try:
                l.nth(random.randrange(l.count())).evaluate("e=>e.click()")
                if s=='.slot.ok': pg.wait_for_timeout(40);x=pg.locator('.slot.sel');x.count() and x.first.evaluate("e=>e.click()")
            except Exception: pass
            break
        if len(seen)==6 and not shot: shot=1;pg.screenshot(path=f"/tmp/bot_{game}.png",full_page=True)
    b.close()
finally: srv.terminate()
print(game,'Situationen:',len(seen));[print('  ',k[:150]) for k in list(seen)[:14]];print('ERRORS:',errs[:6])
