/* Hellseher – illustrierte Kartenbilder (eigene Zeichnungen). Alle Bilder: viewBox 0 0 100 145 */
(function(){
const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="hsSkin" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffe6d2"/><stop offset=".55" stop-color="#eeb18f"/><stop offset="1" stop-color="#b9715a"/></radialGradient>
<radialGradient id="hsSkinOld" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffe9da"/><stop offset=".6" stop-color="#e2a98d"/><stop offset="1" stop-color="#9f6450"/></radialGradient>
<radialGradient id="hsSkinDark" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#e0a878"/><stop offset=".6" stop-color="#ad6d45"/><stop offset="1" stop-color="#6b3c22"/></radialGradient>
<linearGradient id="hsMetal" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f5f8fc"/><stop offset=".35" stop-color="#aab6c4"/><stop offset=".55" stop-color="#5a6575"/><stop offset=".8" stop-color="#d9e1ea"/><stop offset="1" stop-color="#6f7b8b"/></linearGradient>
<linearGradient id="hsMetalV" x1="0" x2="1"><stop offset="0" stop-color="#4c5666"/><stop offset=".3" stop-color="#e9eef4"/><stop offset=".5" stop-color="#9aa6b5"/><stop offset=".75" stop-color="#cfd8e2"/><stop offset="1" stop-color="#465060"/></linearGradient>
<linearGradient id="hsGold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff4b8"/><stop offset=".35" stop-color="#eabb4a"/><stop offset=".65" stop-color="#9c6a0c"/><stop offset="1" stop-color="#f7d878"/></linearGradient>
<linearGradient id="hsSkyB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#081233"/><stop offset=".7" stop-color="#1d3f8f"/><stop offset="1" stop-color="#4a6fc0"/></linearGradient>
<linearGradient id="hsTabard" x1="0" x2="1"><stop offset="0" stop-color="#0d2a78"/><stop offset=".5" stop-color="#2f62d8"/><stop offset="1" stop-color="#0d2a78"/></linearGradient>
<linearGradient id="hsPlume" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#8fb8ff"/><stop offset=".5" stop-color="#2d63e0"/><stop offset="1" stop-color="#0c2a80"/></linearGradient>
<linearGradient id="hsLava" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1b0503"/><stop offset=".6" stop-color="#5c120a"/><stop offset="1" stop-color="#e2501a"/></linearGradient>
<linearGradient id="hsScale" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ff7a45"/><stop offset=".45" stop-color="#c3260f"/><stop offset="1" stop-color="#4d0703"/></linearGradient>
<linearGradient id="hsBelly" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset="1" stop-color="#c47a2c"/></linearGradient>
<linearGradient id="hsHorn" x1="0" x2="1"><stop offset="0" stop-color="#fbf1d6"/><stop offset=".6" stop-color="#b9a67a"/><stop offset="1" stop-color="#5e5132"/></linearGradient>
<radialGradient id="hsEye" cx=".4" cy=".4" r=".6"><stop offset="0" stop-color="#fffbd0"/><stop offset=".45" stop-color="#ffc21a"/><stop offset="1" stop-color="#c25b00"/></radialGradient>
<linearGradient id="hsForest" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f7a4c"/><stop offset=".55" stop-color="#0f3a24"/><stop offset="1" stop-color="#041409"/></linearGradient>
<linearGradient id="hsCloak" x1="0" x2="1"><stop offset="0" stop-color="#0b3a20"/><stop offset=".45" stop-color="#2c8a4f"/><stop offset="1" stop-color="#082a17"/></linearGradient>
<linearGradient id="hsHair" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#d46a2c"/><stop offset=".5" stop-color="#8e3612"/><stop offset="1" stop-color="#4d1a07"/></linearGradient>
<linearGradient id="hsLeaf" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b8f07a"/><stop offset="1" stop-color="#2f8a2c"/></linearGradient>
<linearGradient id="hsDesert" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff9a3c"/><stop offset=".55" stop-color="#ffd27a"/><stop offset="1" stop-color="#e0a24c"/></linearGradient>
<pattern id="hsNemes" width="100" height="6" patternUnits="userSpaceOnUse"><rect width="100" height="3" fill="#f1c24a"/><rect y="3" width="100" height="3" fill="#1d4aa8"/></pattern>
<linearGradient id="hsNemesShade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<radialGradient id="hsCosmos" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#6a3fd0"/><stop offset=".5" stop-color="#2a145e"/><stop offset="1" stop-color="#0a0420"/></radialGradient>
<linearGradient id="hsRobe" x1="0" x2="1"><stop offset="0" stop-color="#1e0f52"/><stop offset=".5" stop-color="#4b2aa8"/><stop offset="1" stop-color="#170a40"/></linearGradient>
<linearGradient id="hsBeard" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#d9dde6"/><stop offset="1" stop-color="#9aa1b3"/></linearGradient>
<linearGradient id="hsWood" x1="0" x2="1"><stop offset="0" stop-color="#3a2008"/><stop offset=".5" stop-color="#9a6528"/><stop offset="1" stop-color="#3a2008"/></linearGradient>
<radialGradient id="hsGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#a6f0ff" stop-opacity=".9"/><stop offset="1" stop-color="#3fb8ff" stop-opacity="0"/></radialGradient>
<radialGradient id="hsWarm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffd24a" stop-opacity=".8"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></radialGradient>
<linearGradient id="hsCurtain" x1="0" x2="1"><stop offset="0" stop-color="#3d0610"/><stop offset=".12" stop-color="#a0142c"/><stop offset=".25" stop-color="#4a0712"/><stop offset=".38" stop-color="#b3192f"/><stop offset=".5" stop-color="#520815"/><stop offset=".62" stop-color="#a8152d"/><stop offset=".75" stop-color="#45060f"/><stop offset=".88" stop-color="#b01a31"/><stop offset="1" stop-color="#3a050e"/></linearGradient>
<pattern id="hsHarle" width="12" height="16" patternUnits="userSpaceOnUse"><rect width="12" height="16" fill="#d81f3c"/><path d="M6 0L12 8L6 16L0 8Z" fill="#f4c21f"/><path d="M6 0L12 8L6 16L0 8Z" fill="none" stroke="#3a0a10" stroke-width=".6"/></pattern>
<radialGradient id="hsSpot" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<radialGradient id="hsVig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
<filter id="hsBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="hsBlurS" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".7"/></filter>
<filter id="hsGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .16 0"/></filter>
</defs></svg>`;
const eye=(x,y,iris,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r*1.55}" ry="${r}" fill="#fbf7f2"/><circle cx="${x}" cy="${y}" r="${r*.82}" fill="${iris}"/><circle cx="${x}" cy="${y}" r="${r*.4}" fill="#120a06"/><circle cx="${x-r*.3}" cy="${y-r*.35}" r="${r*.25}" fill="#fff"/><path d="M${x-r*1.6} ${y-r*.2}Q${x} ${y-r*1.5} ${x+r*1.6} ${y-r*.2}" stroke="#2a140a" stroke-width="${r*.45}" fill="none" stroke-linecap="round"/>`;
const stars=(n,seed,col)=>{let s='',k=seed;for(let i=0;i<n;i++){k=(k*9301+49297)%233280;const x=k/233280*100;k=(k*9301+49297)%233280;const y=k/233280*80;k=(k*9301+49297)%233280;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.3+k/233280*.7).toFixed(2)}" fill="${col||'#fff'}" opacity="${(.4+k/233280*.6).toFixed(2)}"/>`}return s};
const finish=`<rect width="100" height="145" fill="url(#hsVig)"/><rect width="100" height="145" filter="url(#hsGrain)"/>`;
const ART={
/* Blau – Ritter */
b:`<rect width="100" height="145" fill="url(#hsSkyB)"/>${stars(26,7)}<circle cx="80" cy="20" r="16" fill="#fff6d0" opacity=".18" filter="url(#hsBlur)"/><circle cx="80" cy="20" r="8" fill="#fff4cc"/><circle cx="83" cy="18" r="7" fill="#d9e2ff" opacity=".35"/>
<path d="M0 100V84h6v-6h4v6h8V70h3l3-6 3 6h3v14h10v-8h5v8h40v-14h3l3-7 3 7h3v14h4V100Z" fill="#0a1228"/><rect x="66" y="74" width="2" height="4" fill="#ffd56a" opacity=".8"/><rect x="20" y="76" width="2" height="3" fill="#ffd56a" opacity=".8"/>
<path d="M4 145Q6 112 26 104L74 104Q94 112 96 145Z" fill="url(#hsMetal)" stroke="#1d2533" stroke-width="1.2"/>
<path d="M8 128Q20 108 38 106M92 128Q80 108 62 106" stroke="#fff" stroke-width="1.2" opacity=".55" fill="none"/>
<path d="M14 118Q18 106 32 104" stroke="#1d2533" stroke-width="1" fill="none"/><path d="M86 118Q82 106 68 104" stroke="#1d2533" stroke-width="1" fill="none"/>
<circle cx="18" cy="120" r="1.3" fill="#3a4454"/><circle cx="82" cy="120" r="1.3" fill="#3a4454"/>
<path d="M33 110H67L63 145H37Z" fill="url(#hsTabard)" stroke="#e9bb4a" stroke-width="1.4"/>
<path d="M50 116l2.6 6.4 6.8.4-5.3 4.4 1.8 6.6-5.9-3.7-5.9 3.7 1.8-6.6-5.3-4.4 6.8-.4z" fill="url(#hsGold)" stroke="#6a4a08" stroke-width=".5"/>
<path d="M38 96Q50 104 62 96L64 108Q50 114 36 108Z" fill="url(#hsMetalV)" stroke="#1d2533" stroke-width=".8"/>
<path d="M48 30C49 16 60 6 76 5C69 9 66 13 66 18C72 13 81 13 88 17C79 19 73 23 70 29C76 27 82 29 86 34C76 33 66 34 56 36Z" fill="url(#hsPlume)" stroke="#071a52" stroke-width=".6"/>
<path d="M52 28C56 18 64 11 74 8M56 32C64 24 74 18 84 18M60 34C68 30 76 30 84 33" stroke="#b9d3ff" stroke-width=".7" fill="none" opacity=".8"/>
<path d="M30 62Q30 30 50 27Q70 30 70 62L70 90Q62 99 50 99Q38 99 30 90Z" fill="url(#hsMetalV)" stroke="#1d2533" stroke-width="1.2"/>
<path d="M50 27V99" stroke="#2b3443" stroke-width="1.4"/><path d="M48.6 28V98" stroke="#fff" stroke-width=".6" opacity=".7"/>
<path d="M30 56H70" stroke="#2b3443" stroke-width="1"/><rect x="32" y="58" width="36" height="5" rx="1.5" fill="#05070b"/><rect x="33" y="58.5" width="34" height="1" fill="#6b7a91" opacity=".6"/>
<path d="M30 70H70" stroke="#2b3443" stroke-width=".8"/>${[0,1,2,3,4].map(i=>`<circle cx="${58+i*2.4}" cy="${76+(i%2)*3}" r=".9" fill="#05070b"/><circle cx="${58+i*2.4}" cy="${82+(i%2)*3}" r=".9" fill="#05070b"/>`).join('')}
<path d="M35 36Q38 31 45 30" stroke="#fff" stroke-width="2" opacity=".75" fill="none" stroke-linecap="round"/><path d="M34 66Q33 80 37 90" stroke="#fff" stroke-width="1.4" opacity=".45" fill="none"/>
<path d="M88 145L94 98" stroke="url(#hsMetalV)" stroke-width="3"/><rect x="88" y="92" width="10" height="3" rx="1" fill="url(#hsGold)" transform="rotate(8 93 93)"/><path d="M95 92L96 82" stroke="#5a3a18" stroke-width="2.4"/><circle cx="96.2" cy="81" r="1.8" fill="url(#hsGold)"/>${finish}`,
/* Rot – Drache */
r:`<rect width="100" height="145" fill="url(#hsLava)"/><path d="M0 120L22 96L32 102L46 84L58 100L70 92L100 118V145H0Z" fill="#250604"/><path d="M42 88L46 84L50 90Z" fill="#ff7a1a"/><circle cx="46" cy="80" r="10" fill="#ff6a1a" opacity=".35" filter="url(#hsBlur)"/>
${stars(18,3,'#ffb04a')}<path d="M40 22Q30 14 34 6Q40 14 48 12Q44 4 50 0" stroke="#5a4a48" stroke-width="5" fill="none" opacity=".35" filter="url(#hsBlur)"/>
<path d="M66 145C62 122 58 106 60 94C52 92 40 90 28 86C18 83 9 79 9 72C9 65 17 61 28 61C38 59 46 53 54 46C61 41 74 40 83 49C92 58 94 76 90 92C88 110 92 128 97 145Z" fill="url(#hsScale)" stroke="#2a0402" stroke-width="1.2"/>
<path d="M60 94C62 110 66 128 70 145L84 145C80 126 78 110 80 96Z" fill="url(#hsBelly)" opacity=".9"/>${[0,1,2,3,4,5].map(i=>`<path d="M${62+i*.6} ${100+i*8}Q${71+i} ${97+i*8} ${80+i*.6} ${100+i*8}" stroke="#8a4a18" stroke-width=".8" fill="none"/>`).join('')}
<path d="M83 49L92 40L90 52L98 46L94 60L100 58L93 72" fill="#7a1206" stroke="#2a0402" stroke-width=".8"/>
<path d="M66 45C72 30 80 18 96 10C86 20 82 30 80 44Z" fill="url(#hsHorn)" stroke="#3a301e" stroke-width=".8"/><path d="M56 47C58 34 62 24 72 16C66 26 64 36 64 46Z" fill="url(#hsHorn)" stroke="#3a301e" stroke-width=".8"/>
<path d="M70 30l3 1M74 22l3 1.5M60 34l3 .5" stroke="#5e5132" stroke-width=".8"/>
<path d="M9 72C14 76 22 80 32 81C42 82 50 84 58 88" stroke="#2a0402" stroke-width="1.4" fill="none"/>
${[0,1,2,3,4,5,6].map(i=>`<path d="M${14+i*5.5} ${76+i*.9}l1.6 4 1.6-3.6z" fill="#fff8e8" stroke="#6a5a40" stroke-width=".3"/>`).join('')}
<path d="M42 58Q52 50 64 54" stroke="#3a0603" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<ellipse cx="54" cy="60" rx="7" ry="4.4" fill="url(#hsEye)" stroke="#2a0402" stroke-width=".8"/><ellipse cx="54" cy="60" rx="1.2" ry="4" fill="#160200"/><circle cx="51.5" cy="58.5" r="1" fill="#fff"/>
<circle cx="54" cy="60" r="9" fill="#ffb000" opacity=".25" filter="url(#hsBlur)"/>
<ellipse cx="14" cy="69" rx="2" ry="1.2" fill="#2a0402"/><path d="M8 64Q2 58 6 50Q10 56 16 54" stroke="#888" stroke-width="3" fill="none" opacity=".35" filter="url(#hsBlurS)"/>
${[[64,74],[70,82],[76,70],[72,62],[80,84],[66,88],[84,76],[86,64],[78,92]].map(([x,y])=>`<path d="M${x-3} ${y}Q${x} ${y-3.4} ${x+3} ${y}" stroke="#ff9c6a" stroke-width=".7" fill="none" opacity=".7"/>`).join('')}
<path d="M30 63Q40 58 48 50" stroke="#ffb08a" stroke-width="1.2" opacity=".55" fill="none"/>${finish}`,
/* Grün – Druidin */
g:`<rect width="100" height="145" fill="url(#hsForest)"/><path d="M30 0L22 145M78 0L88 145" stroke="#05170c" stroke-width="9"/><path d="M8 0L2 145M96 0L100 145" stroke="#061a0d" stroke-width="6"/>
<path d="M40 0L28 90L44 90Z" fill="#d8ffb0" opacity=".12"/><path d="M60 0L56 90L72 90Z" fill="#d8ffb0" opacity=".1"/>
${[[14,40],[86,30],[20,96],[84,100],[10,70],[92,70],[70,14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.6" fill="url(#hsWarm)"/><circle cx="${x}" cy="${y}" r=".8" fill="#fffbd8"/>`).join('')}
<path d="M6 145Q10 92 24 66Q30 24 50 20Q70 24 76 66Q90 92 94 145Z" fill="url(#hsCloak)" stroke="#031a0c" stroke-width="1.2"/>
<path d="M24 66Q34 40 50 38Q66 40 76 66" stroke="#4fc07a" stroke-width="1" opacity=".5" fill="none"/>
<path d="M33 52Q34 40 50 38Q66 40 67 52L70 112Q50 124 30 112Z" fill="#05190c"/>
<path d="M33 58Q30 90 26 116Q34 112 38 98Q36 80 38 62Z" fill="url(#hsHair)"/><path d="M67 58Q70 90 74 116Q66 112 62 98Q64 80 62 62Z" fill="url(#hsHair)"/>
<path d="M40 100Q50 108 60 100L62 114Q50 120 38 114Z" fill="url(#hsSkin)"/>
<path d="M37 62Q37 46 50 45Q63 46 63 62Q63 80 56 88Q50 93 44 88Q37 80 37 62Z" fill="url(#hsSkin)"/>
<path d="M37 60Q40 48 50 47Q44 52 42 62Q38 70 37 60Z" fill="url(#hsHair)"/><path d="M63 60Q60 48 50 47Q58 52 59 62Q62 70 63 60Z" fill="url(#hsHair)"/>
${eye(44.2,66,'#2f9e55',1.9)}${eye(55.8,66,'#2f9e55',1.9)}
<path d="M41 61.5Q44 60 47 61.4M53 61.4Q56 60 59 61.5" stroke="#5a2a10" stroke-width=".9" fill="none"/>
<path d="M50 67Q49 74 47.6 76.4Q50 77.6 52.4 76.4" stroke="#b0664a" stroke-width=".8" fill="none"/><path d="M45.4 81.6Q50 84.4 54.6 81.6Q50 86.6 45.4 81.6Z" fill="#c44a4a"/><path d="M45.4 81.6Q50 82.6 54.6 81.6" stroke="#7a2020" stroke-width=".5" fill="none"/>
<ellipse cx="42" cy="75" rx="3" ry="1.6" fill="#ff8a8a" opacity=".35"/><ellipse cx="58" cy="75" rx="3" ry="1.6" fill="#ff8a8a" opacity=".35"/>
${[[36,52,-40],[41,48,-20],[47,46,-5],[53,46,5],[59,48,20],[64,52,40]].map(([x,y,r])=>`<path d="M${x} ${y}q-2.2-5 0-9q2.2 4 0 9z" fill="url(#hsLeaf)" stroke="#1d5a1b" stroke-width=".4" transform="rotate(${r} ${x} ${y})"/>`).join('')}
<circle cx="50" cy="42.5" r="2" fill="#ffd24a" stroke="#8a5a08" stroke-width=".5"/>
<path d="M44 118l6-6 6 6-6 6z" fill="url(#hsGold)" stroke="#6a4a08" stroke-width=".6"/><path d="M47 118h6" stroke="#2c8a4f" stroke-width="1.2"/>
<path d="M84 145L80 52" stroke="url(#hsWood)" stroke-width="3.4" stroke-linecap="round"/><path d="M80 54Q72 46 76 38Q82 44 80 54Q86 44 92 46Q88 54 80 54" fill="url(#hsLeaf)"/><circle cx="80" cy="48" r="6" fill="url(#hsWarm)" opacity=".7"/>${finish}`,
/* Gelb – Pharao */
y:`<rect width="100" height="145" fill="url(#hsDesert)"/><circle cx="50" cy="30" r="22" fill="#fff2b0" opacity=".9"/><circle cx="50" cy="30" r="32" fill="#fff2b0" opacity=".25" filter="url(#hsBlur)"/>
<path d="M0 96L18 70L36 96Z" fill="#c2802c"/><path d="M18 70L36 96H24Z" fill="#9a5f1c"/><path d="M62 96L84 64L100 86V96Z" fill="#c2802c"/><path d="M84 64L100 86V96H92Z" fill="#9a5f1c"/>
<path d="M0 100Q30 92 60 100T100 98V145H0Z" fill="#d79a48"/>
<path d="M8 145Q10 116 30 108L70 108Q90 116 92 145Z" fill="url(#hsSkinDark)"/>
<path d="M14 145Q16 120 50 116Q84 120 86 145Z" fill="#1d4aa8"/>${['#f1c24a','#1fa3a0','#c0392b','#f1c24a','#1d4aa8','#f1c24a'].map((c,i)=>`<path d="M${16+i*3} 145Q${18+i*3} ${122+i*3.4} 50 ${118+i*3.6}Q${82-i*3} ${122+i*3.4} ${84-i*3} 145" stroke="${c}" stroke-width="3" fill="none"/>`).join('')}
<path d="M22 50Q24 28 50 26Q76 28 78 50L86 112L66 104L64 70H36L34 104L14 112Z" fill="url(#hsNemes)" stroke="#5a3a08" stroke-width="1"/>
<path d="M22 50Q24 28 50 26Q76 28 78 50L86 112L66 104L64 70H36L34 104L14 112Z" fill="url(#hsNemesShade)"/>
<path d="M36 56Q36 42 50 41Q64 42 64 56Q64 76 58 84Q50 90 42 84Q36 76 36 56Z" fill="url(#hsSkinDark)"/>
<path d="M34 46Q50 38 66 46" stroke="url(#hsGold)" stroke-width="3.4" fill="none"/>
<path d="M50 30Q46 34 48 38Q50 42 50 44Q50 42 52 38Q54 34 50 30Z" fill="url(#hsGold)" stroke="#5a3a08" stroke-width=".5"/><circle cx="50" cy="33" r=".9" fill="#c0392b"/>
${eye(43.6,60,'#3a2412',1.8)}${eye(56.4,60,'#3a2412',1.8)}
<path d="M40.4 60.4L37.4 61.8M59.6 60.4L62.6 61.8" stroke="#120a06" stroke-width=".9"/><path d="M40 55.4Q43.6 53.6 47 55M53 55Q56.4 53.6 60 55.4" stroke="#1d1008" stroke-width="1.1" fill="none"/>
<path d="M50 61Q49 68 47.6 70Q50 71.2 52.4 70" stroke="#6b3c22" stroke-width=".8" fill="none"/><path d="M45.8 75.2Q50 77.4 54.2 75.2Q50 79.2 45.8 75.2Z" fill="#7a3a26"/>
<path d="M46.6 84H53.4L52.4 100H47.6Z" fill="#1d4aa8" stroke="url(#hsGold)" stroke-width=".8"/>${[0,1,2,3].map(i=>`<path d="M46.8 ${87+i*3.4}H53.2" stroke="#f1c24a" stroke-width="1"/>`).join('')}
<path d="M36 62Q34 66 36 70M64 62Q66 66 64 70" stroke="url(#hsGold)" stroke-width="1.6" fill="none"/>${finish}`,
/* Zauberer – Erzmagier */
z:`<rect width="100" height="145" fill="url(#hsCosmos)"/>${stars(40,11)}<ellipse cx="30" cy="30" rx="30" ry="14" fill="#c86bff" opacity=".2" filter="url(#hsBlur)"/><ellipse cx="76" cy="60" rx="24" ry="10" fill="#4fd0ff" opacity=".18" filter="url(#hsBlur)"/>
<path d="M10 120Q20 70 50 76Q30 90 30 120" stroke="#9be7ff" stroke-width="1.2" fill="none" opacity=".5"/><path d="M92 130Q86 90 60 88" stroke="#e6a6ff" stroke-width="1" fill="none" opacity=".5"/>
<path d="M6 145Q10 100 30 90L70 90Q90 100 94 145Z" fill="url(#hsRobe)" stroke="#0b0426" stroke-width="1"/><path d="M42 92L46 145M58 92L54 145" stroke="url(#hsGold)" stroke-width="2.4"/>
<path d="M30 56Q34 50 50 50Q66 50 70 56L72 74Q50 82 28 74Z" fill="url(#hsSkinOld)"/>
<path d="M32 70Q30 96 40 120Q50 138 60 120Q70 96 68 70Q60 76 50 76Q40 76 32 70Z" fill="url(#hsBeard)" stroke="#8a90a2" stroke-width=".6"/>
${[0,1,2,3,4,5,6].map(i=>`<path d="M${36+i*4.6} 76Q${37+i*4.4} 96 ${44+i*2.2} ${116+(i%3)*4}" stroke="#a8afc0" stroke-width=".6" fill="none" opacity=".8"/>`).join('')}
<path d="M38 74Q44 70 50 74Q56 70 62 74Q58 80 50 78Q42 80 38 74Z" fill="#f4f6fa" stroke="#9aa1b3" stroke-width=".5"/>
${eye(42.4,62,'#3fd8ff',1.8)}${eye(57.6,62,'#3fd8ff',1.8)}<circle cx="42.4" cy="62" r="3.4" fill="#3fd8ff" opacity=".25" filter="url(#hsBlurS)"/><circle cx="57.6" cy="62" r="3.4" fill="#3fd8ff" opacity=".25" filter="url(#hsBlurS)"/>
<path d="M36 57Q42 53 48 57.4M52 57.4Q58 53 64 57" stroke="#f4f6fa" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M50 62Q48.6 68 47.4 70Q50 71.4 52.6 70" stroke="#9f6450" stroke-width=".8" fill="none"/><path d="M36 66Q38 68 37 72M64 66Q62 68 63 72" stroke="#9f6450" stroke-width=".6" fill="none"/>
<path d="M14 52Q50 40 86 52Q76 58 50 56Q24 58 14 52Z" fill="#2a1270" stroke="#0b0426" stroke-width="1"/><path d="M30 50Q44 10 66 2Q60 18 70 48Z" fill="url(#hsRobe)" stroke="#0b0426" stroke-width="1"/>
<path d="M30 49Q50 44 70 48" stroke="url(#hsGold)" stroke-width="3"/><path d="M48 24l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z" fill="#ffe9a8"/><circle cx="58" cy="36" r="1" fill="#ffe9a8"/><circle cx="40" cy="40" r=".8" fill="#ffe9a8"/>
<path d="M86 145L82 40" stroke="url(#hsWood)" stroke-width="3.4" stroke-linecap="round"/><path d="M78 42Q82 34 86 42" stroke="url(#hsWood)" stroke-width="2.4" fill="none"/>
<circle cx="82" cy="30" r="14" fill="url(#hsGlow)"/><path d="M82 21L86 30L82 39L78 30Z" fill="#e9fbff" stroke="#7fe0ff" stroke-width=".8"/><path d="M82 21L82 39" stroke="#7fe0ff" stroke-width=".5"/>
<path d="M70 98Q78 92 84 96Q80 102 72 104Z" fill="url(#hsSkinOld)" stroke="#6e3f2c" stroke-width=".6"/>${finish}`,
/* Narr – Hofnarr */
n:`<rect width="100" height="145" fill="url(#hsCurtain)"/><rect width="100" height="145" fill="url(#hsSpot)"/><path d="M0 0H100V10Q75 18 50 10Q25 18 0 10Z" fill="#5a0a16"/><path d="M0 8Q25 16 50 8Q75 16 100 8" stroke="url(#hsGold)" stroke-width="1.6" fill="none"/>
${[[18,30,'#31d7e8'],[50,18,'#f4c21f'],[82,30,'#ff4d6d']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="4.4" fill="${c}" stroke="#2a0a10" stroke-width=".6"/><circle cx="${x-1.4}" cy="${y-1.4}" r="1.3" fill="#fff" opacity=".7"/>`).join('')}
<path d="M8 145Q10 108 30 100L70 100Q90 108 92 145Z" fill="url(#hsHarle)" stroke="#2a0a10" stroke-width="1"/>
<path d="M24 102L30 110L36 102L42 110L50 102L58 110L64 102L70 110L76 102L72 96H28Z" fill="#fbf7f0" stroke="#9a8a7a" stroke-width=".6"/>
<path d="M36 66Q36 50 50 49Q64 50 64 66Q64 84 57 92Q50 97 43 92Q36 84 36 66Z" fill="#fbf4ec" stroke="#c9b8a8" stroke-width=".6"/>
<path d="M36 64Q42 58 50 60Q58 58 64 64Q60 72 50 70Q40 72 36 64Z" fill="#1b1b2a"/><path d="M39 65Q44 61 48 64.4M52 64.4Q56 61 61 65" stroke="#f4c21f" stroke-width=".8" fill="none"/>
${eye(44,66,'#5a3a8a',1.7)}${eye(56,66,'#5a3a8a',1.7)}
<path d="M58.4 70l1.4 4 1.4-4" fill="#1b1b2a"/><path d="M50 70Q49 75 48 77Q50 78 52 77" stroke="#c9a898" stroke-width=".7" fill="none"/>
<path d="M42 82Q50 90 58 82Q50 86 42 82Z" fill="#c42a3a" stroke="#7a1020" stroke-width=".6"/><path d="M41 81Q42 84 44 84.4M59 81Q58 84 56 84.4" stroke="#c9a898" stroke-width=".6" fill="none"/>
<circle cx="42" cy="77" r="2.4" fill="#ff8aa0" opacity=".5"/><circle cx="58" cy="77" r="2.4" fill="#ff8aa0" opacity=".5"/>
<path d="M34 58Q30 40 14 44Q8 46 10 54Q18 48 28 56Z" fill="#d81f3c" stroke="#2a0a10" stroke-width=".8"/><path d="M66 58Q70 40 86 44Q92 46 90 54Q82 48 72 56Z" fill="#f4c21f" stroke="#2a0a10" stroke-width=".8"/>
<path d="M38 54Q40 30 50 24Q60 30 62 54Q50 50 38 54Z" fill="#f4c21f" stroke="#2a0a10" stroke-width=".8"/><path d="M50 24Q56 34 62 54Q56 52 50 51Z" fill="#d81f3c"/>
<path d="M34 58Q50 50 66 58" stroke="#2a0a10" stroke-width="3.6" fill="none"/><path d="M34 58Q50 50 66 58" stroke="url(#hsGold)" stroke-width="2.2" fill="none"/>
${[[9,55],[91,55],[50,22]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="url(#hsGold)" stroke="#6a4a08" stroke-width=".5"/><path d="M${x-1.2} ${y+.6}h2.4" stroke="#3a2a04" stroke-width=".6"/>`).join('')}${finish}`
};
window.HS_ART=ART;window.HS_DEFS=DEFS;
})();
