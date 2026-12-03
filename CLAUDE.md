# GymDiary — kontext pro AI asistenta

Osobní tréninkový deník Tomáše Jirků (26 let, **99 kg** k 31. 8. 2026, 184 cm, česky).
Jednouživatelská PWA. Živě běží na **https://bulpug-hash.github.io/gymdiary/**

---

## 1. Rychlý start

```bash
pnpm install
pnpm dev        # vite dev server
pnpm check      # tsc --noEmit  — MUSÍ projít před každým commitem
pnpm build      # vite build + esbuild serveru → dist/
```

**Před každým pushem spusť `pnpm check` i `pnpm build`.** Deploy je automatický a rozbitý build znamená rozbitý web.

---

## 2. Deploy

`.github/workflows/deploy.yml` → push do `main` → GitHub Actions → GitHub Pages.
Build běží s `vite build --base=./`, takže všechny cesty jsou relativní.
Trvá ~90–120 s. Ověř výsledek přes Actions API nebo tvrdým reloadem s cache-busting query (`?v=N`).

Repo: `bulpug-hash/gymdiary` (public, kvůli Pages na free plánu).
Manus (původní hosting) je **kompletně odstraněný** — nic na něm nesmí záviset.

**Pozor:** kontejner Claude Cowork nemá přístup na `api.github.com` ani `git push` (agent proxy vrací 403).
Push se dělá přes uživatelův počítač — `mcp__remote-devices__device_bash` na jeho stroji síť má:

```bash
# na jeho stroji
git clone https://x-access-token:$TOKEN@github.com/bulpug-hash/gymdiary.git
```

Soubory se tam dostanou přes `SendUserFile` (tarball) → `device_commit_files` do `~/Downloads/`
→ `tar xzf` v klonu → commit → push. Base64 v heredocu **nefunguje spolehlivě** (data se komolí),
tarball přes `device_commit_files` je ověřená cesta. Vždy porovnej `sha256` na obou stranách.

---

## 3. Architektura

```
client/
  index.html               ← Google Fonts (Archivo), theme-color, manifest
  public/docs/             ← dokumenty ke stažení (silový plán v5.2 .docx, běžecký plán .pdf)
  src/
    index.css              ← DESIGN TOKENY (--gd-*) pro obě témata + Tailwind aliasy
    App.tsx                ← ThemeProvider (dark default, switchable), Toaster
    pages/Home.tsx         ← shell + spodní navigace (6 záložek)
    contexts/ThemeContext.tsx
    hooks/useWorkoutData.ts← localStorage persistence + merge záznamů
    lib/
      data.ts              ← ⭐ JEDINÝ ZDROJ PRAVDY (~200 KB)
      weekGuide.ts         ← texty pro záložku Průvodce
      exerciseDescriptions.ts
      recoveryData.ts      ← obnovená historie W1–W14 (čte LEGACY_PLAN_WEEKS)
      types.ts             ← type Tab
    components/
      Overview.tsx Plan.tsx Guide.tsx Diary.tsx Progress.tsx Tools.tsx
```

### Záložky (pořadí v `TABS` v Home.tsx)
`01 Přehled · 02 Plán · 03 Průvodce · 04 Deník · 05 Progres · 06 Nástroje`

### Klíčové exporty v `lib/data.ts`

| Export | Význam |
|---|---|
| `GOALS` | `{ bench: 130, squat: 190, deadlift: 230 }` |
| `STARTING_MAXES` / `CURRENT_MAXES` | `{ bench: 127, squat: 185, deadlift: 230 }` |
| `PLAN_START_DATE` | `'2026-08-31'` — pondělí, začátek T1 |
| `PHASE3_WEEKS` | aktuální plán, 13 týdnů (`np1`…`np13`), Po–Ne |
| `LEGACY_PLAN_WEEKS` | starý plán `w1`…`w16` — **nemazat**, drží historii |
| `DEFAULT_RECORDS` | reálná historie (únor–srpen 2026) |
| `PLANNED_RECORDS` | 295 předepsaných sérií, `planned: true` |
| `RUNNING_PROGRAM` / `runForWeek()` / `runSessionFor()` / `jeDvojitaStreda()` | běžecký plán 13 týdnů: středa ráno + sobotní náhrada (viz 5b) |
| `NUTRITION` | makra přepočtená na 99 kg (viz 5c) |
| `WARMUP_SERIES_BY_WEEK` | rozehřívací série (Zatsiorsky) |
| `Exercise.setPlan` | `{ label, weight, reps, rpe }[]` — rozpis pracovních sérií |

### Jak fungují předepsané záznamy (`planned`)

- `PLANNED_RECORDS` mají id `plan-w{tyden}-{po|ut|pa}-{exId}[-i]` a `planned: true`.
- `loadRecords()` v `useWorkoutData.ts` při **každém** načtení zahodí uložené záznamy
  s `planned === true` a `id.startsWith('plan-')` a nahradí je aktuální verzí z `data.ts`.
  Díky tomu se posun termínů plánu propíše i do prohlížeče, kde už data leží.
- Jakmile uživatel sérii přepíše, `updateRecord` nastaví `planned: false` → záznam je jeho
  a synchronizace se ho už nikdy nedotkne.
- `planned` záznamy jsou **vyloučené** z: grafů v Progresu, „poslední" hodnoty,
  ALL-TIME PR odznaku a týdenního objemu.

**Když měníš plán, měň i `PLANNED_RECORDS` — jinak se deník rozejde s Plánem.**

⚠️ **`'barbell-row'` je v `data.ts` DVAKRÁT.** Jednou v `DEFAULT_RECORDS`
(historie, id přes `nanoid()`) a jednou v `PLANNED_RECORDS` (id `plan-*`).
Při záměně cviku se sahá **jen na ten druhý**. Totéž platí obecně: klíč
v `DEFAULT_RECORDS` drží odcvičenou minulost a nikdy se nepřejmenovává.

**Výměna cviku za jiný = NOVÉ `id`, ne přepsaný název.** Když si 4. 9. 2026
vyměnil obouruční `barbell-row` za `db-row` (jednoručky), dostal cvik nové id.
Kdyby si nechal staré, ukazovalo by se u 40kg jednoručky „POSLEDNĚ 90×6 95×6"
z osy a každý trénink by to mátlo. Se změněným id zůstane 16 historických
záznamů pod `barbell-row`, `getExerciseInfo` je dohledá v `LEGACY_PLAN_WEEKS`
jako „Barbell Row" a Deník je nabídne pod „Mimo aktuální plán". Ověřeno.

---

## 4. Design systém — kit „247"

Vizuál vychází ze značky **Represent / 247** (representclo.com): tonální monochrom,
ostré hrany, obří grotesková čísla, jedna signální barva, hodně vzduchu.
**Skládá se na telefon** — 390 px je referenční šířka, desktop je jen dorovnání.

### Obrázky — pozor

V appce **nejsou žádné fotky**. Původně tam byly volně licencované snímky z Unsplash,
uživatel je odmítl a chtěl fotky přímo z Representu / jejich sítí. To jsou cizí
autorské snímky a web běží veřejně na github.io, takže se nenasadily.
Místo nich je **`Plate.tsx`** — grafická deska kreslená celá v CSS/SVG
(halftone rastr, světelná louže, duch číslice, technické linky, zrno).
Nic se nestahuje, na retině je to ostré a načte se to okamžitě.

Až uživatel dodá **vlastní fotky** (nebo doloží licenci), stačí je hodit do
`client/public/img/` a v `Hero.tsx` vyměnit `<Plate>` za `<img>`. Grade, který
sjednotí libovolné snímky do kitu:
```bash
convert vstup.jpg -colorspace Gray -sigmoidal-contrast 3.5,48% -modulate 96,100,100 \
  -resize 1600x900^ -gravity center -extent 1600x900 -quality 72 out.webp
```

### Tokeny (`client/src/index.css`)

Všechny barvy v komponentách jdou přes `var(--gd-*)`. **Nikdy nepiš hex přímo do komponent** —
rozbil bys světlé téma.

| Token | Tmavé (default) | Světlé |
|---|---|---|
| `--gd-ink` | `#0E0E0E` jet black | `#FFFFFF` flat white |
| `--gd-surface` / `-2` | `#161615` / `#1E1E1C` | `#F4F4F2` / `#EAEAE7` |
| `--gd-line` | `#2C2C28` | `#D8D8D4` |
| `--gd-text` → `-4` | `#E6E3D9` → `#4C4A44` | `#0A0A0A` → `#A3A39E` |
| `--gd-accent` | `#D9F24B` hi-vis volt | `#0A0A0A` (signálem je inverze) |
| `--gd-accent-ink` | `#0E0E0E` | `#FFFFFF` |
| `--gd-fern` | `#8C9B63` | `#4A5732` |
| `--gd-danger` | `#C9663F` | `#9E4526` |

**Jedna signální barva, volt.** Zkoušela se displejová modrá z plakátů
247 RUN na posterový titulek, ale appka pak měla dvě signálky. Sjednoceno
zpátky na volt: `--hero-hi` je `#D9F24B` v OBOU tématech (deska pod herem
je vždycky černá, takže volt drží i ve světlém režimu).

**Průhlednost NIKDY nedělej spojováním hexu.** `` `${color}20` `` vyrobí
`var(--gd-accent)20`, což je neplatné CSS a prohlížeč celou deklaraci zahodí —
tinty a rámečky pak byly půl roku neviditelné. Používej `tint()` z `@/lib/tint`:
```ts
background: tint(catColor, 13)   // color-mix(in srgb, <barva> 13%, transparent)
```

### Kit komponenty (`client/src/components/kit/`)

| Soubor | K čemu |
|---|---|
| `Hero.tsx` | Celoplošná hlavička záložky: lockup 247, titulek, velké číslo pod linkou, meta řádek |
| `Plate.tsx` | Kreslená deska pod hero (halftone, světlo, duch číslice, zrno) |
| `Marquee.tsx` | Nekonečný pás. Používá ho už jen `QuoteBar` — popiskové pásy v záložkách jsou pryč |
| `QuoteBar.tsx` | Citáty pod horní lištou, běží na každé záložce |
| `SectionHead.tsx` | Číslo + popisek + linka. Jednotná hlavička každé sekce |
| `Reveal.tsx` | Odhalení při scrollu přes IntersectionObserver (bez knihovny) |

### Pravidla kitu

1. **Žádné rádiusy.** `borderRadius: 0` všude; `'50%'` jen pro tečky.
2. **Žádné stíny, žádný `backdrop-filter`.** Hranu dělá barva nebo linka 1 px `var(--gd-line)`.
   Blur na lištách žral baterku a dělal artefakty při překreslování.
3. **Písmo: tři registry.** Značka sama vrství víc typografických rejstříků
   (grotesk + patky + gotické číslice „2 4 7" na triku Fallen Angel).
   Jejich vlastní STK Bureau Sans/Serif jsou komerční a nasadit je nejde,
   ale princip ano:
   - **Archivo** (osa `wdth 62..125`) — data, displej, mikropopisky
   - **Source Serif 4** přes `.gd-serif` — próza: popisy fází a týdnů,
     výklad v Průvodci
   - **Pirata One** (lomené) — citáty v pásu a popisky spodní lišty.
     Má jediný řez 400, takže **nikdy nenastavuj `font-weight` nad 400** —
     tučné by se jen syntetizovalo a rozmazalo. Aktivní záložka se proto
     odlišuje barvou, ne váhou. Ověřeno, že má plnou českou diakritiku.
     Gotika snese malý stupeň hůř než groteska: v liště 12,5 px (ne 7,5),
     v citátech 17 px.
   Display = třída `.gd-display` (`fontStretch 118%`, `weight 800`, `line-height 0.92`).
   `line-height` **nesmí pod 0.92** — ořezávalo by háčky u Ě/Ř/Č.
   Mikropopisky = `.gd-tag` (9 px, `700`, `letterSpacing .24em`, uppercase).
4. **Signální barva jen na:** dnešní den, aktuální týden, top/overload sérii,
   osobní rekord, aktivní záložku. Nikde jinde.
5. **Žádné emoji v UI.** Místo ikon typografické kódy (`247`, `WU`, `XLS`) nebo
   kreslené ikony (`NavIcon.tsx`).

   Popisky spodní lišty jsou **stejným písmem jako titulek hera** (Archivo 800),
   ne lomenou Piratou One — ta zůstává jen v pásu s citáty. Stupeň je 8,5 px
   a šířka 112 % (hero má 118 %): v šesti sloupcích po 61 px se při 9 px / 118 %
   ořezalo „Průvodce" i „Nástroje". Prostrkání je kladné (0,03em), zatímco
   hero má -0,045em — záporné drží pohromadě velké stupně, v 8,5 px by z popisku
   udělalo šmouhu.

   Ikony spodní lišty jsou **varianta 42 „číslo · scanline"** (vybraná z 50
   návrhů v `~/Desktop/GymDiary_lista_50/`): číslo záložky 01–06 vysazené
   Archivem 800 a vyplněné vodorovným rastrem 3 × 2,4 px přes masku.
   Barva jde přes `color` (vzorek kreslí `currentColor`), **ne přes `fill`** —
   kdyby se nechalo `fill`, vzorek zůstane černý a ikona zmizí.
   ⚠️ ID vzorku a masky musí být unikátní per instance (`useId()`). V předloze
   tři z šesti souborů sdílejí `sc42pr`; samostatně to nevadí, ale v jednom
   dokumentu se masky přepíšou a zobrazí se špatná číslice.
   Předchozí verze byly plné siluety (helm, korouhev, kodex, brk, křídlo,
   kladiva) — v gitu, kdyby se k nim chtěl vrátit.

   Rytiny z knihovny se do lišty použít **nedají** — ověřeno dvakrát: přímo
   i přes prahování na siluetu. Jsou to kresby čarou, ne masa, takže v téhle
   velikosti z nich zbude šum.
   Šipky `→ ← ↑ ↓ ▼` jsou typografie, ne emoji — ty zůstávají.
6. **Hero je vždycky tmavý**, i ve světlém tématu — deska pod ním je černá.
   Ve světlém kitu je jeho signálkou bílá (`--hero-hi`), ne volt.
7. **České plurály:** `1 cvik / 2–4 cviky / 5+ cviků`.
8. **Desetinná čárka** u vah (`sp.weight.replace('.', ',')`).
9. **Inputy nikdy pod 16 px.** Safari na iOSu při fokusu na menší pole samo
   přiblíží stránku a uživatel ji musí odštípnout zpátky — v posilovně jednou
   rukou mezi sériemi je to nepoužitelné. Platí i pro inline `inputStyle`
   objekty v komponentách, které přebíjejí globální CSS.
   Textová pole na čísla potřebují `inputMode` (`numeric` / `decimal`),
   jinak iOS nabídne písmenkovou klávesnici.
10. **Recharts:** vždy `isAnimationActive={false}`. Animace kreslí čáru přes
   `stroke-dasharray` a když se graf připojí mimo obrazovku, rAF se uškrtí,
   animace se nedokončí a z čáry zůstane 1 px — graf vypadá prázdný.

### 4b. Deset funkcí (30. 8. 2026)

| # | Funkce | Kde |
|---|---|---|
| 1 | Zápis série jedním tapem z Přehledu | `components/SetLogger.tsx` |
| 2 | Timer se spustí sám po zapsání série | `lib/restTimer.ts`, `kit/RestBar.tsx` |
| 3 | Offline režim | `scripts/sw-template.js`, plugin v `vite.config.ts`, `lib/pwa.ts`, `kit/UpdateBar.tsx` |
| 4 | Undo po smazání (6 s) | `lib/undo.ts` + náhrobky v `useWorkoutData.ts` |
| 5 | Deník nabízí cviky ze všech týdnů + historii | `Diary.tsx` `getTrainingDays` / `getLegacyExercises` |
| 6 | Automatická rotující záloha | `lib/backup.ts`, panel v Nástroje → Export |
| 7 | Porovnání s minulou expozicí | `lib/planLink.ts` `exerciseHistory()` |
| 8 | Ukazatel splnění týdne | `lib/planLink.ts` `weekProgress()`, sekce 02 v Přehledu |
| 9 | Rychlý zápis HIIT | `Diary.tsx` `quickAdd()` |
| 10 | Varování při odskoku od plánu | `SetLogger.tsx` `deviationNote()` |

**Most mezi Plánem a Deníkem je `lib/planLink.ts`.** Předepsané záznamy mají id
`plan-w{týden}-{po|ut|pa}-{cvik}[-{index}]`. Hlavní cviky (jen `squat`, `bench`,
`deadlift` – jediné se `setPlan`) mají jeden záznam na sérii s indexem; ostatní
cviky mají jeden souhrnný záznam, kde pole `sets` drží počet **hotových** sérií,
zatímco celkový počet se bere ze šablony v `PLANNED_RECORDS`.

**ID se nikdy neparsuje zpátky, vždy se skládá.** `bicep-curl-2` je samostatný
cvik, ne druhá série cviku `bicep-curl`. Kolize dnes nehrozí, protože žádný cvik
se `setPlan` nekončí číslicí – ale kdyby takový přibyl, tohle praskne.

**Odškrtnutí nikdy nezakládá nový záznam** – volá `updateRecord()` na existující
plan-id, takže se objem nemůže započítat dvakrát.

⚠️ **„Posledně" u cviků bez činky.** Část historie má `weight: '0'`
(vlastní váha, guma, stroj bez stupnice) — psalo se „0×10", což vypadá jako
rozbitá appka. Nově se u nulové váhy vypíše jen `10 op.`, a když historie
chybí úplně, řekne se „zatím nezapsáno".
Pozor: `exerciseHistory()` bere `beforeDate`, takže **dnešní zápis se
v „Posledně" NEUKÁŽE** — je to minulá expozice, ne dnešek. Není to chyba.

⚠️ **`addRecord()` musí u odškrtnutí dostat `forcedId` = plan-id.** Bez něj
založí záznam s `nanoid()`, SetLogger ho po překreslení podle `row.id`
nenajde, fajfka se neuchytí a **každé další klepnutí přidá duplicitní
záznam**. Týkalo se to HIIT dnů, které jako jediné nemají předepsaný záznam
v `PLANNED_RECORDS`. Opraveno 10. 9. 2026.

⚠️ **Hlavní tlačítko série zapisuje `shownW`/`shownR`, NE `row.weight`.**
`row.weight` je hodnota ze šablony plánu. U doplňkových cviků sdílí všechny
série jeden souhrnný záznam, takže když si zapsal 105 kg u série 1 a pak
klepnul na sérii 2, přepsalo se to zpátky na plánovaných 100 a jeho číslo
zmizelo. Reprodukováno a opraveno 1. 9. 2026. Zároveň tím vzniká to, co chtěl:
váha zadaná u první série platí i pro druhou a třetí.
U hlavních cviků (`setPlan`) má každá série vlastní záznam i vlastní
plánovanou váhu (vlna 145 → 162,5 → 152,5), takže se mezi sebou **nepropisují
a nesmí** — jinak by se vlna rozbila.

**Náhrobky (`gymdiary_deleted_v1`).** Bez nich se smazaný `plan-*` nebo
`recovered-*` záznam po reloadu vždy vrátil, protože `loadRecords()` je pokaždé
znovu mergne z `data.ts` / `recoveryData.ts`. Aplikují se až úplně na konci
`loadRecords()`, po obou mergích.

**Service worker se skládá až po buildu** – šablona ve `scripts/sw-template.js`
nezná hashovaná jména assetů, plugin je dosadí v `closeBundle`. Šablona záměrně
neleží v `client/public/`, aby se při selhání pluginu nenasadila nenahrazená.
Navigace jede cache-first (assety mají hash, SW se aktualizuje atomicky), písma
stale-while-revalidate. V `activate` se mažou **jen** klíče `gd-app-*`.

⚠️ **Registrace SW není ověřená na reálném zařízení** – vestavěný prohlížeč
v Claude Code odmítá zaregistrovat i jednořádkový service worker, takže se to
nedalo otestovat. Ověř na telefonu: DevTools → Application → Service Workers,
pak zapni letadlo a appku otevři znovu.

### 4c. Citáty (`lib/quotes.ts`)

Běžící pás ukazuje výroky Jiřího Procházky (11), Davida Gogginse (8)
a Ondřeje Vetchého (3). Rotují po dnech (`quotesForToday`), šest naráz.

⚠️ **Výběr jede kolo po autorech, ne oknem ze společného seznamu.** Původní
verze skládala jeden střídavý seznam a brala z něj šest po sobě jdoucích.
Protože Vetchý má jen tři výroky, seděl v tom seznamu na pozicích 1, 4 a 7
a okno ho **na 10 z 22 dní minulo úplně** — vypadalo to, že v appce chybí.
Teď dostane v každém kole slovo každý autor, dokud má co nabídnout.
Ověřeno na 400 dnech: 0 dní bez kteréhokoli ze tří.

Vetchý jich má nejmíň schválně — k tématu odhodlání a disciplíny toho má
doloženého podstatně míň než zbylí dva. Radši tři jisté než osm vymyšlených.

⚠️ **Sem patří jen doložené výroky.** Jsou to skuteční žijící lidé a web je
veřejný — vymyslet nebo parafrázovat větu a podepsat ji jejich jménem se nesmí.
Všech 13 současných je dohledaných v konkrétním rozhovoru nebo knize
(Seznam Zprávy, iSport, Deník.cz 2015, *Can't Hurt Me*, The Rich Roll Podcast),
ne v citátové sbírce. U každého drž pole `source`.

Když seznam vyprázdníš, pás spadne zpátky na popisky plánu — nikdy tam
nezůstane díra.

### 4d. Grafické prvky a dalších 10 funkcí (30. 8. 2026)

**Rytiny** — `client/public/ilu/`, 8 souborů, autoři a díla v `ZDROJE.md`.
Nasazené jsou v: Přehled 02 (`warrior`), **Přehled 03 — zápis sérií (`athlete`)**,
Přehled 04 (`victory`), Přehled 06 (`knight`), Deník (`helm`), Progres (`victory`).
Vkládají se jako `<Watermark>` do bloku s třídou `gd-wmhost`; ta dá bloku
`position: relative` a obsahu `z-index: 1`, takže rytina leží vždycky POD textem
a `pointer-events: none` jí brání chytat klepnutí.
U vysokých bloků (zápis sérií má přes 1200 px) drž `size` kolem `auto 52%`
a `position` u horního okraje — přes celou výšku by se roztáhla do mýdla.
Všechny jsou **CC0 z Metropolitního muzea** (Dürer, Schongauer, Hollar…),
takže bez podmínek a bez povinné atribuce. Sedí jako duch v desce hero
(`Plate.tsx`, opacity 0,13–0,16, maska do ztracena) a jako vlys za spodní lištou.
Nejsou v precache service workeru — jsou dekorativní, offline shell má zůstat malý.

⛔ **Co použít nejde:** vlastní grafika Representu (Fallen Angel, Noble Knight,
lockup TEAM 247) je jejich autorské dílo — i repozitář značky ji má označenou
jako referenční. Kolaborace s kapelami a značkami jsou navíc cizí ochranné známky.
Fonty **STK Bureau Sans/Serif** jsou komerční (Smuss Type Kiosk) — self-hostovat
je na veřejném webu bez licence nejde. Fotky soch z Wikimedia Commons jsou
většinou CC BY-SA a v dodaném CSV u nich chybí autor.

| # | Funkce | Kde |
|---|---|---|
| 1 | Odškrtnutí i za jiný den a týden | `Overview.tsx` — klikatelný rozvrh, `dateForDay()` |
| 2 | Skutečné RPE u série | `TrainingRecord.rpe`, čipy 6–10 v `SetLogger.tsx` |
| 3 | Maxima z reálných dat + potvrzení | `lib/maxes.ts`, panel v Progresu |
| 4 | Graf: bod na trénink + trend | `Progress.tsx` — agregace po dnech, lineární regrese |
| 5 | Steppery místo klávesnice | `SetLogger.tsx`, krok 2,5 kg (bench 1,25) |
| 6 | Vibrace, pípnutí, Wake Lock | `lib/restTimer.ts` |
| 7 | Kalkulačka kotoučů | `lib/plates.ts` + sekce v Nástrojích |
| 8 | Poslední tři expozice | `planLink.exerciseHistory()` |
| 9 | Export bez předepsaných sérií | `Tools.tsx` `realOf()` ve všech třech listech |
| 10 | Souhrn dne | `planLink.daySummary()`, panel v sekci 03 |

**Pozor u bodu 3:** `CURRENT_MAXES` v `data.ts` zůstává jako výchozí hodnota
z dokumentu. Override se drží v `gymdiary_maxes_v1` a `getCurrentMaxes()` vrací
vyšší z obou — komponenty už nikdy nemají číst `CURRENT_MAXES` přímo.

### 4f. Chování podle Apple HIG (31. 8. 2026)

| Co | Kde |
|---|---|
| Paměť pozice scrollu per záložka + dvojí tap = nahoru | `pages/Home.tsx` `prepni()` / `prejdiNa()` |
| Hledání cviku napříč dny i historií, bez ohledu na diakritiku | `Diary.tsx` `bezDiakritiky()` |
| Hmatová odezva na zapsanou sérii | `lib/haptics.ts` |
| Inputy 16 px + `inputMode` | `index.css`, pravidlo 9 |
| Dotykové cíle 44 px | `.gd-topbar__btn` |

**Haptika je jen bonus, nikdy na ní nesmí viset logika** — iOS Safari
`navigator.vibrate` nepodporuje vůbec (Apple ho záměrně neimplementoval),
takže na jeho telefonu se nic nestane. Na Androidu a v Chrome ano.

**Hledání skládá diakritiku přes NFD.** Bez toho „drep" nenajde „dřep"
a na telefonu se háčky píšou nerady. Ověřeno obojím směrem.

**Kontrast:** `--gd-text-4` byl `#4C4A44` = 2,2:1 na jetu, což je pod hranicí
čitelnosti pro informační popisky. Nově `#6B6862` (3,4:1) a ve světlém
`#8A8A85` (3,5:1). `.gd-tag` zvednut z 9 na 10 px. Není to plná AA (4,5:1) —
to by tonální hierarchii kitu rozbilo; je to měřený kompromis.

⛔ **Co se vědomě NEudělalo:** sloučení šesti záložek na pět a rozpuštění
„Nástrojů" do Nastavení. Apple drží maximum pět a Nástroje jsou šuplík
osmi nesouvisejících sekcí — ale struktura záložek je v sekci 7 na seznamu
věcí, které se bez jeho výslovného souhlasu nemění. Stejně tak přechod
z vložených formulářů na sheety: velký zásah do `Diary.tsx` i `Tools.tsx`
s reálným rizikem, že se něco rozbije. Obojí čeká na jeho rozhodnutí.

### 4l. Audit + 7 vylepšení (12. 9. 2026)

Ruční proklik všech záložek a sekcí ve vestavěném Chromiu. Fungovalo: všech
6 záložek + 8 sekcí Nástrojů, RPE kalkulačka, kotouče, tělesná váha, přidání /
úprava / smazání / vrácení záznamu v Deníku, graf v Progresu.

⚠️ **Test v emulovaném mobilu 375×812 klepe mimo.** Panel se zmenšuje a klik
přistane o ~35 px níž — na spodní liště tedy mimo stránku. Testuj na
**390×640** (vejde se bez škálování) a klikej přes `ref` z `find`.

| # | Vylepšení | Kde |
|---|---|---|
| 1 | Běh/HIIT se zapisuje jako běh/HIIT (km, čas, tep / délka, tep, kcal) — rovnou do logu běhů/HIIT **i** jako tréninkový záznam | `components/LessonLogger.tsx` |
| 2 | Po běhu/HIIT se nespouští odpočinkový timer | LessonLogger + guard v `SetLogger` |
| 3 | Hero ukazuje volbu běh/HIIT a prohozený trénink | `Overview.tsx` `dnesRezim` |
| 4 | „Obnovit plán týdne" — zruší prohození i volby, zápisy nechá | `dayMode.obnovTyden()` |
| 5 | Souhrn týdne podle kalendářního dne, s nápovědou „nedělní" | sekce 02 v `Overview.tsx` |
| 6 | Výživa podle posledního vážení (ne natvrdo 99 kg) | `Tools.tsx` `makraPodleVahy()` |
| 7 | Česká čárka: trend váhy, editace záznamu, vzdálenost běhu; nápověda z posledního vážení | `Tools.tsx`, `Diary.tsx` |

**Jedna evidence běhů a HIIT: `lib/activityLog.ts`.** Deník, Přehled i XLSX
export čtou a píšou přes ni. Dřív měl každý svou kopii a:
- běh odškrtnutý v Přehledu se **nedostal do Deníku → Běhy ani do exportu**,
- export četl syrové úložiště, takže bez uloženého logu vyšel list Běhy prázdný.

⚠️ **Zápis z Přehledu = dva záznamy se stejným id** (`plan-w2-so-run-sat`):
v logu běhů (to vidí Deník a export) a v tréninkových záznamech (podle toho
`weekProgress` označí den). „Zrušit zápis" maže oboje, „Vrátit zpět" vrací
oboje. Opakovaný zápis jde přes `restoreRecord` / `upsertRun`, které **mažou
náhrobek** — jinak by zápis po reloadu zmizel. Ověřeno reloadem.

⚠️ **Opravená lež v `undoSet`:** u cviku bez předepsaného záznamu (HIIT, běh)
`resetToPlanned` tiše skončil, ale toast hlásil „Série vrácena mezi
předepsané". Teď se takový záznam smaže a toast říká „Zápis zrušen".

⚠️ **`daySummary` se volá s `planDayKey`,** ne s kalendářním dnem — po
prohození by jinak ukázal tonáž cizího tréninku.

### 4k. Běhy a HIIT ze seedu (10. 9. 2026)

⚠️ **`loadRunRecords()` / `loadHIITRecords()` MUSÍ slučovat, ne jen fallbackovat.**
Původně vracely seed jen když byl log prázdný — jakmile se jednou naplnil,
nové záznamy dopsané do `recoveryData.ts` se k uživateli **už nikdy nedostaly**.
Teď `slucSeSeedem()` doplní podle `id` všechno, co v logu chybí.
Kvůli tomu mají běhy i HIIT náhrobky (`gymdiary_run_deleted_v1`,
`gymdiary_hiit_deleted_v1`) — bez nich by smazaný seedový záznam po reloadu
zase vstal z mrtvých.

Doplněno 10. 9. 2026 ze screenshotů z Oury: 8 běhů (18. 8. – 8. 9.) a 1 HIIT
(2. 9.). Dva běhy padly na týž den (2. 9. a 8. 9.), proto mají v id pořadí.

**Délka je v logu jako `„1:04:44"` nebo `„25:57"`, ne v minutách.**
V XLSX exportu to dřív procházelo přes `parseFloat`, takže z hodinového běhu
byla **1 minuta**. Nově to řeší `minuty()` v `Tools.tsx`.

### 4j. HIIT × běh a přesun dne (10. 9. 2026)

`lib/dayMode.ts` drží **uživatelské odchylky nad plánem**, ne změny plánu.
`data.ts` i `PLANNED_RECORDS` zůstávají nedotčené.

⚠️ **Dny s lekcí MUSÍ počítat `weekProgress()`.** Původně je přeskakoval
(`if (type === 'rest' || 'hiit' || 'run') continue`), takže odškrtnutý HIIT
ani běh se nikdy neprojevil — den zůstal v rozvrhu neoznačený, i když byl
hotový. Počítá se jako **jedna položka** a hledá se pod OBĚMA id
(`hiit-wed` × `run-wed`), protože planLink nemá k uživatelské volbě přístup:
hotovo je hotovo, ať to zapsal jako cokoli.

⚠️ **Dlaždice v rozvrhu ukazuje VOLBU, ne typ z plánu.** `TYPE_LABEL[day.type]`
by u přepnutého dne svítilo dál „HIIT", i když si vybral běh.

**Volba HIIT × běh** (`gymdiary_daymode_v1`). Dny s lekcí mají v sekci 03
přepínač. **Od 16. 9. 2026 je výchozí stav vždycky HIIT** — běh už lekci
nenahrazuje. Zapisuje se pod JINÉ id podle režimu — `hiit-sat` × `run-sat` —
aby se běhy a HIIT v datech nemíchaly.

⚠️ **Středa s ranním během (`jeDvojitaStreda`) přepínač NEMÁ.** Dělá obojí:
ráno běh, večer HIIT. Přehled ukáže `RunBlock` a DVA `LessonLogger`y
(`run-wed` + `hiit-wed`), dlaždice v rozvrhu říká `B+HIIT` a `weekProgress`
počítá středu jako **dvě** položky — den je hotový až po obou zápisech.
V T12/T13 je `streda: null`, takže se středa vrací na obyčejný den s lekcí.

**Přesun dne** (`gymdiary_daymove_v1`). Přidržení prstu 450 ms na dlaždici
v rozvrhu → tažení doleva/doprava → puštění. Je to vždycky **VÝMĚNA** dvou
dnů, ne přesun: jinak by na jednom dni skončily dva tréninky a na druhém
žádný. Uloží se oba směry.

⚠️ **`activeKey` je KALENDÁŘNÍ den, `activeDay.key` je den v PLÁNU.** Po
přesunu se rozejdou a je nutné je rozlišovat:
- `dayKey` do SetLoggeru = `planDayKey` (drží se ho id předepsaných záznamů,
  nesmí se měnit, jinak se rozbije vazba na plán)
- `date` do SetLoggeru = `dateForDay(week, activeKey)` — **kalendářní** datum,
  přesně proto, aby v deníku bylo vidět, kdy trénink doopravdy proběhl
- `weekProgress()` se hledá podle `day.key`, ne podle kalendářního dne

### 4i. Hotový den v týdenním rozvrhu (1. 9. 2026)

Pruh dnů v Přehledu (sekce 01) ukazuje stav podle `weekProgress()`:
- **hotovo** (všechny předepsané série odškrtnuté) → šrafa `.gd-daycell--done`
  (`repeating-linear-gradient` -45°, volt 42 %), voltový rámeček, popisek dne
  voltově a **✓ v rohu**. Den zůstane plně čitelný — plná výplň je vyhrazená
  VYBRANÉMU dni, aby se ty dva stavy nepletly.
- **rozděláno** → tenký voltový proužek u spodní hrany, šířka = procenta.

### 4g. Rozcvička (31. 8. 2026)

**Rozehřívací série** kreslí jediná komponenta `components/WarmupTable.tsx`,
kterou používá Přehled i Plán. Dřív to byly dvě různé tabulky a ta v Přehledu
se řídila **dnešním** dnem, zatímco zápis sérií vedle ní běžel podle
**vybraného** — po proklikání jiného dne nebo týdne ukazovala váhy k jinému
tréninku. Sekce „05 Rozehřátí" v Přehledu zanikla, tabulka je teď nahoře
v bloku zápisu (sekce 03) a čísla sekcí jdou souvisle 01–05.

V Plánu byl blok složený (`useState(false)`) s popiskem „Klikněte pro
zobrazení". Rozcvička se čte **před** sérií, ne po dvou tapech — je rozbalená
vždycky.

⚠️ **Rozehřívací série nejdou odškrtnout a je to záměr**, ne opomenutí:
do deníku se zapisují jen pracovní série, jinak by se nafoukl objem.
Tabulka to říká přímo popiskem „Nezapisuje se".

⛔ **Měření pauzy mezi sériemi bylo zrušeno (1. 9. 2026).** Bylo v
`lib/setClock.ts` + `TrainingRecord.gapSec`. Nechtěl to: často zapisuje víc
sérií najednou, takže naměřený odstup neodpovídal skutečné pauze a do dat to
sypalo nesmysly. Nevracet bez jeho výslovného zadání.

**Přehled uměl listovat týdny jen dozadu** — bylo tam „← Předchozí týden"
a nic dál. Z aktuálního týdne tak nešlo nahlédnout na žádný další.
Doplněno „Další týden →".

### 4h. Export do XLSX (`Tools.tsx` `exportXLSX`)

**Šest listů:** Záznamy, Souhrn cviků, Souhrn týdnů, Metadata, Běhy, HIIT.
Vydává jen **skutečně odcvičené** série (`realOf()` filtruje `planned`) —
z 661 záznamů v úložišti jich do souboru jde 366.

Opravené vady (31. 8. 2026), ověřené rozebráním vyexportovaného souboru:

- **Běhy a HIIT v exportu vůbec nebyly.** Čtou se z `__run_log__` /
  `__hiit_log__`, a `exportXLSX` procházel jen `workoutData.records`.
  HIIT je přitom v plánu napevno dvakrát týdně — export tvrdil „všechna data"
  a tiše je vynechával.
- **`getExerciseInfo` hledal jen v `PHASE3_WEEKS`.** Půlka jeho historie jsou
  cviky ze starého plánu (`rdl`, `bench-top`, `deadlift-set3`…), které tam
  nejsou → do Excelu se místo názvu psalo holé id. **180 z 366 řádků.**
  Teď se hledá i v `LEGACY_PLAN_WEEKS`; zbývá 15 řádků (`front-squat`,
  `larsen`, `run-thu`), které nejsou ani v jednom plánu.
- **Datum bylo text**, takže Excel řadil abecedně („1. 2." před „10. 3.")
  a filtr podle období nefungoval. Teď skutečná datová buňka
  (`aoa_to_sheet(..., { cellDates: true })` + `cell.z = 'd. m. yyyy'`).
  ⚠️ Bez `cellDates` by se z `Date` stalo serialové číslo (46054) a uživatel
  by v Excelu viděl pětimístné číslo.
- **Tlačítko slibovalo 661 záznamů**, ale exportovalo 366. Popisek teď říká
  „odcvičených sérií" a počítá `!r.planned`.

Datum se všude parsuje jako `new Date(iso + 'T12:00:00')` — poledne, aby posun
časové zóny nepřehodil den.

**Zatím prázdné sloupce:** `Týden č.`, `Fáze`, `Plánovaná váha`,
`% splnění cíle váhy` jsou u všech 366 řádků prázdné, protože jeho historie je
únor–červenec 2026, tedy **před** začátkem plánu (31. 8.). Naplní se samy, jak
bude odškrtávat podle plánu. `Fitko` a `Extra aktivita` nevyplňuje nic v celé
appce — ta dvě pole existují jen v typu.

### 4e. Záchranná obrazovka (`components/ErrorBoundary.tsx`)

Když appka spadne, tohle je jediné, co uživatel uvidí. Schválně **nemá žádné
importy z `lib/` ani `ui/`** — čte localStorage přímo a styluje se inline, aby
fungovala i tehdy, když je rozbité všechno ostatní.

Původní verze nabízela jediné tlačítko „Reload Page". U pádu způsobeného
poškozeným úložištěm je to nekonečná smyčka: reload spustí přesně tentýž pád
a data z appky nejde dostat ven. Proto je **první akce stažení dat do souboru**
(včetně poškozených hodnot jako syrový text), teprve pak obnova ze zálohy
a restart. Obrazovka rovnou vypíše, kolik reálných záznamů v úložišti leží —
uživatel už jednou o data přišel a potřebuje to vidět černé na bílém.

Ověřeno vyvoláním skutečného pádu: napočítala 366 záznamů a vyrobila soubor.

---

## 5. Tréninkový plán — Podzim 2026 v5.2

20 týdnů, **31. 8. 2026 – 17. 1. 2027**, týdny pondělí–neděle. T13–T20 přidány 26. 11. a upraveny 3. 12. 2026; jejich předepsané série generuje funkce pod `PLANNED_RECORDS`.

| Blok | Týdny | Zaměření |
|---|---|---|
| A — Akumulace | T1–T3 (+T4 deload) | objem 8/6 op., jedna overload expozice |
| B — Síla | T5–T7 (+T8 deload) | 6/5 op., těžší top série |
| C — Intenzifikace | T9–T11 | dvojky/single na top, objemové back-offy |
| Taper | T12 | ostrost, minimum objemu |
| Most | T13 | test posunut, bench 120×1 bez tlačení, trojky |
| Deload | T14 | Čt 3. 12. jen tah 215×1, bench/dřep lehce |
| Prosinec — těžké trojky | T15–T18 | bench 115→122,5×3, tah 215→225×3 + 230×1, dřep 172,5→2× 185×3; stejné doplňky jako T9–T12, žádné bloky/výdrže/walkouty |
| Půlmaraton | T19 | Ne 10. 1. závod, silově jen openery |
| Test maxim | T20 | 11. 1. bench 125×3 · 14. 1. tah 230 · 17. 1. dřep 190 |

**Týdenní split (od 1. 9. 2026, na jeho žádost):**
Po = DŘEP · **Út = VOLNO** · St = BĚH ráno + HIIT večer · Čt = MRTVÝ TAH ·
Pá = volno · So = HIIT (když nevyjde → volný běh) · Ne = BENCH

Středa a sobota HIIT jsou **neměnné** — je to skupinová lekce.
**Úterý musí zůstat volné** — výslovné zadání.

⚠️ **Proč zrovna tohle rozdělení hlavních cviků.** Zadal jen „úterý volno,
čtvrtek trénink a pak až v neděli"; co kam, bylo na mně:
- **Po dřep** — 2 dny po sobotní HIIT, tedy nejčerstvější nohy v týdnu.
- **Čt tah** — 3 dny po dřepu, zadní řetězec stihne zregenerovat.
- **Ne bench** — horní půlka, takže sobotní HIIT den předtím nevadí,
  a v pondělí jdou na dřep čerstvé nohy.

Naopak **tah v neděli by byl chyba**: následoval by hned pondělní dřep,
tedy dva těžké dolní dny za sebou. Právě tomu se celý plán vyhýbá.

✅ **Vyzkoušeno a zamítnuto (1. 9. 2026).** Vyžádal si prohození na Čt bench /
Ne tah, bylo nasazeno (commit 9194367) a po vysvětlení důsledku sám vrátil
zpátky (revert 8d2bad5): *„ok tak to neměn a vrať to jak to bylo, dal jsi mi
dobré argumenty."* **Neotevírej to znovu** a nenavrhuj to jako vylepšení —
je to prověřená a uzavřená volba.

**Vlnový systém** (jeho vlastní, aplikovaný na všechny tři hlavní cviky):
objemová série → OVERLOAD (těžší, méně opakování) → back-off série.
Např. bench T1: `100×8 → 112,5×3 → 105×6 → 105×6`.

**Cíle:** bench 130 · dřep 190 · mrtvý tah 230 kg.
Reálná výchozí maxima: bench 127, dřep 185, tah 220×3 (odhad 1RM 230).

**Pevná pravidla jeho zadání:**
- pull-up v každém push i pull tréninku (jednou bicepsový úchop, jednou zádový)
- břicho v každém tréninku
- ~7 hlavních sérií na nohy s 6/8 opakováními
- **žádné dipy** (dělají mu rameno)
- nohy držet silově — ničí mu je běhy a HIIT
- cviky rotují po blocích (výpady, leg press, bulharský dřep, veslování atd.)
- střídat silové a objemové týdny u doplňků

### 5b. Běžecký program (`RUNNING_PROGRAM`) — Mílařský podzim

**Přepsáno 16. 9. 2026.** Zdroj: FB skupina **Dlouhá míle** (veřejná, id
`345528687347951`, trenér Jan Pernica). Plánek chodí v neděli jako OBRÁZEK
tabulky se sloupci mílař / vytrvalec / maratonec; týdny skupiny sedí 1:1 na
týdny plánu (T1 = týden 34). Zvolený sloupec **mílař** — nejmenší objem,
krátká intenzita. T1–T3 převzaté z tabulek 34–36, T4+ z trenérova repertoáru
týdnů 32–36 (tabulky ještě nevyšly). Dokument: `public/docs/bezecky-plan-milarsky-podzim-2026.pdf`
(generátor mimo repo — HTML šablona + JSON z `RUNNING_PROGRAM`).

**Jeho zadání:** běhá **jednou týdně, ve středu ráno**, večer jde na HIIT.
Sobota je pevně HIIT; když lekce nevyjde, přepne si ji na běh. Druhý běh
navíc nechce. Každý týden má proto dvě pole:
- `streda` — ranní běh před HIIT, nic nenahrazuje,
- `sobota` — náhrada za HIIT, jen když lekce nevyjde.

⚠️ **Středa je den PŘED mrtvým tahem a večer je HIIT.** Ranní běh je vždycky
zmenšená skupinová kvalita (~60–70 % objemu), strop RPE 8.
⚠️ **Sobotní náhrada je vždycky volný běh v Z2** (nanejvýš rovinky / kopce) —
leží mezi tahem a pondělním dřepem.
⚠️ **„Osmička s finišem"** (jeho přání: ~8 km souvisle + rychlý konec) je
ve středu T4 v1 · T6 v2 · T8 v3 · T10 v4. Ostrý finiš až od v3 na deloadu.
⚠️ **Tempa jsou z jeho běhů, ne z Garminu** (ten sliboval 5 km za 20:30):
6,58 km za 5:14/km, úseky 400 m za 3:26–3:44/km. Kotva 5 km ≈ 24–25 min,
Z2 = 6:15–6:45/km při tepu 135–150. Lehké běhy běhá při tepu 155–170 = Z3.
⚠️ **T12 taper a T13 test:** `streda` i `sobota` jsou `null`, neběhá se.

⛔ **Předchozí program** (dlouhý běh 8 → 18 km k půlmaratonu, střídavě místo
St/So HIIT, nepovinný druhý běh v pátek) je nahrazený. Je v gitu
(commit 526b81c a starší), kdyby se k půlmaratonu chtěl vrátit.

### 5c. Výživa (`NUTRITION`)

Přepočteno na **99 kg**. Sekce Nástroje → Výživa čte přímo z `NUTRITION`,
dřív měla natvrdo čísla ze starého plánu (2 800 kcal, 2,2–2,5 g/kg ≈ 80 kg).

Ověřené zdroje (staženo 1. 9. 2026, tituly zkontrolované):
Jäger et al. 2017 ISSN Protein and Exercise (PMC5477153) ·
Aragon et al. 2017 ISSN Diets and Body Composition (PMC5470183) ·
Naderi et al. Timing/Dose of Supplements (PMC5545206).

⚠️ **Čísla jsou vázaná na hmotnost.** Posun o víc než ~3 kg = přepočítat.

Zdrojový dokument: `client/public/docs/treninkovy-plan-podzim-2026-v5.2.docx`
(generuje ho `/home/claude/plan/build.js` z `plan.json` — mimo repo).

Literatura, o kterou se plán opírá: Israetel (MRV, deload), Tuchscherer (RPE autoregulace),
Smith (vlnové zatížení), Zatsiorsky (rozehřívací série), Horschig (mobilita),
Viada + Schumann (concurrent training, interference běhu a síly).

---

## 6. Co po mně chtěl a v jakém je to stavu

| # | Zadání | Stav |
|---|---|---|
| 1 | Nový 3měsíční plán z jeho dat, PDF učebnic a health analýzy | ✅ hotovo, v5.2 |
| 2 | Doložit plán literaturou (přesné pasáže a strany) | ✅ hotovo |
| 3 | Opravit mrtvý tah na reálné max 220×3 | ✅ hotovo |
| 4 | Vyhodit dipy, přidat variabilitu nohou, rotovat cviky | ✅ hotovo |
| 5 | Nasadit plán na web, zrušit závislost na Manusu | ✅ hotovo (GitHub Actions → Pages) |
| 6 | Zkontrolovat, že web sedí s plánem — proklikat ho | ✅ hotovo |
| 7 | Zkontrolovat jednotlivé váhy, předepsat vše do deníku | ✅ 295 záznamů, 2 váhy sníženy (T2 152,5 / T3 155) |
| 8 | Přehlednější Plán — každá série s vahou a opakováními | ✅ tabulka `setPlan` |
| 9 | Nová záložka s detailním rozpisem týdne | ✅ záložka Průvodce |
| 10 | Posunout start plánu na **31. 8. 2026** | ✅ posun o 13 dní, týdny nově Po–Ne |
| 11 | Zkontrolovat celý web + 5 návrhů na vizuální osvěžení | ✅ artefakt s návrhy + 4 opravené chyby |
| 12 | Předělat vizuál do stylu **Represent / 247** | ✅ hero + desky + mikrotypografie, mobile first |
| 13 | Fotky přímo z Representu | ⛔ neuděláno — cizí autorské snímky na veřejném webu. Čeká se na jeho vlastní fotky. |
| 14 | Ilustrovaná spodní lišta | ✅ `NavIcon.tsx` — plné siluety (helm, korouhev, kodex, brk, křídlo, kladiva) |
| 15 | Hloubkový audit funkčnosti | ✅ 95 nálezů, 15 opraveno (viz níže), zbytek v seznamu nápadů |
| 16 | 10 funkcí na zlepšení fungování | ✅ všech 10 nasazeno (viz sekce 4b) |
| 17 | Citáty do běžícího pásu v Plánu | ✅ `lib/quotes.ts` — 13 ověřených výroků, rotace po dnech |
| 18 | Grafické prvky ze značky | ✅ 8 rytin (CC0, Met) v hero deskách a za lištou |
| 19 | Dalších 10 funkcí | ✅ všech 10 nasazeno (viz sekce 4d) |
| 20 | Běžecký plán podle skupiny Dlouhá míle (mílař), St ráno + So náhrada, osmička s finišem | ✅ 16. 9. 2026, viz 5b |

### Chyby nalezené při kontrole a opravené

- **Světlý režim byl rozbitý** — nadpisy bílé na krémové. Příčina: natvrdo zapsané hexy
  v komponentách. Vyřešeno tokeny `--gd-*`.
- **Docs mířily na mrtvou Manus CDN** (HTTP 403) a nabízely starý plán v4.
  Teď `./docs/treninkovy-plan-podzim-2026-v5.2.docx` přímo z appky.
- **RPE kalkulačka počítala blbě** — `1RM × RPE/10`, což odporovalo její vlastní
  tabulce pod ní. Pro 130 kg / 5 op. / RPE 8 hlásila 89 kg místo ~102,5 kg.
  Opraveno na `1RM × rpeToPercent(rpe) / (1 + reps/30)`, vstupy jsou clampované.
- **Tlačítko „zpět na aktuální týden"** bylo až za T13 v rolovacím stripu — nikdy na
  něj nenarazil. Strip nahrazen pravítkem 01–13 (2 řádky po 7), tlačítko je v hlavičce.
- **Detekce aktuálního týdne** ignorovala časové pásmo (`new Date('2026-08-25')` je
  UTC půlnoc). Řešeno `+ 'T00:00:00'` / `'T23:59:59'`.
- **ALL-TIME PR odznak** se ukazoval i na předepsaných sériích.
- **Rozpis sérií** se vykresloval uvnitř flex hlavičky a mačkal název cviku.
- **Tinty a rámečky byly neviditelné** — 22 míst skládalo `` `${color}20` `` nad
  `var(--gd-*)`, což je neplatné CSS. Nahrazeno `tint()` (`color-mix`).
- **`getCategoryColor()` vracela Tailwind třídy** (`'text-yellow-400'`), které se
  cpaly do `style={{ background }}` → proužky kategorií se nekreslily. Vrací tokeny.
- **Graf v Progresu byl prázdný** — Recharts nedokončil `stroke-dasharray` animaci
  a z čáry zůstal 1 px z 450. Vypnuto `isAnimationActive`.
- **Popisek „Cíl 130"** v grafu přetékal 11 px za pravý okraj (`position: 'right'`).
- **Globální zrno** přes `mix-blend-mode: overlay` viditelně sráželo kontrast všech
  dat. Zrno je teď jen v desce hero.

### Audit 30. 8. 2026 — opravené vady

- **KRITICKÉ: `RecordForm` přepisoval cizí záznam.** State se plnil jen v `useState`
  initializeru, ale komponenta se při přepnutí na jiný záznam nepřemountovala
  (podmínka `showAddForm || editingRecord` zůstala pravdivá). Kliknutí na Upravit
  u záznamu A a pak u B uložilo do B hodnoty A. Řešeno `key={editingRecord.id}`
  na `<RecordForm>` i `<RunForm>`. **Ověřeno živě před i po opravě.**
- **Týdenní objem počítal předepsané série.** `getWeeklyVolume` jako jediná
  z helperů nefiltrovala `planned`. Týden 31. 8.–6. 9. hlásil 14 830 kg
  z 25 předepsaných záznamů, než se vůbec šlo trénovat. Teď 0.
- **Dlaždice „Aktuální maxima" braly odhad 1RM z plánu.** `Progress.tsx` u grafu
  filtroval, u dlaždic ne — dřep hlásil 1RM 195 z tréninku plánovaného na listopad.
- **Desetinná čárka se tiše ořezávala.** „152,5" se uložilo doslova a `parseFloat`
  z toho udělal 152 ve všech výpočtech. Nově `normalizeDecimal()` při ukládání
  (kanonicky s tečkou) a `formatWeight()` při zobrazení (česky s čárkou).
  Váha má `inputMode="decimal"`.
- **Mazání bez potvrzení.** Reálný záznam šel smazat dvěma klepnutími bez undo.
  Nově dvoukrokové („Smazat" → „Opravdu smazat?").
- **PWA se instalovala rozbitá.** `start_url: "/"` vedlo na kořen github.io = 404,
  ikony `/icon-192.png` neexistovaly. Cesty jsou relativní, ikony vygenerované
  (černá + volt „247" v registračních značkách).
- **Problikávání tématu.** `class="dark"` viselo natvrdo v HTML → při uloženém
  světlém tématu každý start blikl černou. Nově inline skript v `<head>`.
  `theme-color` se mění s tématem (ThemeContext).
- **Chyběl `viewport-fit=cover`** → všechny `env(safe-area-inset-*)` byly nulové.
  Horní lišta navíc neměla `safe-area-inset-top` a ve standalone ležela pod notchem.
  Zároveň odstraněno `user-scalable=no` (blokovalo přiblížení).
- **Timer odpočítával tiky `setInterval`.** Na zamčeném telefonu se zastavil.
  Nově se drží absolutní deadline (`Date.now()`) + dopočet na `visibilitychange`.
- **RPE kalkulačka:** při 1 opakování ignorovala identitu (130 kg → 126),
  popisek pod výsledkem vypisoval nezclampovaný vstup („99 opakování" u čísla
  spočítaného z 20) a směr Váha→1RM neměl strop vůbec (100 kg × 99 = 430 kg).
  Meze jsou teď v `clampReps/clampRpe/clampRM` a popisky je používají.
- **297 emoji v `data.ts`** (📋 v poznámkách předepsaných sérií) a 17 v Nástrojích
  — proti pravidlu kitu č. 5. Nahrazeno typografickými kódy (`PLÁN ·`, `AM`, `BÍL`…).
- **Mrtvý kód:** `Map.tsx` a `ManusDialog.tsx` nikdo neimportoval, smazáno.
  `Overview.tsx` odkazoval na třídy `.gd-cols--sidebar` / `--gap`, které
  v mobile-first CSS už neexistují.

---

## 7. Co nesmíš měnit bez jeho výslovného souhlasu

- cílová maxima (130 / 190 / 230)
- datum startu plánu
- strukturu záložek
- HIIT ve středu a v sobotu
- vracet zpátky Hack Squat
- **mazat nebo přepisovat jeho reálné záznamy** — 366 záznamů od února 2026,
  včetně ALL-TIME PR (dřep 170 kg z 3. 8. 2026)

Když si nejsi jistý, jestli je změna v pořádku, zeptej se — ale **rozporuj**.
Výslovně řekl, že nechce slepou poslušnost: *„klidně to nějak rozporuj, vysvětluj,
já zase ti nechci to úplně diktovat."*

---

## 8. Ověřování změn

Kontejner nemá přístup na živý web ani na GitHub API. Máš dvě cesty:

**a) Lokální render (rychlé, spolehlivé).** Playwright + Chromium jsou předinstalované:

```bash
node -e "require('playwright')"   # pokud chybí: npm i playwright v /tmp
# executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'
```

Naservíruj `dist/public` přes malý http server, projdi všech 6 záložek,
udělej screenshoty a hlídej dvě věci:
- `pageerror` / console errors
- přetékání: element s `getBoundingClientRect().right > window.innerWidth`

Fonty se v kontejneru nenačtou (Google Fonts je blokované) — typografie proto
ve screenshotech vypadá jinak než na jeho telefonu. Layout to neovlivní.

**b) Živý web přes prohlížeč uživatele** (`mcp__claude-in-chrome__*`).
Tohle je jediný způsob, jak vidět skutečný výsledek včetně jeho dat v localStorage.
Vždy s cache-busting query (`?v=N`).

**Nespoléhej na vlastní ověřovací skripty proti lokálnímu klonu** — už jednou
hlásily falešné chyby, protože četly zastaralý checkout. Ověřuj proti nasazenému
bundlu nebo proti živému webu.

---

## 9. Tón a jazyk

Všechno UI i komunikace **česky**. Píše mluvenou češtinou, často diktuje —
počítej s překlepy a nedokončenými větami, ptej se, když je zadání dvojznačné.
Chce věcnost, ne nadšení. Ocení, když mu řekneš, co je špatně a proč.
