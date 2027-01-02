# Korea Unpacked Toolkit — Korea 2026 Travel Hub

The all-in-one companion site to the **Korea Unpacked** blog (https://koreaunpacked1.blogspot.com): a filtered **Guide Hub** for all 41 Korea Unpacked guides, **5 free interactive tools**, a **Most Booked Essentials** strip and a **Recommended Essentials & Tours** section — matching the blog's Thom Browne-inspired look (matte gray `#67686D`, navy `#1B2446`, red `#E31837`, crisp white cards, modern rotating taegeuk mark (navy + crimson + white)).

Pure HTML/CSS/JS — no build step, no dependencies. Hosted on GitHub Pages.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The hub: sticky category nav (All Guides / Airport & Transit / Areas & Itineraries / Food & Apps / Shopping & Tax / Interactive Tools / Tours & eSIM), hero + quick-start chips, **Most Booked Essentials** (6 offers near the fold), **Start Here** 4-step cards, **Guide Hub** (24 posts with category filter, live search, key takeaways, read time), **5 tools** (`#transit`, `#tax`, `#order`, `#planner`, `#checklist`), **Recommended Essentials & Tours** (`#essentials`), **FAQ** (`#faq`). |
| `styles.css` | Theme + all v2 hub components (sticky header, guide cards, offer cards, planner day cards, checklist, FAQ). Mobile-first, responsive at 1024 / 1000 / 860 / 720 / 380 px. |
| `app.js` | Guide hub filter + search (`?q=` landing too), Transit Card Finder, Tax Refund & FX converter, Restaurant Allergy Card generator, **1–5 Day Itinerary Planner** (3 vibes × 5 days), **Pre-Flight Checklist** (localStorage), rates editor, card overlay. |
| `about.html` | About page, sources, editorial & affiliate disclosure, disclaimer (AdSense review). |
| `community.html` | **Korea Unpacked Community** — Q&A, Live Updates (airport queues, wait times, weather), Itineraries, Food & Apps, Transit & Tax. Category tabs, Hot / Latest / Needs Answer sort, live search, "+ Ask / Share" modal, thread detail with answers + upvote + copy link, affiliate sidebar ("Most Booked Korea Essentials"). |
| `community.js` | Community logic: 20 seeded threads + answers, localStorage store (`ku_community_v1`) and a Supabase REST adapter (`community_posts`, `community_comments`, `increment_post_upvotes`) that switches on when `supabase-config.js` has a URL + anon key. |
| `supabase-config.js` | Optional cloud backend config — `window.KU_SUPABASE = { url: "", anonKey: "" }`. Empty = local preview mode. SQL to run: `korea-unpacked/supabase-community.sql`. |
| `privacy.html` | Privacy Policy — localStorage (`ku_fx_rates_v1`, `ku_checklist_v1`), hosting logs, AdSense cookies, affiliate links, GDPR/CCPA rights. |
| `robots.txt`, `sitemap.xml` | Search-engine files for `https://koreaunpacked.github.io/`. |
| `assets/favicon.png`, `assets/og-image.png` | Favicon and 1200×630 Open Graph/Twitter image. |

## 1. Deployment (live)

- **Live URL:** https://koreaunpacked.github.io/
- **Repository:** https://github.com/koreaunpacked/koreaunpacked.github.io (public, GitHub Pages user site, branch `main` / root)
- **Hosting:** GitHub Pages. Any push to `main` redeploys automatically (usually within 1–2 minutes).

### Connecting a custom domain later

Replace `https://koreaunpacked.github.io` with the new URL in `index.html`, `about.html`, `privacy.html`, `robots.txt` and `sitemap.xml`, add a `CNAME` file containing the domain, then set the domain under Repository **Settings → Pages → Custom domain**:

```bash
grep -rl "koreaunpacked.github.io" . --exclude="*.png" | xargs sed -i 's|https://koreaunpacked.github.io|https://YOUR-DOMAIN|g'
```

### Local test

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

## 2. SEO & structured data

- `<title>`: `Korea Travel 2026 Tools: Seoul Transit Card & Tax Refund Calculator + Seoul Guides | Korea Unpacked`
- Keyword-rich `<meta name="description">`, Open Graph + Twitter cards, canonical, favicon.
- JSON-LD `@graph` in `index.html`: `WebSite` (with `SearchAction` → `/?q={search_term_string}`), **5 × `WebApplication`**, `ItemList` (41 guides), `FAQPage` (8 Q&As matching the visible FAQ).
- `sitemap.xml` (home, about, privacy — lastmod 2026-12-20) and `robots.txt` (allows Googlebot, Mediapartners-Google and AdsBot-Google, points to the sitemap).
- Every one of the 41 Korea Unpacked posts is linked at least twice: from its guide card and from the footer; most are also linked from tool extras, the planner and the `ItemList` JSON-LD.
- Guide search supports `?q=…` (e.g. `/?q=hanbok`) for shareable filtered links and the `SearchAction`.

## 3. Google AdSense

Ad containers stay in `index.html` (`.ad-slot[data-ad-slot]`):

- `index-top` — between the Guide Hub and the Interactive Tools section
- `index-bottom` — below the FAQ, above the footer

After AdSense approves the site:

1. In all three HTML files (`index.html`, `about.html`, `privacy.html`), uncomment the AdSense `<script>` in `<head>` and replace `ca-pub-XXXXXXXXXXXXXXXX` with your publisher ID.
2. Paste your responsive ad unit inside each `.ad-slot` (replace the `ADSENSE: paste...` comment), e.g.:

```html
<aside class="ad-slot" aria-label="Advertisement" data-ad-slot="index-top">
  <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
       data-ad-slot="1234567890" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</aside>
```

When an ad unit fills the container, remove the `.ad-label` span and the dashed placeholder look.

## 4. Affiliate links (Klook & GetYourGuide live / Trazy placeholder)

Every partner link has a `data-affiliate-slot` attribute, `target="_blank"` and `rel="noopener sponsored"`.

- **Klook** — Affiliate AID `149048` (website "Korea Unpacked", approved 2026-12-19). Links are `affiliate.klook.com/redirect` URLs with an `aff_adid` and custom tag matching the slot name:
  - eSIM (SKT 5G, activity 109354): ad ids `1683369` (main), `1683374`, `1683376` (secondary placements)
  - AREX Airport Railroad ticket (activity 1163): ad id `1683377`
  - Traditional Market tour & Korean cooking class OME (activity 10304): ad id `1683370`
  - Icheon Ceramics & Yeoju Outlets day tour (activity 209496): ad id `1683371`
- **GetYourGuide** — Partner ID `GCQ00SI`; partner analytics script stays in `<head>` of `index.html`.
  - DMZ Tour with North Korea Experience Hall (t142011)
  - N Seoul Tower Observatory & Cable Car Combo (t1100168)
  - Gyeongbokgung Palace Hanbok Rental (t568307)
- **Trazy placeholder** — `transit-card` slot (T-money & WOWPASS cards) still points at `https://www.trazy.com/`; replace when the Trazy affiliate link is issued.

### Slot map

| Group | `data-affiliate-slot` values |
| --- | --- |
| Most Booked Essentials (near fold, `#most-booked`) | `booked-esim`, `booked-arex`, `booked-hanbok`, `booked-ntower`, `booked-market`, `booked-dmz` |
| Start Here cards (`#start-here`) | `start-arex`, `start-esim`, `start-hanbok`, `start-ntower`, `start-market` |
| Guide Hub cards (`#guides`) | `guide-arex`, `guide-esim`, `guide-hanbok`, `guide-ntower`, `guide-hongdae-esim`, `guide-apps-esim`, `guide-outlets`, `guide-payment-esim`, `guide-entry-esim`, `guide-oliveyoung-storage` |
| Tool 01 Transit extras | `transit-arex`, `transit-esim`, `transit-card` |
| Tool 02 Tax extras | `tax-shop`, `tax-esim` |
| Tool 03 Restaurant extras | `order-foodtour`, `order-esim` |
| Tool 04 Planner (JS-rendered) | `planner-esim`, `planner-arex`, `planner-hanbok`, `planner-ntower`, `planner-dmz`, `planner-market`, `planner-outlets` |
| Tool 05 Checklist | `chk-esim`, `chk-arex` |
| Community sidebar (`community.html`) | `community-esim`, `community-arex`, `community-hanbok`, `community-ntower`, `community-market` |
| Recommended Essentials & Tours (`#essentials`) | `ess-esim`, `ess-arex`, `gyg-hanbok`, `gyg-ntower`, `gyg-dmz`, `ess-market`, `ess-outlets` |

Find them all with:

```bash
grep -o 'data-affiliate-slot="[^"]*"' index.html | sort | uniq -c
grep -o "slot: '[^']*'" app.js
```

Partner card ratings / review counts / booking volumes were read from the partner product pages on **December 20, 2026** (Klook eSIM 4.6 ★ 35K+ reviews, 1M+ booked; AREX 4.8 ★ 81.9K reviews, 2M+ booked; cooking class 4.9 ★ 250 reviews, 2K+ booked; GYG hanbok 4.6 ★ 1,066 reviews; N Seoul Tower 4.5 ★ 685 reviews; DMZ 4.7 ★ 1,488 reviews). Re-check before editing the cards.

## 5. Where the numbers come from

| Data | Value used | Source |
| --- | --- | --- |
| Seoul subway adult base fare | ₩1,550 (first 10 km) | Korea Unpacked Post #03 (checked Dec 2026) |
| T-money card | ₩4,000 (range ₩3,000–5,000), not refundable | Post #03 / Post #01 |
| Climate Card short-term pass | 1/2/3/5/7 days = ₩5,000/₩8,000/₩10,000/₩15,000/₩20,000 + ₩3,000 physical card (Android mobile card = no plastic fee) | Post #03 |
| Climate Card coverage | Seoul-area subway + Seoul-licensed city/village buses; no boarding at ICN T1/T2, exit allowed at ICN T1/T2 | Post #03 |
| WOWPASS issuance | ₩6,000; rides ₩1,550 from separate T-money wallet | Post #01 / Post #03 |
| Airport transfer | AREX all-stop ₩4,750 (T1) / ₩5,350 (T2); AREX Express ₩13,000; limousine ₩17,000–18,000; night bus ₩17,000–18,000; night bus bays & timetables T1/T2 | Post #01 / Post #03 / Post #18 |
| Convenience store combos | Banana milk 240 ml ₩1,800; Buldak big cup ₩1,800; triangle kimbap ₩1,200–1,400; gimbap roll ₩3,300–3,800; cup tteokbokki ₩2,900–3,700; 1+1 / 2+1 deals at the register | Post #19 |
| Strawberry milk shake hack | Strawberry milk 300 ml ₩2,100 (2+1 → ~₩1,400 each); strawberry ice cream bar ₩1,500–3,300; ice cup ₩800 regular / ₩1,000 large; total ~₩3,600 | Post #22 |
| Seoul weather by month | KMA 1991–2020 Seoul normals: Jan 2.1°C / −5.5°C; Aug 30.0°C; July rain 414 mm (year 1,417.9 mm); monsoon normal Jun 25–Jul 26 (2026 started Jul 1); first frost Oct 28, first snow Nov 20; fine dust seasonal management Dec 1–Mar 31 | Post #23 |
| Busan 3-day itinerary 2027 | KTX Seoul→Busan ₩54,400 standard (Suseo ₩52,900), 2h18m fastest; tickets 2 months ahead 07:00 KST (Oct 1, 2026) · Blueline Park Sky Capsule 2/3/4 pax ₩50,000/55,000/60,000, Beach Train ₩10,000, package ₩73,000 (2); booking opens Tue 07:00 KST 4 weeks ahead · Gwangalli drone show Sat 19:00 & 21:00 (Oct–Feb) · Gamcheon 09:00–18:00 from Jan 1, 2027, map ₩2,000→₩3,000 · Jagalchi closed 1st/3rd/5th Tue · Songdo cable car Air ₩19,000 / Crystal ₩24,000 · Busan subway ₩1,600–1,800, bus ₩1,550 · Taejongdae Danubi suspended since Jul 6, 2026 | Post #29 |
| Yonsei cream bun + coffee milk combo | Chilled Yonsei milk cream bun ₩2,800 (130 g) — sales halted 4 Dec 2026 (Staphylococcus aureus recall; not restarted as of 26 Dec 2026) · chocolate cream bun ₩3,000 · frozen milk ₩2,800 / chocolate ₩3,000 · seed hotteok / Gongju chestnut ₩3,600 · GS25 Seoul Milk cream bun ₩2,700 · 7-Eleven Maeil cream bun ₩2,900 · Samlip classic cream bun ₩1,800 · Seoul Milk coffee milk 300 ml ₩2,100 (2+1 at CU/7-Eleven/emart24 → ₩1,400) · Dongwon Denmark Coffee coffee milk ₩2,200 (1+1 at CU → ₩1,100) · ice cup ₩800 regular / ₩1,000 large / ₩1,400 venti · combo ~₩5,700 | Post #30 |
| Korean Lotto 6/45 for foreigners | ₩1,000 per game, up to 5 games per slip (₩5,000), cash only · sales 06:00–24:00 daily, Saturday until 20:00, draw Sat 20:35 MBC · 19+ including tourists · round 1256 (26 Dec 2026): 1st ₩2,011,547,200 ×15, 2nd ₩66,169,316 ×76, 3rd ₩1,687,540 ×2,980, 4th ₩50,000, 5th ₩5,000 · tax: ≤₩2M free, 22% to ₩300M, 33% above · claim: 4th–5th lotto shop, 2nd–3rd NH Nonghyup Bank branch, 1st NH Nonghyup Bank HQ (120 Tongil-ro, Jung-gu, Seoul; Seodaemun Stn Line 5), passport + original ticket, 1 year · LuckyPick Today (luckypick0888.github.io/?lang=en) | Post #31 |
| Choco Pie + milk shake combo | Orion Choco Pie 2-pack (78 g, 2 pies) ₩900 (₩450/pie; no single-pie pack) · 12-pack 468 g ₩5,400 at CU & GS25 · Lotte Choco Pie box ₩5,400 at GS25 · GS25 fresh choco pie (생초코파이) ₩2,700 / CU 참조은 생초코파이 ₩2,900 · Seoul Milk UHT milk 200 ml ₩1,200 (2+1 at CU & emart24 in Dec → ₩800) · Seoul Milk white milk 300 ml ₩1,800 · 1 L ₩3,200 · Binggrae banana milk 240 ml ₩1,800 · Seoul Milk banana/choco/coffee 300 ml ₩2,100 (2+1 → ₩1,400) · ice cup regular ₩800 / large ₩1,000 / CU venti & GS25 XL 400 g ₩1,400 / 7-Eleven grande ₩1,300 · shake ≈ ₩2,450 (1 pie + 200 ml milk + ice cup) | Post #32 |
| Seoul NYE 2026–27 (Bosingak bell & 2 AM subway) | Ceremony Dec 31, 2026 23:15 – Jan 1, 2027 00:25 (70 min), Bosingak, free · 33 bell tolls, 17 ringers (12 citizen reps incl. Kim Woo-jin, Jung Joon-ho), theme "Light for All" · road closure Dec 31 18:00 – Jan 1 07:00: Jongno (Sejong-daero–Jongno 2-ga), Cheonggyecheon-ro (Cheonggye Plaza–Cheonggye 2-ga), Ujeongguk-ro (Gongpyeong Rotary–Gwanggyo) · 56 bus routes detour (49 regular, 7 night), 25 stops closed · Jonggak Stn (Line 1) non-stop from 23:00 to event end · return stations: Anguk, Jongno 3-ga, Euljiro 1-ga, Gwanghwamun · subway last trains extended to arrive at terminals 02:00 on Lines 1–9 (Seoul Metro), Ui-Sinseol, Sillim — 99 extra runs at 10–30 min · 44 bus routes near venue until ~02:00 · Ttareungi 15 stations closed Dec 31 09:00–Jan 1 09:00 · Dec 31: Gwanghwamun Market until 00:30, Gwanghwamun countdown 21:30–00:30 (16 screens, QWER 00:06), Seoul Light Gwanghwamun 18:00–23:00, Seoul Plaza ice rink until 01:00 (final session 23:30–01:00), Seoul Lantern Festival 18:00–23:00 | Post #33 |
| Hangang snow sledding 2026–27 | Opens Dec 31, 2026 – Feb 14, 2027, daily 09:00–17:00 (slopes closed 12:00–13:00 for grooming) · Ttukseom and Yeouido Hangang Park swimming pool sites only; Jamwon closed for pool remodeling · ₩6,000 all ages, under 36 months free (no slopes) · Ttukseom night sledding Jan 1–3 until 20:00 · same-day Hangang Bus ticket 50% off · 50% off: disabled + 1 companion, 65+, veterans, multi-child card · rides: Disco Pang Pang ₩7,000, Euro bungee ₩7,000, Mini Viking ₩6,000, sliding car ₩6,000, smelt ice fishing ₩6,000, baseball throw / balloon pop ₩5,000, dalgona ₩4,000 · Ttukseom: Line 7 Jayang Stn Exit 2 (5 min), parking lots 3–4 (6–8 min) · Yeouido: Line 9 National Assembly Stn Exit 1 (15 min), parking lot 3 (7 min) · emergency fine dust measures can stop operations · official Hangang Park notice checked 2026-12-30 | Post #35 |
| Yakgwa + vanilla ice cream combo | 삼립 미니꿀약과 70 g ₩1,300 (CU, GS25, emart24; 2+1 at GS25 in Nov → ₩867; ~330 kcal, wheat/rice syrup/canola oil/sugar/honey/cinnamon) · 7-Eleven PB 미니쌀약과 180 g ₩2,500, 2+1 until Dec 31 → ₩1,667 · emart24 장인한과 미니약과 15 pcs ₩6,000 · 라벨리 이정도는 약과지 ₩1,800 bar / ₩2,900 cup · 월드콘 바닐라 160 ml ₩2,500 · 부라보콘 바닐라 ₩2,500 (Korea Consumer Agency convenience avg ₩2,425, Dec 4) · 빵빠레 ₩2,500 · 투게더 900 ml ₩9,800 → ₩10,400 on Jan 1, 2027 at all four chains (CU 2+1 in Dec → ₩4,900 a tub) · 투게더 미니어처 ₩3,500 · 엑설런트 ₩11,000 → ₩11,700 at 7-Eleven on Jan 1, 2027 · 하겐다즈 미니컵 ₩6,900 / 파인트 473 ml ₩17,900 (CU) · ice cup regular ₩800 (large ₩1,000; 400 g XL/venti ₩1,400) · house americano hot ₩1,000–1,300 (GS25 카페25 M ₩1,000, CU get커피 L ₩1,000 promo, 세븐카페 ₩1,200, 이프레쏘 ₩1,300), iced L ₩1,300–2,100 (GS25 ₩1,800 → ₩1,500 from Jan 1, 2027 at participating stores; CU XL ₩1,300 promo / list ₩1,800) · combo ≈ ₩3,800 at list (K-COMBO / CU Nov 2026); warm version: microwave yakgwa 10–20 s | Post #34 |
| Seoul palace tickets online + QR entry (Jan 1, 2027) | KHS Royal Palaces and Tombs Center announcement 2026-12-28 · dedicated site https://ticket.khs.go.kr opens 2027-01-01 (already live 2026-12-31 with 23 options: Gyeongbokgung, Changdeokgung palace, Secret Garden tour, Changgyeonggung, Deoksugung, Jongmyo + 17 Joseon royal tomb sites) · booking 10:00 KST 6 days ahead to day before, no same-day online · email membership on the English site (14+), Korean site uses phone number · card only online; English site Visa/Mastercard/JCB issued outside Korea · pay within 24 h (or 23:59 the night before) · QR active 30 min before entry, group enters together · refunds full >2 h before ticket sales closing, 90% until last admission, none after; fee waiver trial to 2027-03-31 on English page · fees unchanged: Gyeongbokgung/Changdeokgung ₩3,000 (group 10+ ₩2,400), Changgyeonggung/Deoksugung/Jongmyo/royal tombs ₩1,000 (Yeoju Yeongneung ₩500, Yeongwol Jangneung ₩2,000), Secret Garden +₩5,000 · winter hours: Gyeongbokgung 09:00–17:00 (last 16:00), Changdeokgung/Jongmyo/tombs 09:00–17:30 (last 16:30), Changgyeonggung/Deoksugung 09:00–21:00 (last 20:00) · Secret Garden English Dec–Feb 10:30/11:30/14:30, 100 per tour (50 online + 50 on site), 70 min · Wednesday Culture Day free except Gyeongbokgung (last Wednesday only, Jan 27 2027) and Secret Garden; hanbok, foreign 18 and under / 65+ free · combined pass ₩6,000, 6 months, gate only · checked 2026-12-31 | Post #37 |
| iPhone T-money (MobileTmoney) | MobileTmoney by Tmoney Co., Ltd, free, EN/KR · no sign-up — tap Foreigner on the first screen · iPhone XS/XR or later + iOS 17.2+ · Apple Watch Series 6 / SE (2nd gen)+ + watchOS 10.2+ · top up in the app with Apple Pay using a Mastercard, American Express, UnionPay or JCB card issued abroad (Visa NOT supported; app v3.0.2, 2026-12-23) · the + button in Apple Wallet needs a Korean-issued card · Express Mode, tap in and out on subway, tap on and off on buses · foreign-card top-ups opened 2026-03-18 (Mastercard/Amex/UnionPay), JCB added mid-2026 · leftover balance refund at major convenience stores or Tmoney Town (fee may apply) · no official top-up fee published (blogs report ~4.5%, unconfirmed) · Android: KOREA TOUR CARD app · Seoul bus open-loop foreign-card tap planned from Jan 2027 (Hana Card target, not confirmed 2027-01-02) | Post #41 |
| CU pistachio meringue roll | CU 조이)피스타치오머랭롤 78 g ₩4,900 (from 2026-12-17; 307 kcal, 36 g sugar, 36% DV, 40 g carbs, 15 g fat / 8 g sat, 3 g protein, 95 mg sodium) · pistachio cream + crispy kadaif · CU 라즈베리요거트 머랭롤 77 g · 250 kcal ₩4,900 (2026-12-23) · 7-Eleven 딸기머랭롤 100 g · 285 kcal ₩4,900 (pre-sale 12-22, general 12-30) · 10,000 sold in first 3 days · shelf life ~3 days refrigerated · Pocket CU stock lookup · ₩4,900 ≈ US$3.70 (1,334.80, 2026-12-31) | Post #40 |
| Korea Grand Sale 2027 + Myeongdong Welcome Center | 2026-12-23 ~ 2027-02-13 (53 days) · Myeongdong Welcome Center: 1F NOON Square, 14 Myeongdong-gil, daily 11:00–20:00, free, all ages · NOON Square mall 11:00–22:00 · Busan Welcome Center: Nampo Station Exit 7 (Gwangbok-ro Fountain Square), daily 12:00–20:00 · Pop-up on the Move 7 stops Dec 23–Jan 24 (Jan 2–3 Uridul Park Daejeon 12:00–17:00, Jan 6 Sinchon Star Plaza 10:30–20:00, Jan 8–10 Jeonju 13:00–18:00, Jan 13–17 Hwacheon 09:00–16:00, Jan 20–24 Gyeongju 09:00–18:00) · 1,800 companies, ~350,000 coupons, 8 airlines / 221 routes up to 97%, hotels up to 34%, WOWPASS·UnionPay up to 20% · Operation Office 1644-1855 / info@2027kgs.com (VISITKOREA lists 1644-7855) · checked 2027-01-01 | Post #39 |
| Solui Nun + grape Bong Bong combo | 롯데 솔의눈 240 ml can ₩1,400 (GS25, 7-Eleven) · 솔의눈 500 ml PET ₩2,200 (7-Eleven, emart24; emart24 2+1 through Jan 31 → ₩1,470) · 솔의눈 제로 500 ml ₩2,000 (CU, GS25; ~15 kcal) · 해태 포도봉봉 340 ml ₩1,700 (CU, GS25, 7-Eleven; GS25 1+1 through Jan 31 → ₩850; 180 kcal, 44 g sugar, ~5% grape granules) · ice cups: CU 델라페 180 g ₩800 / 230 g ₩1,000 / 400 g ₩1,400 / 650 g ₩1,900, GS25 M ₩800 / L ₩1,000 / XL 400 g ₩1,400, 7-Eleven regular ₩800 / large ₩1,000 / grande ₩1,300 · non-carbonated (Solui Nun 240 ml ~75 kcal, 19 g sugar; 0.126% pine-bud extract) · combo ≈ ₩3,900 (≈US$2.90) at list / ₩3,050 with GS25 1+1; one can of each = 2 cups · 원달러 1,334.80 (2026-12-31) | Post #38 |
| Creamy tteokbokki + cream soup combo | 오뚜기 컵떡볶이 오리지널 136 g ₩3,900 (CU, GS25, emart24; emart24 1+1 → ₩1,950; 40 ml water, 2.5 min 700 W) · CJ 비비고 컵떡볶이 110 g ₩3,900 (CU, GS25; 2+1 → ₩2,600; 3 min 700 W) · 오뚜기 컵떡볶이 로제맛 ₩3,900 (CU, GS25, emart24, 7-Eleven; 7-Eleven 1+1 → ₩1,950) · 동원 매콤달콤/고소한치즈컵떡볶이 160 g ₩3,900 (7-Eleven 1+1 → ₩1,950) · 삼양 까르보불닭떡볶이 ₩3,500 (CU 2+1 → ₩2,333) · 오뚜기 크림스프 80 g (4 servings) ₩2,800 (CU, GS25, 7-Eleven, emart24; 15–20 g per cup → ₩530–700; 15 g + 150 ml hot water, microwave 1.5–2 min) · 오뚜기 프레스코 양송이크림스프 180 g pouch ₩3,800 (CU, GS25, emart24; 1+1 cycles, CU 1+1 to Nov 30 → ₩1,900) · 서울우유 체다치즈 3매입 ₩1,800 (CU, emart24; ₩600/slice) · combo ≈ ₩4,400 with powder soup / ₩7,700 with pouch (Dec 2026; US$1 ≈ ₩1,333) | Post #36 |
| Korea travel essentials 2027 | 220V 60Hz Type C/F (IEC World Plugs) · power banks from Apr 20, 2026: max 2 per person, ≤160Wh, carry-on only, no in-flight charging/use (MOLIT Apr 8, 2026), 100–160Wh needs airline approval · rechargeable hand warmers blocked by most Korean airlines (Korea Times Jan 17, 2026) · 20,000mAh ≈ 74Wh | Post #28 |
| Hotteok + vanilla ice cream combo | Samlip honey hotteok ₩2,600 (2+1 promo history) · Samlip mini honey hotteok ₩2,600 · CU buckwheat seed hotteok ₩2,500 · Lotte Gugu Cone ₩2,500 (CU 2+1 in Dec) · 7-Eleven Milk Vanilla Cone ₩3,000 (1+1 in Dec) · Binggrae Together Vanilla ₩9,800 (GS25 ₩6,900 Dec 1–31) · Lalasweet Vanilla Bean Mini Cup ₩3,900 (GS25 1+1) · Natuur ₩5,900 / Häagen-Dazs ₩6,900 · combo ~₩5,100 | Post #27 |
| Incheon Airport arrival 2027 | AREX Express ₩13,000 (discounted; regular T1 ₩18,500 / T2 ₩19,100) · AREX all-stop ₩4,750 (T1) / ₩5,350 (T2) · Airport Limousine 6001/6015 ₩17,000 · K-Limousine 6701/6703 ₩18,000 · International Taxi ₩70,000–95,000 · taxi base ₩4,800 + 20–40% late night · customs declaration only over US$800 · e-Arrival Card site under maintenance Dec 14, 2026 – Jan 6, 2027 (paper arrival card) | Post #26 |
| Spicy noodles + cheese + sausage combo | Buldak pack ₩1,250 · small cup ₩1,300 · big cup ₩1,800; cheese 3-slice pack ₩1,800 (~₩600/slice); string cheese ₩1,600–1,800 (2+1); Maxbon 50 g ₩1,200 · 65–80 g ₩2,400–2,900 · 150 g ₩4,100 (1+1); banana milk 240 ml ₩1,800; tuna-mayo triangle kimbap ₩1,200; whole fried chicken ₩10,900; trio ~₩3,600 | Post #25 |
| Seollal 2027 in Seoul | Holiday Feb 6–9, 2027 (Seollal Sun Feb 7; substitute holiday Tue Feb 9); palaces, Jongmyo and royal tombs free in 2025–26, 2027 expected; Gyeongbokgung ₩3,000; KTX holiday ticket sale mid-January expected | Post #24 |
| Korean BBQ & street food | Samgyeopsal 200 g ₩21,509 (Seoul avg, Nov 2026); naengmyeon ₩12,692; bibimbap ₩12,077; kimchi jjigae ₩8,923; gimbap ₩3,923; tteokbokki ₩4,000–6,000; sundae ₩4,000–5,500; corn dog ₩2,000–4,000 (VisitKorea 2023); Gwangjang food alley 9 a.m.–11 p.m.; 1330 helpline | Post #21 |
| Seoul winter festival 2026–27 | Seoul Plaza ice rink ₩1,000/hr, Dec 18–Feb 9 (10 a.m.–9:30 p.m.; 12:30 a.m. Fri–Sat); Cheonggyecheon lanterns Dec 11–Jan 31, 6–11 p.m.; Gwanghwamun Market Dec 11–Jan 10; Seoul Light Gwanghwamun until Jan 10; Seoul Light DDP Dec 17–31 + Jan 1–31; Bosingak bell Dec 31, 11:15 p.m. | Post #20 |
| Tax refund table | Global Tax Free published table (2026, 78 bands), min ₩15,000, ₩6,000,000+ = 90% of VAT floored to ₩100 | Global Tax Free table (Dec 2026 check) |
| FX reference rates | KRW per unit, 13 currencies | exchangerate-api.com, 18 Dec 2026 00:02 UTC |
| Planner facts | Gyeongbokgung / Bukchon / N Seoul Tower hours, Seongsu and Hongdae exits, AREX fares, tax limits, app setup, where-to-stay neighborhoods; entry rules / K-ETA / e-Arrival Card; Olive Young best sellers & tax refund; DMZ Peace Tour fares (₩12,200 / ₩9,200), closed days & passport rule | Posts #01, #04, #05, #06, #07, #08, #09, #12, #13, #14, #15, #16, #17, #18, #19, #20, #21 (see the guide takeaway bullets) |

Fares and rules change — re-check before each travel season.

## 6. Korea Unpacked Community (community.html)

- **Live URL:** https://koreaunpacked.github.io/community.html — linked from the top nav, hero, footer and the **Trending Community Q&A** preview section (`#community-preview` on `index.html`).
- **Categories:** All, Q&A, Live Updates, Itineraries, Food & Apps, Transit & Tax. **Sort:** Hot (upvotes + 2 × answers), Latest, Needs Answer. **Search** filters title, body, author and answers.
- **Sharing an itinerary:** the planner (`#planner` on `index.html`) ends with **“Share this itinerary to Community”**, which opens `community.html?share=<encoded JSON>` with the itinerary pre-filled in the Ask / Share modal (category: Itineraries).
- **Deep links:** `community.html#post-seed-15` opens a thread; `?cat=live`, `?sort=unanswered`, `?q=tax`, `?ask=1` pre-set the board.
- **Storage modes:**
  - *Local preview (default):* `supabase-config.js` is empty → 20 seeded threads from `community.js` + threads, answers and upvotes saved in the visitor's browser under `ku_community_v1`.
  - *Shared cloud (Supabase free plan):* create a project (Seoul, `ap-northeast-2`), run `korea-unpacked/supabase-community.sql` in the SQL Editor (tables, RLS policies, seed rows, `increment_post_upvotes` RPC), then put the Project URL + anon public key in `supabase-config.js` and push. No other code change is needed.
- **SEO:** English title/description/keywords, Open Graph + Twitter cards, canonical, JSON-LD `CollectionPage` + `BreadcrumbList`, and a `community.html` entry in `sitemap.xml`.

## 7. localStorage keys

| Key | Used by | Reset |
| --- | --- | --- |
| `ku_fx_rates_v1` | Tool 02 — custom exchange rates | "Reset to built-in rates" button |
| `ku_checklist_v1` | Tool 05 — ticked checklist items | "Reset checklist" button |
| `ku_community_v1` | Community — nickname, locally posted threads/answers and upvotes (local preview mode) | Clear browser site data (or post to the connected Supabase board) |

No cookies are set by the site. The guide search `?q=` is only a URL parameter (no storage).

## 8. Testing checklist

- Community (local preview): 20 seed threads (Q&A 7, Live Updates 4, Itineraries 3, Food & Apps 3, Transit & Tax 3); category tabs filter and update counts; Hot / Latest / Needs Answer sort; search "tax" filters live; thread opens from card title and `#post-seed-04`; upvote toggles and persists (`ku_community_v1`); posting a thread or answer adds it and survives reload; "Share this itinerary to Community" on the planner opens `community.html?share=…` with the plan pre-filled.
- Community sidebar: 5 partner links (`community-*` slots) are `target="_blank" rel="noopener sponsored"` with Klook AID `149048` / GYG `partner_id=GCQ00SI`.
- JSON-LD parses on `community.html`: `CollectionPage` + `BreadcrumbList`.

- Sticky header nav: All Guides (resets filter, 19 cards), Airport & Transit → 6 guides, Seoul Areas → 6, Food & Apps → 5, Shopping & Tax → 2; Interactive Tools → `#tools`; Tours & eSIM → `#essentials`.
- Guide search: "hanbok" / "airport" / "seongsu" filters live; no-match state shows "No guides match"; reset returns 19 of 19; `/?q=hanbok` pre-filters on load.
- Tool 1 defaults (5 days, 4 rides/day, AREX all-stop, Seoul only, physical card): **Climate Card 5-Day Pass + T-money = ₩26,750**, vs T-money ₩44,500, WOWPASS ₩46,500.
- Tool 2: ₩100,000 → refund **₩7,000** (7.0%), $5.22 at 1,342.28 KRW/USD; ₩14,000 → no refund; ₩6,000,000 → ₩490,900; editing a rate persists; reset restores defaults.
- Tool 3: ticking options updates the preview instantly; "Less spicy" / "Not spicy at all" are mutually exclusive; allergies turn red; full-screen overlay opens and closes (Esc / button); Print / Copy work.
- Tool 4 planner: default 3 days × First-Timer Classics → 3 day cards; 1/2/3/4/5 day buttons re-render; vibe radios (classics / trendy / night) re-render; every day has a guide link; partner links are `target="_blank" rel="noopener sponsored"`.
- Tool 5 checklist: 19 items in 5 groups; ticking updates "n of 19 done" + progress bar; ticks survive reload (`ku_checklist_v1`); Reset clears.
- Partner links: all `a[data-affiliate-slot]` have `target="_blank"` and `rel` containing `noopener sponsored`; Klook redirect URLs keep AID `149048`; GetYourGuide URLs keep `partner_id=GCQ00SI`.
- JSON-LD parses: `WebSite`, 5 × `WebApplication`, `ItemList` (19), `FAQPage` (8).
- Mobile 390 px: no horizontal page scroll; nav scrolls sideways inside the header.
- Zero JS console / page errors.

## 9. Notes

- All UI copy is English, except the intentionally Korean restaurant card text.
- The footer disclaimer, About and Privacy pages are written for AdSense review; keep them if you edit the design.
