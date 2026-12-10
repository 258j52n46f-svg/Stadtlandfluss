"""Simulierter Mehrspieler-Test: python3 tools/smoke_test.py <spiel-ordner> <spieler> <iterationen>
Beispiel: python3 tools/smoke_test.py farbwechsel 4 1500
Benötigt: pip install playwright && playwright install chromium
Ersetzt PeerJS durch tools/fakepeer.js (BroadcastChannel), öffnet N Tabs, klickt zufällige gültige Aktionen.
Gilt für Spiele auf Basis von lib/party.js."""
import sys,subprocess,time,random,os
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
from playwright.sync_api import sync_playwright
game=sys.argv[1]; n=int(sys.argv[2]); iters=int(sys.argv[3])
SEL={
 'farbwechsel':['.modal [data-c]','#catch','#uno','#accept','#doubt','#take','.slot.ok','#keep','#draw','#next'],
 'hellseher':['[data-s]','[data-bid]:not([disabled])','.slot.ok','#next'],
 'wop':['[data-k]','#rr','#done','#skip'],
 'flasche':['#spin','[data-k]','#done'],
 'wer-wuerde-eher':['[data-id]:not(.on):not([disabled])','#next'],
 'ich-hab-noch-nie':['[data-y]','#next'],
 'activity':['#go','[data-by]','#stop','#skip','#next'],
 'schaetzen':['#send','#next','#again'],
 'imposter':['[data-g]','[data-v]:not([disabled]):not(.on)','#sv','#nx'],
}[game]
OPT={'farbwechsel':[('goal','200'),('stack','ja')],'hellseher':[('len','kurz')]}.get(game,[])
srv=subprocess.Popen(["python3","-m","http.server","8765","-d",ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1);fake=open(os.path.join(HERE,'fakepeer.js')).read();errs=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={"width":390,"height":900})
    ctx.route("**/peerjs.min.js",lambda r:r.fulfill(body=fake,content_type="application/javascript"));ctx.route("**/fonts.g*/**",lambda r:r.abort())
    pages=[]
    for i in range(n):
        pg=ctx.new_page();pg.set_default_timeout(5000);pg.on("pageerror",lambda e,i=i:errs.append(f"p{i}: {e}"))
        pg.goto(f"http://localhost:8765/{game}/",wait_until="domcontentloaded");pg.fill("#pname",f"Spieler{i}");pages.append(pg)
    pages[0].click("#create");pages[0].wait_for_timeout(400);code=pages[0].inner_text(".tiles").replace("\n","").strip()
    for pg in pages[1:]: pg.fill("#joincode",code);pg.click("#join");pg.wait_for_timeout(250)
    for k,v in OPT: pages[0].click(f'[data-k="{k}"][data-v="{v}"]');pages[0].wait_for_timeout(150)
    if game=='wop' or game=='flasche':
        for c in ['spicy']: pages[0].click(f'[data-k="cats"][data-v="{c}"]');pages[0].wait_for_timeout(150)
    pages[0].click("#go");pages[0].wait_for_timeout(600)
    pages[0].screenshot(path=f"/tmp/smoke_{game}_1.png",full_page=True)
    steps=0;done=False
    for it in range(iters):
        acted=False;order=list(range(n));random.shuffle(order)
        for i in order:
            pg=pages[i]
            if pg.locator(".banner",has_text="gewonnen").count() or pg.locator(".banner",has_text="Gleichstand").count(): done=True;break
            if game=='imposter' and pg.locator('#sec').count() and random.random()<.3: pg.locator('#sec').evaluate("e=>e.click()")
            if pg.locator('#num').count(): pg.locator('#num').fill(str(random.randint(1,3000)))
            for sel in SEL:
                loc=pg.locator(sel)
                if loc.count():
                    k=random.randrange(loc.count()) if sel.startswith('[data') or sel.startswith('.modal') else 0
                    if sel in('#uno','#catch') and random.random()<.6: continue
                    if sel in('#doubt','#accept') and random.random()<.5: continue
                    try:
                        loc.nth(k).evaluate("e=>e.click()")
                        if sel==".slot.ok": pg.wait_for_timeout(30);loc2=pg.locator(".slot.sel");loc2.count() and loc2.first.evaluate("e=>e.click()")
                        acted=True;steps+=1
                    except Exception as e: pass
                    break
            if acted: pg.wait_for_timeout(40);break
        if done: break
        if not acted: pages[0].wait_for_timeout(250)
        if it==40: pages[1].screenshot(path=f"/tmp/smoke_{game}_2.png",full_page=True)
    print(game,"done",done,"steps",steps)
    pages[0].screenshot(path=f"/tmp/smoke_{game}_3.png",full_page=True)
    b.close()
finally:
  srv.terminate()
print("ERRORS:",errs[:8])
