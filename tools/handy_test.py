"""Test „Ein Handy für alle“: python3 tools/handy_test.py <spiel> <Spieler am Handy> <Bots> <Sekunden>
Spielt ohne Netzwerk an einem Handy, tippt reihum für alle. Ausgabe: wer dran war, Fehler (ERRORS: [] = gut)."""
import sys,subprocess,time,random,os
from collections import Counter
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
from playwright.sync_api import sync_playwright
game,nl,nb,secs=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
OWN={'flasche':['#spin','[data-k]','#done'],'wop':['[data-k]','#done','#next'],'wer-wuerde-eher':['[data-id]:not(.on):not([disabled])','#next'],
 'ich-hab-noch-nie':['[data-y]:not(.on)','#next'], 'imposter':['IMPSV','[data-g]','[data-v]:not([disabled]):not(.on)','#nx','#ev','#sec'],
 'activity':['#go','#next','#stop','[data-by]'],'schaetzen':['#send','#next','#again'],
 'farbwechsel':['.modal [data-c]','#accept','#take','.slot.ok','#keep','#draw','#next'],'hellseher':['[data-s]','[data-bid]:not([disabled])','.slot.ok','#next']}[game]
PORT='8767';srv=subprocess.Popen(["python3","-m","http.server",PORT,"-d",ROOT],stdout=-3,stderr=-3);time.sleep(1);errs=[];who=Counter();passes=0
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');ctx=b.new_context(viewport={"width":360,"height":800})
    ctx.route("**/peerjs*",lambda r:r.abort());ctx.route("**/fonts.g*/**",lambda r:r.abort())
    pg=ctx.new_page();pg.set_default_timeout(4000);pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(f"http://localhost:{PORT}/{game}/",wait_until="domcontentloaded");pg.fill("#pname","Leon");pg.click("#solo");pg.wait_for_selector("#addp")
    for i in range(nl+nb):
        pg.click("#addp");pg.fill("#npn",['Anna','Tim','Mia','Ole','Lea'][i] if i<nl else '');pg.click("#npl" if i<nl else "#npb");pg.wait_for_timeout(120)
    pg.screenshot(path=f"/tmp/handy_{game}_lobby.png",full_page=True);pg.click("#go");end=time.time()+secs;shot=0
    while time.time()<end:
        pg.wait_for_timeout(250)
        if pg.locator('#iam').count():passes+=1;pg.screenshot(path=f"/tmp/handy_{game}_pass.png");pg.locator('#iam').click();continue
        if pg.locator('.passbar b').count():who[pg.locator('.passbar b').inner_text()]+=1
        if pg.evaluate("document.documentElement.scrollWidth>innerWidth"):errs.append('zu breit')
        for s in OWN:
            if s=='IMPSV':
                if pg.locator('#sv').count() and '…' not in pg.inner_text('#gamebox'):pg.click('#sv');break
                continue
            l=pg.locator(s)
            if not l.count():continue
            if pg.locator('#num').count():pg.locator('#num').fill(str(random.randint(1,3000)))
            try:
                l.nth(random.randrange(l.count())).evaluate("e=>e.click()")
                if s=='.slot.ok':pg.wait_for_timeout(40);x=pg.locator('.slot.sel');x.count() and x.first.evaluate("e=>e.click()")
            except Exception:pass
            break
        if sum(who.values())>12 and not shot:shot=1;pg.screenshot(path=f"/tmp/handy_{game}.png")
    print(pg.inner_text('#gamebox')[:200].replace('\n',' '));b.close()
finally:srv.terminate()
print(game,'Handy war bei:',dict(who),'| Übergaben:',passes,'| ERRORS:',errs[:5])
