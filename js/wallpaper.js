/* Little Tales — hand-drawn scenes for the other 25 stories, in the same flat style as the Fox */
(function () {
  const base = window.LT_ART;
  const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const e=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const b=(x,y,w,h,f,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
  const l=(d,s,w=6)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ink="#3b2620", cream="#fff3cf", red="#9b2f3c", gold="#e0a03c", steel="#c9ced6", wood="#8a5a35", green="#6e8b57", white="#fff8ec";
  const eyes=(x,y,g=14,r=3.5)=>c(x-g/2,y,r,ink)+c(x+g/2,y,r,ink);
  const smile=(x,y,w=14)=>l(`M${x-w/2} ${y}q${w/2} ${w/2} ${w} 0`,ink,3);
  const kid=(x,y,col,hair=ink)=>p(`M${x-14} ${y-48}L${x-28} ${y}H${x+28}L${x+14} ${y-48}Z`,col)+c(x,y-68,24,hair)+c(x,y-62,19,"#e7b48f")+eyes(x,y-64)+smile(x,y-55,10)+b(x-14,y,8,16,ink)+b(x+6,y,8,16,ink);
  const knight=(x,y,col)=>p(`M${x-16} ${y-50}L${x-40} ${y-4}L${x} ${y-14}Z`,red)+b(x-22,y-54,44,54,steel,14)+b(x-7,y-54,14,54,col,0)+c(x,y-76,24,steel)+b(x-17,y-82,34,10,ink)+p(`M${x} ${y-98}q22-26 34-4q-18-4-34 4`,col)+b(x-16,y,11,18,"#7d8591")+b(x+5,y,11,18,"#7d8591");
  const dragon=(x,y)=>e(x,y-28,70,34,green)+p(`M${x-20} ${y-55}q-20-55 40-45q-10 20 5 45Z`,red)+c(x+66,y-40,30,green)+l(`M${x+55} ${y-46}q8 7 16 0M${x+74} ${y-44}q6 5 12 0`,ink,3)+l(`M${x-65} ${y-20}q-45 15-20 30h90`,green,14);
  const horse=(x,y)=>e(x,y-45,48,28,wood)+l(`M${x-30} ${y-30}V${y}M${x-8} ${y-25}V${y}M${x+18} ${y-25}V${y}M${x+36} ${y-32}V${y}`,wood,10)+l(`M${x+32} ${y-55}L${x+55} ${y-92}`,wood,24)+e(x+68,y-96,24,14,wood)+l(`M${x+42} ${y-100}L${x+18} ${y-60}M${x-47} ${y-50}q-30 5-22 40`,ink,9)+c(x+66,y-100,3,ink);
  const star=(x,y,r,f=cream)=>p(`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`,f);
  const pine=(x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s})">${p("M0-110L-26-60H-12L-34-30H-16L-42 0H42L16-30H34L12-60H26Z",f)}</g>`;
  const tree=(x,y,f)=>b(x-6,y-70,12,70,wood)+c(x-26,y-82,28,f)+c(x+26,y-86,30,f)+c(x,y-108,36,f);
  const castle=(x,y,f)=>b(x,y-90,34,90,f,0)+b(x+110,y-90,34,90,f,0)+b(x+30,y-65,84,65,f,0)+p(`M${x-5} ${y-90}l22-34l22 34ZM${x+105} ${y-90}l22-34l22 34Z`,red);

  const S = {
    "the-knocking-wardrobe":["night",b(235,130,130,195,wood,10)+l("M300 142V315",ink,4)+p("M303 145L345 160V300L303 312Z",ink)+e(316,215,6,9,cream)+e(334,215,6,9,cream)+kid(170,320,"#6c4a7a")+l("M245 180l-18-8M243 205h-20",cream,4)],
    "the-ghost-who-said-boo-softly":["night",p("M240 310V190q60-100 120 0v120l-24-18l-18 20l-18-20l-18 20l-18-20Z",white)+eyes(300,190,36,8)+e(300,222,8,11,ink)+e(255,225,10,6,"#f0a8a8")+e(345,225,10,6,"#f0a8a8")+c(430,325,9,red)],
    "the-pumpkin-with-two-faces":["dusk",e(260,265,55,65,"#d9692b")+e(340,265,55,65,"#d9692b")+e(300,265,60,70,"#ec8233")+b(292,180,16,28,green)+p("M265 240l14-22l14 22ZM307 240l14-22l14 22Z",ink)+p("M258 275q42 55 84 0q-42 18-84 0Z",ink)+e(420,325,30,10,"#b8c27a")+c(432,310,17,wood)],
    "footsteps-on-the-stairs":["night",[0,1,2,3,4].map(i=>b(150+i*60,300-i*35,60,45+i*35,wood,0)+b(150+i*60,300-i*35,66,9,gold)).join("")+e(180,288,12,6,cream)+e(240,253,12,6,cream)+e(300,218,12,6,cream)+e(405,135,26,22,"#d9a066")+c(425,115,17,"#d9a066")+eyes(428,112,12)],
    "the-whispering-woods":["night",[170,300,430].map((x,i)=>tree(x,325-i%2*10,"#4f6b4a")+eyes(x,230-i%2*10,24,5)).join("")+kid(240,332,red)+l("M355 200q20 12 0 24M370 190q34 22 0 44",cream,4)],
    "the-candle-in-the-empty-tower":["night",p("M240 330L255 150H345L360 330Z","#6a4a56")+p("M240 155L300 80L360 155Z",red)+c(300,205,55,"rgba(255,217,138,.35)")+b(278,180,44,60,"#ffd98a",20)+b(295,212,10,28,white)+e(300,202,6,11,"#f39b3b")+b(285,285,30,45,ink,12)],
    "the-monster-under-the-bed":["night",b(170,190,22,140,wood)+b(410,225,22,105,wood)+b(185,230,235,40,white,12)+b(255,222,165,48,red,14)+e(215,225,30,16,cream)+e(300,310,55,32,"#7f6ab0")+eyes(300,300,34,8)+l("M285 325q15-10 30 0",ink,3)],
    "the-midnight-scarecrow":["night",b(294,210,12,120,wood)+l("M220 220H380",wood,10)+p("M265 210h70l10 80h-90Z","#b0603a")+c(300,175,32,"#e7c27a")+p("M250 155h100l-24-8l-8-35h-36l-8 35Z",ink)+eyes(300,175,20)+smile(300,187)+l("M220 220l-18 18M220 220l-22 0M380 220l18 18M380 220h22",gold,5)],
    "the-littlest-knight":["day",b(345,215,70,105,wood,35)+c(398,272,6,gold)+knight(250,305,"#4f7fb0")+c(210,280,25,red)+star(210,280,15)],
    "sir-rowan-and-the-sleeping-dragon":["dusk",dragon(330,320)+knight(180,312,green)+l("M215 190h16l-16 18h16M250 160h11l-11 13h11",cream,4)],
    "the-rusty-armour":["dusk",castle(380,300,"#7a4a56")+knight(250,310,"#b0603a")+c(238,280,7,"#b0603a")+c(264,298,9,"#b0603a")+l("M195 230l-20-10M195 255h-24M305 230l20-10",cream,5)],
    "the-knight-who-lost-her-horse":["day",knight(190,312,red)+horse(390,305)],
    "the-shield-of-mirrors":["day",e(420,230,60,95,"#8f7a6a")+c(420,140,42,"#c99c74")+eyes(420,135,28,5)+l("M398 118l16 8M442 118l-16 8M405 162q15-10 30 0",ink,4)+knight(190,315,gold)+c(258,255,48,steel)+c(258,255,38,"#e6f4fa")+eyes(258,248,16)+smile(258,265,18)],
    "the-bridge-of-three-riddles":["day",p("M0 340H600V400H0Z","#5f9496")+p("M110 320Q300 150 490 320H430Q300 220 170 320Z",wood)+e(300,305,42,36,green)+c(300,262,32,green)+eyes(300,255,24,5)+smile(300,272,22)+knight(180,255,red)],
    "the-squire-s-first-night":["night",castle(330,325,"#5a3a5a")+kid(240,320,"#4f7fb0",wood)+l("M275 200V325",steel,6)+c(190,285,34,"rgba(255,217,138,.4)")+b(180,272,20,28,"#ffd98a")+star(240,130,24)],
    "the-golden-gauntlet":["day",knight(180,312,red)+knight(420,312,"#4f7fb0")+b(265,285,70,45,wood)+p("M270 285v-55q0-14 12-10v-34q8-12 16 0v-6q8-12 16 0v6q8-12 16 0v94Z",gold)+star(345,165,16)+star(250,200,12)],
    "the-castle-without-a-key":["dusk",castle(228,320,"#b98a6a")+b(275,255,50,65,ink,24)+c(430,190,24,"none")+l("M430 214a24 24 0 1 0-.1 0M430 214v85M430 275h22M430 297h18",gold,11)+kid(170,320,green)],
    "goodnight-little-boat":["night",p("M0 295Q150 275 300 295T600 295V400H0Z","#40608a")+p("M200 270H400L365 320H235Z",red)+l("M300 270V120",wood)+p("M308 125L385 250H308Z",white)+p("M292 150L230 250H292Z",cream)+l("M180 345q20-10 40 0M360 355q20-10 40 0",steel,4)],
    "the-blanket-of-stars":["night",c(230,190,30,steel)+c(230,198,22,"#e7b48f")+l("M215 195h10M235 195h10",ink,3)+p("M200 225h60l15 90h-90Z","#7c4a6a")+p("M250 245Q360 220 470 330H230Z","#2f3f7a")+[[290,270],[340,290],[395,310],[320,315],[360,255]].map(a=>star(...a,12)).join("")+l("M250 245l30-20",steel,3)],
    "the-teacup-that-sang":["day",b(170,300,260,20,wood)+e(300,298,95,12,steel)+p("M235 200H365Q360 295 300 295T235 200Z",white)+l("M362 215q45 0 22 40q-10 16-30 14",white,12)+p("M335 200l-8 22l12 8Z",steel)+eyes(300,230,34,5)+e(300,260,10,12,ink)+l("M250 175V140l25-8v32M350 165V125",red,5)+c(243,177,8,red)+c(343,167,8,red)],
    "the-paintbrush-of-spring":["day",kid(220,320,gold)+l("M248 270L320 200",wood,9)+e(328,192,10,18,red)+[[360,170,red],[420,215,"#d9708a"],[395,285,"#7f6ab0"],[465,300,gold]].map(([x,y,f])=>l(`M${x} ${y}V330`,green,4)+c(x-10,y,11,f)+c(x+10,y,11,f)+c(x,y-10,11,f)+c(x,y+10,11,f)+c(x,y,7,cream)).join("")],
    "the-map-in-the-bottle":["day",p("M0 295Q150 280 300 295T600 295V400H0Z","#4f8f98")+e(300,325,190,30,"#edcf98")+`<g transform="rotate(-18 300 240)">`+b(210,200,160,85,"rgba(220,245,240,.7)",35)+b(365,225,45,35,"rgba(220,245,240,.7)")+b(408,228,18,29,wood)+b(240,215,100,55,cream)+l("M255 255q20-35 40-15t25-10",red,3)+l("M315 220l14 14m0-14l-14 14",red,4)+`</g>`],
    "up-the-pebble-mountain":["day",p("M130 330L330 110L520 330Z","#8f7a6a")+p("M298 145L330 110L363 148L340 140L325 155Z",white)+l("M330 110V75",wood,4)+p("M330 75l35 10l-35 12Z",red)+e(230,300,45,13,"#c9b46a")+c(215,275,30,wood)+l("M215 275q14-12 4-18q-22 0-16 22q12 22 34 4",gold,5)+l("M262 295l5-30M270 297l18-25",ink,3)+c(267,262,5,ink)+c(289,270,5,ink)],
    "the-last-strawberry":["day",e(300,320,110,14,white)+p("M240 210Q300 170 360 210Q355 290 300 315Q245 290 240 210Z","#d9404a")+p("M300 195l-45 5l25-20l-5-28l25 22l25-22l-5 28l25 20Z",green)+[[270,230],[325,228],[298,260],[275,278],[326,272]].map(a=>c(...a,4,cream)).join("")+kid(150,320,"#4f7fb0")+kid(450,320,gold,wood)],
    "the-scarf-that-grew":["dusk",kid(170,320,"#4f7fb0")+kid(300,320,green,wood)+kid(430,320,"#7f6ab0",gold)+l("M115 300Q140 255 170 275T235 270T300 275T365 270T430 275T500 305",red,16)+[[130,140],[240,170],[360,130],[480,175]].map(a=>c(...a,5,white)).join("")]
  };
  const P = { day:["#f6dfad","#e3a560","#cf8f55","#b06a3d","#6f4a2d"], dusk:["#f0b479","#b8566a","#9a5560","#7c3f4c","#4f2b36"], night:["#2f1e45","#7a3e63","#5c3a5a","#452a48","#2c1b33"] };

  window.LT_ART = (name, label, opts) => {
    const s = name.startsWith("e:") && window.LT_STORIES.find((x) => x.art === name);
    if (!s || !S[s.id]) return base(name, label, opts);
    const [time, art] = S[s.id], t = P[time], g = "w-" + s.id;
    return `<svg viewBox="0 ${opts && opts.card ? "80 600 270" : "0 600 400"}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label.replace(/"/g, "&quot;")}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient></defs><rect width="600" height="400" fill="url(#${g})"/>`
      + c(480,125,70,"rgba(255,243,207,.3)") + c(480,125,40,cream) + star(110,115,9) + star(210,95,6) + star(390,120,7)
      + p("M0 250Q120 200 240 235T600 220V400H0Z",t[2]) + p("M0 280Q160 245 320 270T600 262V400H0Z",t[3])
      + pine(120,285,.6,t[4]) + pine(470,282,.55,t[4]) + tree(45,335,red) + tree(560,340,"#a8423f")
      + p("M0 315Q150 290 300 305T600 300V400H0Z",t[4]) + art + "</svg>";
  };
})();
