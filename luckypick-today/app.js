/* ==========================================================================
   LuckyPick Today — 오늘의 사주로또
   Pure client-side app:
     1) 오늘의 일진(60갑자) 계산 → 대박 띠 TOP 3 + 띠별 추천 1게임
     2) 생년월일시 사주(4주) → 오행 분석 → 부족 오행 가중 + 통계 필터 엔진
     3) 결과 카드 이미지(Canvas PNG) 저장 & 공유
   All calculations run in the browser. No network requests, no personal data sent.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Constants
     ------------------------------------------------------------------------ */
  var STEMS_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEMS_K = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCHES_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_K = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var ZODIAC_K = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var ZODIAC_EMOJI = ['🐭', '🐮', '🐯', '🐰', '🐲', '🐍', '🐴', '🐑', '🐵', '🐔', '🐶', '🐷'];
  var STEM_EL = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  var BRANCH_EL = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  var ELS = ['목', '화', '토', '금', '수'];
  var EL_CYCLE = ['목', '화', '토', '금', '수']; // each generates the next
  var EL_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  var EL_CLASS = { 목: 'mok', 화: 'hwa', 토: 'to', 금: 'geum', 수: 'su' };
  var EL_NUMBERS = { 목: [3, 8], 화: [2, 7], 토: [5, 0], 금: [4, 9], 수: [1, 6] };

  var EL_INFO = {
    목: {
      hanja: '木', color: '청록 · 그린', hex: '#5BC49A', dir: '동쪽',
      desc: '성장과 시작', advice: '새로운 시작과 배움에 좋은 기운이에요. 작은 시도 하나가 큰 흐름을 만들어요.'
    },
    화: {
      hanja: '火', color: '레드 · 코랄', hex: '#F0716B', dir: '남쪽',
      desc: '열정과 표현', advice: '열정과 표현력이 살아나는 날이에요. 마음을 드러낼수록 운이 따라요.'
    },
    토: {
      hanja: '土', color: '골드 · 머스터드', hex: '#E3B04B', dir: '중앙 · 남서쪽',
      desc: '안정과 중재', advice: '차분히 중심을 지키면 복이 쌓이는 날이에요. 사람 사이를 잇는 역할이 잘 맞아요.'
    },
    금: {
      hanja: '金', color: '화이트 · 실버', hex: '#C9D2E0', dir: '서쪽',
      desc: '결단과 정리', advice: '미뤄둔 일을 정리하고 결단하기 좋은 날이에요. 맺고 끊는 판단이 빛나요.'
    },
    수: {
      hanja: '水', color: '네이비 · 블랙', hex: '#6C9BFF', dir: '북쪽',
      desc: '지혜와 유연', advice: '흐름을 읽고 유연하게 움직일 때 기회가 와요. 지혜와 직관이 맑아지는 날이에요.'
    }
  };

  // 五虎遁·五鼠遁 등에 쓰는 상생/상극
  function generates(a, b) {
    return (a === '목' && b === '화') || (a === '화' && b === '토') || (a === '토' && b === '금') ||
           (a === '금' && b === '수') || (a === '수' && b === '목');
  }
  function controls(a, b) {
    return (a === '목' && b === '토') || (a === '화' && b === '금') || (a === '토' && b === '수') ||
           (a === '금' && b === '목') || (a === '수' && b === '화');
  }
  function generatorOf(el) { // el을 생(生)해주는 오행
    var i = EL_CYCLE.indexOf(el);
    return EL_CYCLE[(i - 1 + 5) % 5];
  }

  // 六合(육합): 子丑 寅亥 卯戌 辰酉 巳申 午未
  var LIUHE = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  // 三合(삼합): 申子辰 / 亥卯未 / 寅午戌 / 巳酉丑
  var SANHE = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];

  var WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

  var ILGAN_DESC = [
    '갑목(甲木) · 큰 나무처럼 곧고 당당해요. 앞장서서 시작하는 리더의 기운.',
    '을목(乙木) · 덩굴처럼 유연하고 섬세해요. 사람 사이를 부드럽게 잇는 기운.',
    '병화(丙火) · 한낮의 태양처럼 밝고 열정적이에요. 주변을 환하게 비추는 기운.',
    '정화(丁火) · 촛불처럼 따뜻하고 섬세해요. 한곳을 깊이 파고드는 집중력.',
    '무토(戊土) · 큰 산처럼 묵직하고 믿음직해요. 중심을 지켜주는 안정의 기운.',
    '기토(己土) · 기름진 논밭처럼 다정하고 포용력이 있어요. 키워주고 돌보는 기운.',
    '경금(庚金) · 단단한 쇠처럼 결단력이 있고 의리가 있어요. 맺고 끊는 추진력.',
    '신금(辛金) · 보석처럼 섬세하고 감각적이에요. 완성도를 높이는 정교함.',
    '임수(壬水) · 큰 바다처럼 넓고 유연해요. 흐름을 읽고 받아들이는 지혜.',
    '계수(癸水) · 이슬비처럼 차분하고 직관적이에요. 스며들어 꿈을 이루는 기운.'
  ];

  var DATA = window.LOTTO_DATA || {
    updatedRound: 1256, updatedDate: '2026-12-26', totalDraws: 1256,
    freq: new Array(45).fill(167), lastSeen: new Array(45).fill(1256),
    recent: [],
    stats: { seg34: 84.9, odd24: 82.5, low24: 80.8, sum100: 77.6, no3consec: 94.6, avgSum: 138.3 },
    top: [{ n: 34, c: 188 }], bottom: [{ n: 9, c: 139 }]
  };
  var KLC = window.KoreanLunarCalendar || null;

  /* ------------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateKeyOf(y, m, d) { return y + '-' + pad2(m) + '-' + pad2(d); }
  function toSeoulYMD(dateObj) {
    var t = dateObj.getTime() + 9 * 3600 * 1000; // KST is UTC+9 (no DST)
    var d = new Date(t);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), dow: d.getUTCDay(), hh: d.getUTCHours(), mm: d.getUTCMinutes() };
  }
  function isoWeekKey(y, m, d) {
    var dt = new Date(Date.UTC(y, m - 1, d));
    var dayNum = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return dt.getUTCFullYear() + '-W' + pad2(weekNo);
  }
  function weekRangeLabel(y, m, d) {
    var dt = new Date(Date.UTC(y, m - 1, d));
    var day = (dt.getUTCDay() + 6) % 7; // Mon = 0
    var mon = new Date(dt.getTime() - day * 86400000);
    var sun = new Date(mon.getTime() + 6 * 86400000);
    return (mon.getUTCMonth() + 1) + '/' + mon.getUTCDate() + '~' + (sun.getUTCMonth() + 1) + '/' + sun.getUTCDate();
  }
  function koreanDateLabel(y, m, d, dow) {
    return y + '년 ' + m + '월 ' + d + '일 (' + WEEKDAYS_KO[dow] + ')';
  }

  // 60갑자 번호 → 한글/한자
  function pillarOf(stem, branch) {
    return {
      stem: stem, branch: branch,
      hanja: STEMS_H[stem] + BRANCHES_H[branch],
      ko: STEMS_K[stem] + BRANCHES_K[branch]
    };
  }

  /* ------------------------------------------------------------------------
     Calendar & saju math
     ------------------------------------------------------------------------ */
  // Julian Day Number (Gregorian calendar)
  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var y2 = y + 4800 - a;
    var m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }
  // 일진(日辰) 60갑자 index: 0 = 甲子. Anchor verified: 2000-01-01 = 戊午(54), 2024-01-01 = 甲子(0), 2026-12-28 = 丙子(12)
  function dayIndexOf(y, m, d) {
    return (((jdn(y, m, d) + 49) % 60) + 60) % 60;
  }

  // 입춘(2월 4일경)을 한 해의 경계로 봄
  function sajuYearOf(y, m, d) {
    return (m < 2 || (m === 2 && d < 4)) ? y - 1 : y;
  }
  function yearPillarOf(y, m, d) {
    var sy = sajuYearOf(y, m, d);
    var idx = (((sy - 4) % 60) + 60) % 60;
    return { stem: idx % 10, branch: idx % 12, index: idx, sajuYear: sy };
  }

  // 월지: 절기 입절일(근사) 기준. 寅月=입춘(2/4) 부터 한 달 간격.
  function monthBranchIdx(m, d) {
    var starts = { 1: 6, 2: 4, 3: 6, 4: 5, 5: 6, 6: 6, 7: 7, 8: 8, 9: 8, 10: 8, 11: 7, 12: 7 }; // 소한·입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설
    var after = d >= starts[m];
    if (m === 1) return after ? 1 : 0; // 丑 or 子
    if (m === 2) return after ? 2 : 1; // 寅 or 丑
    return after ? (m % 12) : ((m - 1) % 12);
  }
  function monthPillarOf(y, m, d) {
    var yp = yearPillarOf(y, m, d);
    var branch = monthBranchIdx(m, d);
    var k = (branch - 2 + 12) % 12; // 寅月 = 0
    var stem = ((yp.stem % 5) * 2 + 2 + k) % 10; // 五虎遁
    return { stem: stem, branch: branch };
  }
  function hourPillarOf(dayStem, hourBranch) {
    var stem = ((dayStem % 5) * 2 + hourBranch) % 10; // 五鼠遁
    return { stem: stem, branch: hourBranch };
  }

  // 4주 계산. hourBranch: 0~11 (子~亥) or null(모름)
  function getSaju(y, m, d, hourBranch) {
    var yp = yearPillarOf(y, m, d);
    var mp = monthPillarOf(y, m, d);
    var di = dayIndexOf(y, m, d);
    var dp = { stem: di % 10, branch: di % 12, index: di };
    var hp = (hourBranch === null || hourBranch === undefined) ? null : hourPillarOf(dp.stem, hourBranch);
    return {
      year: pillarOf(yp.stem, yp.branch),
      month: pillarOf(mp.stem, mp.branch),
      day: pillarOf(dp.stem, dp.branch),
      hour: hp ? pillarOf(hp.stem, hp.branch) : null,
      dayIndex: di
    };
  }

  function countElements(saju) {
    var counts = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    var pillars = [saju.year, saju.month, saju.day];
    if (saju.hour) pillars.push(saju.hour);
    pillars.forEach(function (p) {
      counts[STEM_EL[p.stem]] += 1;
      counts[BRANCH_EL[p.branch]] += 1;
    });
    return counts;
  }

  function analyzeElements(counts, total) {
    var min = Math.min.apply(null, ELS.map(function (e) { return counts[e]; }));
    var max = Math.max.apply(null, ELS.map(function (e) { return counts[e]; }));
    var avg = total / 5;
    var primary = (max === min) ? [] : ELS.filter(function (e) { return counts[e] === min; });
    var secondary = (max === min) ? [] : ELS.filter(function (e) { return primary.indexOf(e) === -1 && counts[e] < avg; });
    var excess = (max === min) ? [] : ELS.filter(function (e) { return counts[e] === max; });
    return { min: min, max: max, avg: avg, primary: primary, secondary: secondary, excess: excess };
  }

  // 음력 → 양력 (KARI 기준 변환표, korean-lunar-calendar)
  function lunarToSolar(y, m, d, isLeap) {
    if (!KLC) return null;
    try {
      var cal = new KLC();
      var ok = cal.setLunarDate(y, m, d, !!isLeap);
      if (!ok) return null;
      var s = cal.getSolarCalendar();
      return { y: s.year, m: s.month, d: s.day };
    } catch (e) { return null; }
  }
  function solarToLunar(y, m, d) {
    if (!KLC) return null;
    try {
      var cal = new KLC();
      if (!cal.setSolarDate(y, m, d)) return null;
      return cal.getLunarCalendar();
    } catch (e) { return null; }
  }

  /* ------------------------------------------------------------------------
     Seeded RNG + recommendation engine
     ------------------------------------------------------------------------ */
  function xmur3(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return h >>> 0;
    };
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rngFrom(seedStr) { return mulberry32(xmur3(String(seedStr))()); }

  // 끝수 → 오행: 1·6 수 / 2·7 화 / 3·8 목 / 4·9 금 / 5·0 토
  function elementOfNumber(n) {
    return ['토', '수', '화', '목', '금'][n % 5];
  }

  // 사주 부족 오행 가중 + 역대 빈도 미세 가중(±10% 이내)
  function buildNumberWeights(primary, secondary, excess) {
    var mean = (DATA.totalDraws * 6) / 45;
    var weights = new Array(45);
    for (var n = 1; n <= 45; n++) {
      var w = 1;
      var el = elementOfNumber(n);
      if (primary.indexOf(el) !== -1) w += 2.4;
      else if (secondary.indexOf(el) !== -1) w += 1.1;
      else if (excess.indexOf(el) !== -1) w *= 0.86;
      var f = DATA.freq[n - 1];
      w *= 1 + ((f - mean) / mean) * 0.32; // 실측 최대 ±4% 수준
      weights[n - 1] = Math.max(0.2, w);
    }
    return weights;
  }

  function weightedSample(rng, weights, k) {
    var pool = [];
    for (var i = 0; i < 45; i++) pool.push({ n: i + 1, w: weights[i] });
    var out = [];
    for (var t = 0; t < k; t++) {
      var total = 0;
      for (var j = 0; j < pool.length; j++) total += pool[j].w;
      var r = rng() * total;
      var idx = 0;
      for (; idx < pool.length - 1; idx++) {
        r -= pool[idx].w;
        if (r <= 0) break;
      }
      out.push(pool[idx].n);
      pool.splice(idx, 1);
    }
    return out.sort(function (a, b) { return a - b; });
  }

  function comboInfo(nums) {
    var segs = {};
    var segCount = 0;
    var odd = 0, low = 0, sum = 0;
    for (var i = 0; i < nums.length; i++) {
      var n = nums[i];
      var sg = Math.floor((n - 1) / 10);
      if (!segs[sg]) { segs[sg] = 1; segCount++; }
      if (n % 2 === 1) odd++;
      if (n <= 22) low++;
      sum += n;
    }
    var three = false;
    for (var j = 0; j < nums.length - 2; j++) {
      if (nums[j + 1] === nums[j] + 1 && nums[j + 2] === nums[j] + 2) { three = true; break; }
    }
    return { segs: segCount, odd: odd, even: nums.length - odd, low: low, high: nums.length - low, sum: sum, three: three };
  }

  // 실제 1~1256회 통계 필터
  function passesFilters(nums) {
    var c = comboInfo(nums);
    return c.segs >= 3 && c.segs <= 4 &&
      c.odd >= 2 && c.odd <= 4 &&
      c.low >= 2 && c.low <= 4 &&
      c.sum >= 100 && c.sum <= 175 &&
      !c.three;
  }

  function generateGame(seedStr, weights) {
    var rng = rngFrom(seedStr);
    for (var i = 0; i < 5000; i++) {
      var c = weightedSample(rng, weights, 6);
      if (passesFilters(c)) return c;
    }
    // 안전망(실제로는 거의 도달하지 않음): 필터를 단계적으로 완화
    for (var j = 0; j < 5000; j++) {
      var c2 = weightedSample(rng, weights, 6);
      var info = comboInfo(c2);
      if (!info.three && info.segs >= 2 && info.odd >= 1 && info.odd <= 5 && info.low >= 1 && info.low <= 5 && info.sum >= 80 && info.sum <= 200) return c2;
    }
    return weightedSample(rng, weights, 6);
  }

  /* ------------------------------------------------------------------------
     Today's info & zodiac ranking
     ------------------------------------------------------------------------ */
  function getTodayInfo(nowDate) {
    var s = toSeoulYMD(nowDate || new Date());
    var di = dayIndexOf(s.y, s.m, s.d);
    var stem = di % 10, branch = di % 12;
    var lunar = solarToLunar(s.y, s.m, s.d);
    return {
      y: s.y, m: s.m, d: s.d, dow: s.dow,
      dateKey: dateKeyOf(s.y, s.m, s.d),
      weekKey: isoWeekKey(s.y, s.m, s.d),
      weekRange: weekRangeLabel(s.y, s.m, s.d),
      day: { stem: stem, branch: branch, index: di, hanja: STEMS_H[stem] + BRANCHES_H[branch], ko: STEMS_K[stem] + BRANCHES_K[branch] + '일' },
      yearPillar: yearPillarOf(s.y, s.m, s.d),
      monthPillar: monthPillarOf(s.y, s.m, s.d),
      lunar: lunar
    };
  }

  function ganjiVibe(stemEl, branchEl) {
    if (generates(branchEl, stemEl)) return branchEl + ' 기운이 ' + stemEl + ' 기운을 살려주는 상생 흐름이에요. 아이디어가 잘 떠오르고 일이 부드럽게 풀려요.';
    if (generates(stemEl, branchEl)) return stemEl + ' 기운이 ' + branchEl + ' 기운을 키워주는 흐름이에요. 베풀수록 돌아오는 날이니 먼저 다가가 보세요.';
    if (controls(branchEl, stemEl)) return branchEl + ' 기운이 ' + stemEl + ' 기운을 누르는 날이에요. 서두르기보다 한 박자 쉬어가며 점검하면 좋아요.';
    if (controls(stemEl, branchEl)) return stemEl + ' 기운이 ' + branchEl + ' 기운을 다스리는 날이에요. 결단력이 강해지니 정리·결정에 좋아요. 말은 부드럽게.';
    return stemEl + ' 기운과 ' + branchEl + ' 기운이 나란히 흐르는 날이에요. 중심을 잡으면 꾸준히 좋은 결과가 쌓여요.';
  }

  function scoreZodiac(branch, today) {
    var t = today.day.branch;
    var tBranchEl = BRANCH_EL[t];
    var tStemEl = STEM_EL[today.day.stem];
    var be = BRANCH_EL[branch];
    var score = 0;
    var tags = [];
    var mainKey = '기본';

    if (LIUHE[t] === branch) { score += 42; tags.push('육합(六合)'); mainKey = '육합'; }
    var shGroup = null;
    for (var i = 0; i < SANHE.length; i++) if (SANHE[i].indexOf(t) !== -1) shGroup = SANHE[i];
    if (shGroup && shGroup.indexOf(branch) !== -1 && branch !== t) { score += 30; tags.push('삼합(三合)'); if (mainKey === '기본') mainKey = '삼합'; }

    if ((t + 6) % 12 === branch) { score -= 18; tags.push('충(沖) 주의'); }

    // 지지 오행 관계
    if (generates(tBranchEl, be)) { score += 16; tags.push('일지 상생'); if (mainKey === '기본') mainKey = '상생'; }
    else if (generates(be, tBranchEl)) { score += 8; if (mainKey === '기본') mainKey = '상생'; }
    else if (tBranchEl === be) { score += 10; if (mainKey === '기본') mainKey = '동기'; }
    else if (controls(tBranchEl, be)) { score -= 8; }
    else if (controls(be, tBranchEl)) { score += 2; }

    // 천간 오행 관계
    if (generates(tStemEl, be)) { score += 12; if (mainKey === '기본') mainKey = '상생'; }
    else if (tStemEl === be) { score += 5; }
    else if (generates(be, tStemEl)) { score += 6; }
    else if (controls(tStemEl, be)) { score -= 5; }
    else { score += 1; }

    // 동점 정렬용 결정적 미세 가중
    score += ((xmur3(today.dateKey + ':' + branch)() % 1000) / 1000) * 0.9;
    return { branch: branch, zodiac: ZODIAC_K[branch], emoji: ZODIAC_EMOJI[branch], element: be, elementHanja: EL_HANJA[be], score: score, tags: tags, mainKey: mainKey };
  }

  function rankZodiacs(today) {
    var list = [];
    for (var b = 0; b < 12; b++) list.push(scoreZodiac(b, today));
    list.sort(function (a, b) { return b.score - a.score; });
    return list;
  }

  var MAIN_TAGS = {
    육합: '육합 · 최강의 인연',
    삼합: '삼합 · 기운 합류',
    상생: '상생 · 기운을 받음',
    동기: '동기 · 같은 기운',
    기본: '기운 상승'
  };
  var MAIN_ADVICE = {
    육합: '오늘은 사람과의 인연이 최고조! 먼저 연락하고 마음을 표현해 보세요. 작은 인연이 큰 행운으로 이어져요.',
    삼합: '뜻이 맞는 사람과 힘을 합치면 일이 술술 풀리는 날이에요. 모임·협약·약속에 행운이 따라요.',
    상생: '나를 키워주는 기운이 들어오는 날! 배움·새로운 시도·투자에 좋은 흐름이 열려요.',
    동기: '같은 기운이 겹쳐 추진력이 강해지는 날이에요. 미뤄둔 일을 밀어붙이기 좋아요.',
    기본: '기운이 잔잔하게 흐르는 날이에요. 무리하지 않고 하루의 리듬을 지키면 좋은 소식이 와요.'
  };

  function buildDaily(today) {
    var ranked = rankZodiacs(today);
    var top = ranked.slice(0, 3).map(function (z) {
      var weights = buildNumberWeights([z.element], [generatorOf(z.element)], []);
      var nums = generateGame('daily:' + today.dateKey + ':' + z.branch, weights);
      return {
        branch: z.branch, zodiac: z.zodiac, emoji: z.emoji,
        element: z.element, elementHanja: z.elementHanja,
        mainKey: z.mainKey, mainTag: MAIN_TAGS[z.mainKey],
        tags: z.tags, score: z.score,
        numbers: nums,
        info: comboInfo(nums),
        luckyColor: EL_INFO[z.element].color,
        luckyHex: EL_INFO[z.element].hex,
        luckyDir: EL_INFO[z.element].dir,
        advice: MAIN_ADVICE[z.mainKey] + ' ' + EL_INFO[z.element].advice
      };
    });
    return { today: today, top: top };
  }

  /* ------------------------------------------------------------------------
     DOM rendering helpers
     ------------------------------------------------------------------------ */
  function ballClass(n) {
    return 'c' + (Math.min(5, Math.floor((n - 1) / 10) + 1));
  }
  function ballHtml(n, size) {
    return '<span class="ball ' + ballClass(n) + (size ? ' ' + size : '') + '">' + n + '</span>';
  }
  function ballsHtml(nums, size) {
    return nums.map(function (n) { return ballHtml(n, size); }).join('');
  }
  function elClass(el) { return 'el-' + EL_CLASS[el]; }

  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ------------------------------------------------------------------------
     Render: Today section
     ------------------------------------------------------------------------ */
  function renderToday() {
    var st = dailyState;
    var t = st.today;
    var day = t.day;
    var stemEl = STEM_EL[day.stem];
    var branchEl = BRANCH_EL[day.branch];

    var dateEl = $('#todayDate');
    if (dateEl) dateEl.textContent = koreanDateLabel(t.y, t.m, t.d, t.dow) + ' · 매일 자정(KST) 자동 갱신';

    $('#ganjiHanja').textContent = day.hanja;
    $('#ganjiKo').textContent = day.ko;
    $('#todayGanjiInline').textContent = day.hanja + '日';

    var chipZodiac = $('#todayZodiac');
    if (chipZodiac) chipZodiac.textContent = ZODIAC_EMOJI[day.branch] + ' ' + ZODIAC_K[day.branch] + '의 날';
    var chipLunar = $('#todayLunar');
    if (chipLunar) {
      if (t.lunar) chipLunar.textContent = '음력 ' + (t.lunar.intercalation ? '윤' : '') + t.lunar.month + '월 ' + t.lunar.day + '일';
      else chipLunar.textContent = '음력 변환 없음';
    }
    var chipMonth = $('#todayMonth');
    if (chipMonth) chipMonth.textContent = STEMS_H[t.yearPillar.stem] + BRANCHES_H[t.yearPillar.branch] + '년 · ' + STEMS_H[t.monthPillar.stem] + BRANCHES_H[t.monthPillar.branch] + '월';
    var desc = $('#ganjiDesc');
    if (desc) desc.textContent = '오늘은 ' + EL_INFO[stemEl].desc + '의 ' + stemEl + '(' + EL_HANJA[stemEl] + ') 천간과 ' + EL_INFO[branchEl].desc + '의 ' + branchEl + '(' + EL_HANJA[branchEl] + ') 지지가 만난 날이에요. ' + ganjiVibe(stemEl, branchEl);

    var cardsEl = $('#zodiacCards');
    cardsEl.innerHTML = st.top.map(function (z, i) {
      var extraTags = z.tags.filter(function (x) { return x !== '육합(六合)' && x !== '삼합(三合)'; }).slice(0, 2);
      return '' +
        '<article class="z-card rank-' + (i + 1) + '">' +
          '<span class="z-ribbon">TOP ' + (i + 1) + '</span>' +
          '<div class="z-head">' +
            '<div class="z-emoji" aria-hidden="true">' + z.emoji + '</div>' +
            '<div>' +
              '<h3 class="z-name">' + z.zodiac + '띠 <small>' + BRANCHES_H[z.branch] + ' · ' + z.element + '(' + z.elementHanja + ')</small></h3>' +
              '<div class="z-tags"><span class="z-tag">' + z.mainTag + '</span>' +
                extraTags.map(function (x) { return '<span class="z-tag">' + x + '</span>'; }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +
          '<p class="z-label">오늘의 추천 번호 · 행운 오행 ' + z.element + '(' + z.elementHanja + ') · 합계 ' + z.info.sum + ' · 홀짝 ' + z.info.odd + ':' + z.info.even + '</p>' +
          '<div class="z-numbers">' + ballsHtml(z.numbers) + '</div>' +
          '<div class="z-meta">' +
            '<div class="z-meta-item"><span>행운의 색</span><strong><i class="swatch" style="background:' + z.luckyHex + '"></i>' + z.luckyColor + '</strong></div>' +
            '<div class="z-meta-item"><span>행운의 방향</span><strong>' + z.luckyDir + '</strong></div>' +
          '</div>' +
          '<p class="z-advice">' + z.advice + '</p>' +
        '</article>';
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Personal saju result
     ------------------------------------------------------------------------ */
  function computeChemistry(saju, analysis, today) {
    var primary = analysis.primary;
    var tStemEl = STEM_EL[today.day.stem];
    var tBranchEl = BRANCH_EL[today.day.branch];
    var tEls = [tStemEl, tBranchEl];
    var lines = [];
    var score = 0;
    tEls.forEach(function (tEl, idx) {
      var where = idx === 0 ? '천간' : '지지';
      if (!primary.length) {
        lines.push('오늘 ' + where + '의 ' + tEl + '(' + EL_HANJA[tEl] + ') 기운이 균형 잡힌 내 사주에 활력을 더해요.');
        score += 1; return;
      }
      if (primary.indexOf(tEl) !== -1) {
        lines.push('오늘 ' + where + '의 ' + tEl + '(' + EL_HANJA[tEl] + ') 기운이 부족한 ' + tEl + '를 곧바로 채워주는 날이에요.');
        score += 2; return;
      }
      var feeds = primary.filter(function (p) { return generates(tEl, p); })[0];
      if (feeds) { lines.push('오늘 ' + where + '의 ' + tEl + ' 기운이 부족한 ' + feeds + '를 키워주는 상생 흐름이에요.'); score += 2; return; }
      var drains = primary.filter(function (p) { return generates(p, tEl); })[0];
      if (drains) { lines.push('부족한 ' + drains + ' 기운이 오늘 ' + tEl + '로 뻗어나가 — 내 장점이 겉으로 드러나기 쉬워요.'); score += 1; return; }
      var overcomes = primary.filter(function (p) { return controls(p, tEl); })[0];
      if (overcomes) { lines.push('부족한 ' + overcomes + ' 기운으로 오늘의 ' + tEl + ' 기운을 다스려 — 주도권을 잡기 좋아요.'); score += 1; return; }
      var pressed = primary.filter(function (p) { return controls(tEl, p); })[0];
      if (pressed) { lines.push('오늘 ' + where + '의 ' + tEl + ' 기운이 부족한 ' + pressed + '를 누르니, 충동적인 소비·결정은 한 번 더 생각해요.'); score -= 1; return; }
      lines.push('오늘 ' + where + '의 ' + tEl + ' 기운과 내 사주가 무난하게 흐르는 날이에요.');
    });

    // 내 일지 vs 오늘 일지
    var ub = saju.day.branch, tb = today.day.branch;
    var branchLine;
    if (LIUHE[ub] === tb) branchLine = '내 일지 ' + BRANCHES_H[ub] + '와 오늘 일지 ' + BRANCHES_H[tb] + '가 육합(六合) — 인연·소통운이 특히 밝아요.';
    else if ((ub + 6) % 12 === tb) branchLine = '내 일지 ' + BRANCHES_H[ub] + '와 오늘 일지 ' + BRANCHES_H[tb] + '가 충(沖) — 감정이 급해지거나 일정이 흔들리기 쉬우니 한 박자 쉬어가세요.';
    else if (ub === tb) branchLine = '내 일지와 오늘 일지가 같은 ' + BRANCHES_H[tb] + ' — 자기 뜻대로 밀고 나가기 좋은 날이에요.';
    else {
      var sameGroup = SANHE.some(function (g) { return g.indexOf(ub) !== -1 && g.indexOf(tb) !== -1; });
      branchLine = sameGroup
        ? '내 일지 ' + BRANCHES_H[ub] + '와 오늘 일지 ' + BRANCHES_H[tb] + '가 삼합(三合) — 뜻이 맞는 기회가 들어와요.'
        : '내 일지 ' + BRANCHES_H[ub] + '와 오늘 일지 ' + BRANCHES_H[tb] + '는 무난한 흐름이에요.';
    }

    var rating;
    if (score >= 4) rating = { label: '오늘 궁합 최고', cls: 'good', icon: '✨' };
    else if (score >= 2) rating = { label: '오늘 궁합 좋음', cls: 'good', icon: '🌤' };
    else if (score >= 0) rating = { label: '오늘 궁합 무난', cls: '', icon: '☁️' };
    else rating = { label: '오늘 궁합 주의', cls: 'warn', icon: '⚠️' };

    return { lines: lines, branchLine: branchLine, rating: rating, score: score };
  }

  function computePersonal(input, solar, nonce) {
    var today = dailyState.today;
    var saju = getSaju(solar.y, solar.m, solar.d, input.hourBranch);
    var counts = countElements(saju);
    var total = saju.hour ? 8 : 6;
    var analysis = analyzeElements(counts, total);
    var chemistry = computeChemistry(saju, analysis, today);
    var weights = buildNumberWeights(analysis.primary, analysis.secondary, analysis.excess);

    var base = solar.y + '-' + solar.m + '-' + solar.d + '|' + (input.hourBranch === null ? 'X' : input.hourBranch) + '|' + input.gender;
    var dailyNums = generateGame('p:' + base + ':' + today.dateKey + ':' + nonce, weights);
    var weekly = [];
    for (var i = 0; i < 5; i++) {
      weekly.push(generateGame('pw:' + base + ':' + today.weekKey + ':' + nonce + ':' + i, weights));
    }
    return {
      input: input, solar: solar, saju: saju, counts: counts, total: total,
      analysis: analysis, chemistry: chemistry, dailyNums: dailyNums, weekly: weekly, nonce: nonce
    };
  }

  function renderPersonal(state) {
    var wrap = $('#sajuResult');
    var saju = state.saju;
    var analysis = state.analysis;
    var counts = state.counts;
    var total = state.total;
    var today = dailyState.today;

    function pillarHtml(label, p) {
      if (!p) {
        return '<div class="pillar empty"><div class="pillar-label">' + label + '</div><div class="pillar-hanja">—</div><div class="pillar-ko">모름 · 제외</div><div class="pillar-el"><span class="el-dot">시주 없음</span></div></div>';
      }
      var se = STEM_EL[p.stem], be = BRANCH_EL[p.branch];
      return '<div class="pillar"><div class="pillar-label">' + label + '</div><div class="pillar-hanja">' + p.hanja + '</div><div class="pillar-ko">' + p.ko + '</div>' +
        '<div class="pillar-el"><span class="el-dot ' + elClass(se) + '">' + se + '</span><span class="el-dot ' + elClass(be) + '">' + be + '</span></div></div>';
    }

    var pillarsHtml =
      pillarHtml('년주 年柱', saju.year) +
      pillarHtml('월주 月柱', saju.month) +
      pillarHtml('일주 日柱', saju.day) +
      pillarHtml('시주 時柱', saju.hour);

    var maxCount = Math.max.apply(null, ELS.map(function (e) { return counts[e]; })) || 1;
    var barsHtml = ELS.map(function (e) {
      var c = counts[e];
      var weak = analysis.primary.indexOf(e) !== -1;
      var pct = Math.round((c / total) * 100);
      var width = Math.max(4, Math.round((c / maxCount) * 100));
      return '<div class="el-row' + (weak ? ' weak' : '') + '">' +
        '<span class="el-name ' + elClass(e) + '">' + e + ' ' + EL_HANJA[e] + '</span>' +
        '<div class="el-track"><div class="el-fill ' + EL_CLASS[e] + '" style="width:' + width + '%"></div></div>' +
        '<span class="el-count">' + c + '개 · ' + pct + '%</span>' +
        '</div>';
    }).join('');

    var primaryText = analysis.primary.length
      ? analysis.primary.map(function (e) { return e + '(' + EL_HANJA[e] + ')'; }).join(' · ')
      : '없음 (오행 균형)';
    var primaryNums = analysis.primary.length
      ? analysis.primary.map(function (e) { return e + ' ' + EL_NUMBERS[e].join('·'); }).join(' / ')
      : '골고루 균등 가중';

    var deficiencyNote = analysis.primary.length
      ? '가장 적은 <strong>' + primaryText + '</strong> 기운이 지금 나에게 필요한 보완 오행(용신 후보)이에요. 끝수가 ' + primaryNums + '인 번호에 가장 큰 가중치를 줬어요.'
      : '다섯 오행이 고르게 균형을 이뤄 부족한 기운이 없어요. 모든 오행을 골고루 가중했어요.';
    var secondaryNote = analysis.secondary.length
      ? ' 이어서 ' + analysis.secondary.map(function (e) { return e + '(' + EL_HANJA[e] + ')'; }).join(' · ') + '도 평균보다 적어 보조 가중했어요.'
      : '';
    var excessNote = analysis.excess.length
      ? ' 넘치는 ' + analysis.excess.map(function (e) { return e + '(' + EL_HANJA[e] + ')'; }).join(' · ') + '은 가중을 살짝 낮췄어요.'
      : '';

    var elTags = analysis.primary.map(function (e) { return '<span class="badge">부족 오행 · ' + e + ' ' + EL_HANJA[e] + '</span>'; }).join('');
    if (analysis.secondary.length) elTags += analysis.secondary.map(function (e) { return '<span class="badge">보조 · ' + e + ' ' + EL_HANJA[e] + '</span>'; }).join('');

    var birthLine;
    if (state.input.cal === 'lunar') {
      birthLine = '음력 ' + state.input.y + '.' + pad2(state.input.m) + '.' + pad2(state.input.d) + (state.input.isLeap ? ' (윤달)' : '') + ' → 양력 ' + state.solar.y + '.' + pad2(state.solar.m) + '.' + pad2(state.solar.d);
    } else {
      birthLine = '양력 ' + state.solar.y + '.' + pad2(state.solar.m) + '.' + pad2(state.solar.d);
    }
    birthLine += ' · ' + (state.input.hourBranch === null ? '시간 모름(3주 계산)' : BRANCHES_K[state.input.hourBranch] + '시(' + BRANCHES_H[state.input.hourBranch] + '時)') + ' · ' + (state.input.gender === 'male' ? '남성' : '여성');

    var chem = state.chemistry;
    var chemLines = chem.lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') + '<p>' + chem.branchLine + '</p>';

    var dailyInfo = comboInfo(state.dailyNums);
    var weeklyHtml = state.weekly.map(function (nums, i) {
      var info = comboInfo(nums);
      return '<div class="weekly-item">' +
        '<span class="weekly-label">' + String.fromCharCode(65 + i) + ' 게임</span>' +
        '<span class="ball-row">' + ballsHtml(nums, 'sm') + '</span>' +
        '<span class="weekly-meta">합 ' + info.sum + ' · 홀짝 ' + info.odd + ':' + info.even + ' · ' + info.segs + '구간</span>' +
        '</div>';
    }).join('');

    wrap.innerHTML = '' +
      '<section class="result-block">' +
        '<div class="result-head"><h3>🔮 내 사주팔자 · ' + state.saju.day.hanja + '일생</h3><span class="sub">' + birthLine + '</span></div>' +
        '<div class="pillars">' + pillarsHtml + '</div>' +
        '<p class="ilgan-line"><strong>일간(나) · ' + ILGAN_DESC[saju.day.stem] + '</strong></p>' +
      '</section>' +

      '<section class="result-block">' +
        '<div class="result-head"><h3>오행(五行) 분포</h3><span class="sub">' + total + '글자 기준 · 목·화·토·금·수</span></div>' +
        '<div class="insight-grid">' +
          '<div class="insight-card">' +
            '<div class="el-chart">' + barsHtml + '</div>' +
          '</div>' +
          '<div class="insight-card">' +
            '<div class="badge-row">' + elTags + '</div>' +
            '<h4>부족한 오행(용신 후보)</h4>' +
            '<p>' + deficiencyNote + secondaryNote + excessNote + '</p>' +
            '<p>오행은 끝수로 번호에 매핑해요 — 수 1·6 / 화 2·7 / 목 3·8 / 금 4·9 / 토 5·0.</p>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="result-block">' +
        '<div class="result-head"><h3>오늘 일진 ' + today.day.hanja + '日과의 궁합</h3><span class="sub">' + koreanDateLabel(today.y, today.m, today.d, today.dow) + '</span></div>' +
        '<div class="insight-card">' +
          '<div class="badge-row"><span class="badge ' + chem.rating.cls + '">' + chem.rating.icon + ' ' + chem.rating.label + '</span><span class="badge">오늘 일진 ' + today.day.hanja + ' · ' + ZODIAC_K[today.day.branch] + '의 날</span></div>' +
          chemLines +
        '</div>' +
      '</section>' +

      '<section class="result-block">' +
        '<div class="result-head"><h3>💎 추천 번호</h3><span class="sub">사주 오행 가중 + 1~' + DATA.updatedRound + '회 통계 필터 통과 조합</span></div>' +
        '<div class="games-grid">' +
          '<div class="game-card">' +
            '<div class="game-title"><h4>오늘의 픽 · 1게임</h4><span class="when">' + today.m + '/' + today.d + ' (' + WEEKDAYS_KO[today.dow] + ') 기준</span></div>' +
            '<div class="ball-row">' + ballsHtml(state.dailyNums, 'lg') + '</div>' +
            '<p class="game-foot">합계 ' + dailyInfo.sum + ' · 홀:짝 ' + dailyInfo.odd + ':' + dailyInfo.even + ' · 고:저 ' + dailyInfo.low + ':' + dailyInfo.high + ' · ' + dailyInfo.segs + '구간</p>' +
          '</div>' +
          '<div class="game-card weekly">' +
            '<div class="game-title"><h4>이번 주 추천 · 5게임</h4><span class="when">' + today.weekRange + ' · ' + today.weekKey + '</span></div>' +
            '<div class="weekly-list">' + weeklyHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="micro-note">같은 생년월일·시간·성별이면 오늘 하루 동안 같은 번호가 나와요. “다시 뽑기”를 누르면 새 조합으로 바뀝니다.</p>' +
        '<div class="result-actions" style="margin-top:16px">' +
          '<button type="button" class="btn btn-ghost" data-action="reroll">🎲 다시 뽑기</button>' +
          '<button type="button" class="btn btn-gold" data-action="save">🖼 결과 카드 저장</button>' +
          '<button type="button" class="btn btn-ghost" data-action="share">📤 공유하기</button>' +
        '</div>' +
        '<p class="micro-note">시주는 12시진 기준 간이 계산이에요. 23시대(야자시) 출생은 다음 날 일진으로 보는 학파도 있고, 절기 경계일은 하루 정도 차이가 날 수 있어요.</p>' +
      '</section>';

    wrap.hidden = false;
  }

  /* ------------------------------------------------------------------------
     Stats section
     ------------------------------------------------------------------------ */
  function renderStats() {
    var s = DATA.stats;
    var n = DATA.totalDraws;
    var cards = [
      { v: n.toLocaleString('ko-KR'), u: '회', l: '누적 추첨', d: '제1회 ~ 제' + DATA.updatedRound + '회' },
      { v: s.seg34.toFixed(1), u: '%', l: '3~4구간 분포', d: '5구간 중 3~4개만 채운 조합' },
      { v: s.odd24.toFixed(1), u: '%', l: '홀:짝 2:4 ~ 4:2', d: '한쪽으로 치우친 5:1·6:0 제외' },
      { v: s.low24.toFixed(1), u: '%', l: '고:저 2:4 ~ 4:2', d: '저 1~22 / 고 23~45' },
      { v: s.sum100.toFixed(1), u: '%', l: '총합 100~175', d: '평균 ' + s.avgSum + ' · 가운데 50%는 117~160' },
      { v: s.no3consec.toFixed(1), u: '%', l: '3연번 미포함', d: '연속 3개 이상 번호 제외' }
    ];
    var grid = $('#statGrid');
    if (grid) grid.innerHTML = cards.map(function (c) {
      return '<div class="stat-card"><div class="stat-value">' + c.v + '<small>' + c.u + '</small></div><div class="stat-label">' + c.l + '</div><div class="stat-desc">' + c.d + '</div></div>';
    }).join('');

    var topList = $('#topList');
    if (topList) topList.innerHTML = DATA.top.map(function (x) {
      return '<li>' + ballHtml(x.n, 'sm') + '<b>' + x.c + '회</b><span>최근 제' + DATA.lastSeen[x.n - 1] + '회</span></li>';
    }).join('');
    var bottomList = $('#bottomList');
    if (bottomList) bottomList.innerHTML = DATA.bottom.map(function (x) {
      return '<li>' + ballHtml(x.n, 'sm') + '<b>' + x.c + '회</b><span>최근 제' + DATA.lastSeen[x.n - 1] + '회</span></li>';
    }).join('');

    var recentEl = $('#recentList');
    if (recentEl) recentEl.innerHTML = DATA.recent.slice().reverse().map(function (r) {
      var d = r.date;
      return '<li class="recent-item">' +
        '<span class="recent-round">제' + r.drwNo + '회<small>' + d + '</small></span>' +
        '<span class="ball-row">' + ballsHtml(r.numbers, 'sm') + '<span class="recent-plus">+</span>' + ballHtml(r.bonus, 'sm') + '</span>' +
        '</li>';
    }).join('');

    var basis = $('#recentBasis');
    if (basis) basis.textContent = '제' + DATA.updatedRound + '회 · ' + DATA.updatedDate;
  }

  /* ------------------------------------------------------------------------
     Canvas result card (1080 × 1920 PNG, Instagram Story / KakaoTalk)
     ------------------------------------------------------------------------ */
  var CARD = {
    W: 1080, H: 1920,
    bg1: '#060A1E', bg2: '#101A45', bg3: '#080D24',
    gold: '#E8C37A', goldBright: '#F6DCA8', cream: '#F7F1E6', text: '#EEF1FB',
    muted: '#9EA9CB', dim: '#6F7BA3', line: 'rgba(232,195,122,0.30)'
  };
  var BALL_COLORS = {
    c1: ['#FFEA94', '#F2B80C', '#A97806', '#3b2a00'],
    c2: ['#B6E9FF', '#2F9EE0', '#145C8F', '#ffffff'],
    c3: ['#FFB9B2', '#EF5C52', '#9E241E', '#ffffff'],
    c4: ['#D9DEEA', '#6D7688', '#2A303E', '#ffffff'],
    c5: ['#DDF79A', '#7CBC2E', '#3E7019', '#ffffff']
  };

  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawBall(ctx, cx, cy, r, n) {
    var cols = BALL_COLORS[ballClass(n)];
    var g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.36, r * 0.08, cx, cy, r * 1.05);
    g.addColorStop(0, cols[0]);
    g.addColorStop(0.58, cols[1]);
    g.addColorStop(1, cols[2]);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = r * 0.35;
    ctx.shadowOffsetY = r * 0.16;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    // glossy highlight
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.3, cy - r * 0.42, r * 0.32, r * 0.18, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fill();
    ctx.restore();
    // number
    ctx.fillStyle = cols[3];
    ctx.font = '800 ' + Math.round(r * 0.86) + 'px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), cx, cy + r * 0.06);
  }

  function wrapTextLines(ctx, text, maxWidth) {
    var lines = [];
    var line = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === '\n') { lines.push(line); line = ''; continue; }
      var test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = ch === ' ' ? '' : ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawWrapped(ctx, text, x, y, maxWidth, lineHeight, align) {
    var lines = wrapTextLines(ctx, text, maxWidth);
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'top';
    lines.forEach(function (l, i) { ctx.fillText(l, x, y + i * lineHeight); });
    return lines.length;
  }

  function drawCardBackground(ctx) {
    var W = CARD.W, H = CARD.H;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, CARD.bg1);
    g.addColorStop(0.42, CARD.bg2);
    g.addColorStop(1, CARD.bg3);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // gold ambient glow (top-right) & blue glow (left)
    var rg = ctx.createRadialGradient(900, 120, 20, 900, 120, 620);
    rg.addColorStop(0, 'rgba(232,195,122,0.28)');
    rg.addColorStop(1, 'rgba(232,195,122,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
    var bg = ctx.createRadialGradient(80, 760, 20, 80, 760, 560);
    bg.addColorStop(0, 'rgba(73,99,226,0.26)');
    bg.addColorStop(1, 'rgba(73,99,226,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // star dots
    var seed = 1234567;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 90; i++) {
      var sx = rnd() * W, sy = rnd() * H, sr = rnd() * 2.2 + 0.6;
      ctx.globalAlpha = 0.18 + rnd() * 0.35;
      ctx.fillStyle = i % 4 === 0 ? CARD.goldBright : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // frame
    roundRectPath(ctx, 42, 42, W - 84, H - 84, 46);
    ctx.strokeStyle = CARD.line;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    roundRectPath(ctx, 56, 56, W - 112, H - 112, 36);
    ctx.strokeStyle = 'rgba(232,195,122,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function drawCardHeader(ctx, title, subtitle) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = CARD.gold;
    ctx.font = '800 30px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText('✦  LUCKY PICK TODAY  ✦', CARD.W / 2, 116);

    ctx.fillStyle = 'rgba(158,169,203,0.9)';
    ctx.font = '600 26px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText('오늘의 사주로또', CARD.W / 2, 156);

    ctx.fillStyle = CARD.goldBright;
    ctx.font = '800 74px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText(title, CARD.W / 2, 240);

    if (subtitle) {
      ctx.fillStyle = CARD.cream;
      ctx.font = '600 32px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(subtitle, CARD.W / 2, 310);
    }

    // ornament divider
    var y = 356;
    var lg = ctx.createLinearGradient(120, y, 540, y);
    lg.addColorStop(0, 'rgba(232,195,122,0)');
    lg.addColorStop(1, 'rgba(232,195,122,0.8)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(120, y); ctx.lineTo(505, y); ctx.stroke();
    var rg = ctx.createLinearGradient(540, y, 960, y);
    rg.addColorStop(0, 'rgba(232,195,122,0.8)');
    rg.addColorStop(1, 'rgba(232,195,122,0)');
    ctx.strokeStyle = rg;
    ctx.beginPath(); ctx.moveTo(575, y); ctx.lineTo(960, y); ctx.stroke();
    ctx.save();
    ctx.translate(540, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = CARD.gold;
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
  }

  function drawCardFooter(ctx) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(158,169,203,0.85)';
    ctx.font = '600 25px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText('매일 자정(KST) 새로 열리는 오늘의 픽 · 사주 오행 번호', CARD.W / 2, 1716);

    ctx.fillStyle = 'rgba(246,220,168,0.9)';
    ctx.font = '700 25px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText('koreaunpacked.github.io/luckypick-today', CARD.W / 2, 1756);

    ctx.fillStyle = 'rgba(158,169,203,0.78)';
    ctx.font = '500 22px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText('본 서비스는 사주 오행 풀이와 역대 당첨번호 통계에 기반한 재미·참고용 번호 생성 도구입니다.', CARD.W / 2, 1812);
    ctx.fillText('복권 판매·대행이나 당첨 보장을 하지 않습니다.', CARD.W / 2, 1846);
  }

  function drawDailyCard(ctx) {
    var t = dailyState.today;
    drawCardBackground(ctx);
    drawCardHeader(ctx, '오늘의 대박 띠 TOP 3', t.y + '. ' + pad2(t.m) + '. ' + pad2(t.d) + '. (' + WEEKDAYS_KO[t.dow] + ') · ' + t.day.hanja + '日 · ' + ZODIAC_K[t.day.branch] + '의 날');

    var x = 76, w = 928, h = 372, gap = 24, y0 = 404;
    dailyState.top.forEach(function (z, i) {
      var y = y0 + i * (h + gap);
      roundRectPath(ctx, x, y, w, h, 30);
      ctx.fillStyle = i === 0 ? 'rgba(232,195,122,0.11)' : 'rgba(255,255,255,0.045)';
      ctx.fill();
      ctx.strokeStyle = i === 0 ? 'rgba(246,220,168,0.6)' : 'rgba(232,195,122,0.2)';
      ctx.lineWidth = i === 0 ? 3 : 2;
      ctx.stroke();

      // rank
      ctx.fillStyle = CARD.gold;
      ctx.font = '800 28px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('TOP ' + (i + 1), x + 34, y + 54);

      // emoji + name
      ctx.font = '64px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(z.emoji, x + 74, y + 132);

      ctx.fillStyle = CARD.cream;
      ctx.font = '800 46px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(z.zodiac + '띠', x + 34, y + 216);

      ctx.fillStyle = CARD.muted;
      ctx.font = '600 25px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(BRANCHES_H[z.branch] + ' · ' + z.element + '(' + z.elementHanja + ') · 합 ' + z.info.sum, x + 34, y + 262);

      // relation pill
      ctx.fillStyle = 'rgba(232,195,122,0.16)';
      var pillText = z.mainTag;
      ctx.font = '700 24px "Pretendard Variable", Pretendard, sans-serif';
      var tw = ctx.measureText(pillText).width;
      roundRectPath(ctx, x + 34, y + 294, tw + 36, 44, 22);
      ctx.fill();
      ctx.fillStyle = CARD.goldBright;
      ctx.fillText(pillText, x + 52, y + 316);

      // balls row (right)
      var bx = 452, by = y + 104;
      for (var k = 0; k < z.numbers.length; k++) drawBall(ctx, bx + k * 94, by, 40, z.numbers[k]);

      // lucky color / dir
      ctx.fillStyle = CARD.goldBright;
      ctx.font = '700 26px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText('행운의 색 ' + z.luckyColor + '  ·  방향 ' + z.luckyDir, bx - 20, y + 182);

      // advice
      ctx.fillStyle = CARD.muted;
      ctx.font = '500 25px "Pretendard Variable", Pretendard, sans-serif';
      drawWrapped(ctx, z.advice, bx - 20, y + 218, 520, 37, 'left');
    });

    drawCardFooter(ctx);
  }

  function drawPersonalCard(ctx) {
    var st = personalState;
    var t = dailyState.today;
    var saju = st.saju;
    var counts = st.counts, total = st.total, analysis = st.analysis;

    drawCardBackground(ctx);
    drawCardHeader(ctx, '내 사주 번호', t.y + '. ' + pad2(t.m) + '. ' + pad2(t.d) + '. (' + WEEKDAYS_KO[t.dow] + ') · ' + t.day.hanja + '日');

    // pillars
    var px = 76, pw = 214, pgap = 22, py = 392, ph = 164;
    var pillarDefs = [
      { label: '년주', p: saju.year },
      { label: '월주', p: saju.month },
      { label: '일주', p: saju.day },
      { label: '시주', p: saju.hour }
    ];
    pillarDefs.forEach(function (def, i) {
      var x = px + i * (pw + pgap);
      roundRectPath(ctx, x, py, pw, ph, 22);
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(232,195,122,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = CARD.dim;
      ctx.font = '700 22px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(def.label, x + pw / 2, py + 30);
      if (def.p) {
        ctx.fillStyle = CARD.goldBright;
        ctx.font = '800 54px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText(def.p.hanja, x + pw / 2, py + 82);
        ctx.fillStyle = CARD.muted;
        ctx.font = '600 23px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText(STEM_EL[def.p.stem] + ' · ' + BRANCH_EL[def.p.branch], x + pw / 2, py + 132);
      } else {
        ctx.fillStyle = CARD.dim;
        ctx.font = '700 40px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText('—', x + pw / 2, py + 84);
        ctx.font = '600 22px "Pretendard Variable", Pretendard, sans-serif';
        ctx.fillText('시간 모름', x + pw / 2, py + 132);
      }
    });

    // element bars
    var by = 590;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = CARD.cream;
    ctx.font = '800 30px "Pretendard Variable", Pretendard, sans-serif';
    var defText = analysis.primary.length ? '부족한 오행: ' + analysis.primary.join(' · ') : '오행 균형';
    ctx.fillText('오행 분포', px, by);
    ctx.fillStyle = CARD.gold;
    ctx.font = '700 26px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText(defText, px + 170, by + 2);

    var maxCount = Math.max.apply(null, ELS.map(function (e) { return counts[e]; })) || 1;
    var barColors = { 목: '#5BC49A', 화: '#F0716B', 토: '#E3B04B', 금: '#C9D2E0', 수: '#6C9BFF' };
    var rowY = 642;
    ELS.forEach(function (e) {
      var c = counts[e];
      ctx.fillStyle = CARD.muted;
      ctx.font = '700 25px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(e + ' ' + EL_HANJA[e], px, rowY);
      roundRectPath(ctx, px + 92, rowY - 12, 660, 24, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fill();
      var fw = Math.max(14, Math.round((c / maxCount) * 660));
      roundRectPath(ctx, px + 92, rowY - 12, fw, 24, 12);
      ctx.fillStyle = barColors[e];
      ctx.fill();
      ctx.fillStyle = CARD.cream;
      ctx.font = '600 24px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(c + '개 · ' + Math.round((c / total) * 100) + '%', 1004, rowY);
      rowY += 44;
    });

    // today's pick
    var gy = 884, gh = 270;
    roundRectPath(ctx, px, gy, 928, gh, 30);
    ctx.fillStyle = 'rgba(232,195,122,0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,220,168,0.5)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = CARD.goldBright;
    ctx.font = '800 30px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText('오늘의 픽 · 1게임', px + 34, gy + 42);
    ctx.fillStyle = CARD.muted;
    ctx.font = '600 24px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(t.m + '/' + t.d + ' (' + WEEKDAYS_KO[t.dow] + ') 기준', px + 928 - 34, gy + 42);
    for (var k = 0; k < st.dailyNums.length; k++) drawBall(ctx, 188 + k * 140, gy + 142, 56, st.dailyNums[k]);
    var dinfo = comboInfo(st.dailyNums);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = CARD.muted;
    ctx.font = '600 25px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText('합계 ' + dinfo.sum + ' · 홀:짝 ' + dinfo.odd + ':' + dinfo.even + ' · 고:저 ' + dinfo.low + ':' + dinfo.high + ' · ' + dinfo.segs + '구간', px + 464, gy + 232);

    // weekly 5 games
    var wy = 1196;
    ctx.textAlign = 'left';
    ctx.fillStyle = CARD.goldBright;
    ctx.font = '800 30px "Pretendard Variable", Pretendard, sans-serif';
    ctx.fillText('이번 주 추천 · 5게임', px, wy);
    ctx.fillStyle = CARD.muted;
    ctx.font = '600 24px "Pretendard Variable", Pretendard, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(t.weekRange + ' · ' + t.weekKey, 1004, wy);

    st.weekly.forEach(function (nums, i) {
      var ry = wy + 58 + i * 72;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = CARD.gold;
      ctx.font = '800 28px "Pretendard Variable", Pretendard, sans-serif';
      ctx.fillText(String.fromCharCode(65 + i), px + 14, ry);
      for (var j = 0; j < nums.length; j++) drawBall(ctx, px + 120 + j * 70, ry, 28, nums[j]);
      var info = comboInfo(nums);
      ctx.fillStyle = CARD.muted;
      ctx.font = '600 23px "Pretendard Variable", Pretendard, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('합 ' + info.sum + ' · 홀짝 ' + info.odd + ':' + info.even, 1004, ry);
    });

    drawCardFooter(ctx);
  }

  function makeShareCard(mode) {
    return new Promise(function (resolve, reject) {
      var ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
      var loads = [];
      if (document.fonts && document.fonts.load) {
        ['500 25px "Pretendard Variable"', '600 25px "Pretendard Variable"', '700 25px "Pretendard Variable"', '800 50px "Pretendard Variable"'].forEach(function (f) {
          try { loads.push(document.fonts.load(f, '오늘의 사주로또 0123456789')); } catch (e) {}
        });
      }
      Promise.all([ready].concat(loads)).then(function () {
        try {
          var canvas = document.createElement('canvas');
          canvas.width = CARD.W;
          canvas.height = CARD.H;
          var ctx = canvas.getContext('2d');
          if (mode === 'personal') drawPersonalCard(ctx);
          else drawDailyCard(ctx);
          canvas.toBlob(function (blob) {
            if (blob) resolve(blob);
            else reject(new Error('blob'));
          }, 'image/png');
        } catch (err) { reject(err); }
      }).catch(reject);
    });
  }

  function cardFileName(mode) {
    return 'luckypick-today-' + (mode === 'personal' ? 'saju' : 'daily') + '-' + dailyState.today.dateKey + '.png';
  }

  function shareText(mode) {
    var t = dailyState.today;
    if (mode === 'personal' && personalState) {
      return '내 사주 오행으로 뽑은 로또 번호 🔮 ' + t.m + '월 ' + t.d + '일 오늘의 픽 ' + personalState.dailyNums.join(', ') + ' · LuckyPick Today';
    }
    return '오늘(' + t.m + '월 ' + t.d + '일 ' + t.day.hanja + '日)의 대박 띠 TOP 3: ' +
      dailyState.top.map(function (z) { return z.zodiac + '띠(' + z.numbers.join(', ') + ')'; }).join(' / ') +
      ' 🔮 LuckyPick Today';
  }

  function downloadCard(mode) {
    toast('결과 카드를 만드는 중…');
    return makeShareCard(mode).then(function (blob) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = cardFileName(mode);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      toast('결과 카드 이미지를 저장했어요 🖼');
    }).catch(function () {
      toast('카드 생성에 실패했어요. 다시 시도해 주세요.');
    });
  }

  function shareCard(mode) {
    toast('공유 카드를 만드는 중…');
    return makeShareCard(mode).then(function (blob) {
      var file = new File([blob], cardFileName(mode), { type: 'image/png' });
      var text = shareText(mode);
      var url = location.href.split('#')[0];
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ title: 'LuckyPick Today — 오늘의 사주로또', text: text, files: [file] }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          return copyFallback(text + ' ' + url, mode);
        });
      }
      if (navigator.share) {
        return navigator.share({ title: 'LuckyPick Today — 오늘의 사주로또', text: text, url: url }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          return copyFallback(text + ' ' + url, mode);
        });
      }
      return copyFallback(text + ' ' + url, mode);
    }).catch(function () {
      toast('공유에 실패했어요. 카드 저장을 이용해 주세요.');
    });
  }

  function copyFallback(str, mode) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(str).then(function () {
        toast('공유 문구와 링크를 복사했어요 📋');
      }).catch(function () {
        toast('카드를 저장한 뒤 공유해 주세요 📤');
        return downloadCard(mode);
      });
    }
    toast('카드를 저장한 뒤 공유해 주세요 📤');
    return downloadCard(mode);
  }

  /* ------------------------------------------------------------------------
     Form handling
     ------------------------------------------------------------------------ */
  var STORAGE_KEY = 'luckypick-today:last-input:v1';
  var lastInput = null;

  function showFormError(msg) {
    var el = $('#formError');
    if (!el) return;
    if (!msg) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false;
    el.textContent = msg;
  }

  function syncCalendarUI() {
    var cal = ($('input[name="cal"]:checked') || {}).value || 'solar';
    var birthLabel = $('#birthLabel');
    var leapWrap = $('#leapWrap');
    if (birthLabel) birthLabel.textContent = cal === 'lunar' ? '생년월일 (음력)' : '생년월일 (양력)';
    if (leapWrap) leapWrap.hidden = cal !== 'lunar';
    if (cal !== 'lunar') {
      var lc = $('#isLeap');
      if (lc) lc.checked = false;
    }
  }

  function saveInputs(input) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(input)); } catch (e) {}
  }
  function restoreInputs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (!saved || !saved.dateStr) return;
      var calRadio = $('input[name="cal"][value="' + (saved.cal === 'lunar' ? 'lunar' : 'solar') + '"]');
      if (calRadio) calRadio.checked = true;
      var bd = $('#birthDate');
      if (bd) bd.value = saved.dateStr;
      var leap = $('#isLeap');
      if (leap) leap.checked = !!saved.isLeap;
      var bh = $('#birthHour');
      if (bh && saved.hourValue !== undefined) bh.value = saved.hourValue;
      if (saved.gender) {
        var g = $('input[name="gender"][value="' + saved.gender + '"]');
        if (g) g.checked = true;
      }
      syncCalendarUI();
    } catch (e) {}
  }

  function handleSubmit(ev) {
    if (ev) ev.preventDefault();
    showFormError('');
    var form = $('#sajuForm');
    var cal = ($('input[name="cal"]:checked') || {}).value || 'solar';
    var dateStr = ($('#birthDate') || {}).value || '';
    var gender = ($('input[name="gender"]:checked') || {}).value || '';
    var hourValue = ($('#birthHour') || {}).value || 'unknown';
    var isLeap = !!($('#isLeap') && $('#isLeap').checked && cal === 'lunar');

    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      showFormError('생년월일을 선택해 주세요.');
      return;
    }
    var parts = dateStr.split('-').map(Number);
    var y = parts[0], m = parts[1], d = parts[2];
    if (y < 1900 || y > 2026) {
      showFormError('생년월일은 1900년~2026년 사이로 선택해 주세요.');
      return;
    }
    if (!gender) {
      showFormError('성별을 선택해 주세요. (전통 명리의 음양 참고와 번호 추첨에 반영됩니다)');
      return;
    }

    var solar = { y: y, m: m, d: d };
    if (cal === 'lunar') {
      var conv = lunarToSolar(y, m, d, isLeap);
      if (!conv) {
        showFormError('선택한 음력 날짜' + (isLeap ? ' (윤달)' : '') + '가 없거나 변환 범위를 벗어났어요. 음력 생일을 다시 확인해 주세요.');
        return;
      }
      solar = conv;
    }

    var hourBranch = hourValue === 'unknown' ? null : parseInt(hourValue, 10);
    if (hourBranch !== null && (isNaN(hourBranch) || hourBranch < 0 || hourBranch > 11)) hourBranch = null;

    var input = {
      cal: cal, dateStr: dateStr, y: y, m: m, d: d, isLeap: isLeap,
      hourValue: hourValue, hourBranch: hourBranch, gender: gender
    };
    lastInput = input;
    saveInputs(input);

    personalNonce = 0;
    personalState = computePersonal(input, solar, personalNonce);
    renderPersonal(personalState);

    var resultEl = $('#sajuResult');
    if (resultEl && resultEl.scrollIntoView) {
      resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  var personalNonce = 0;

  function rerollPersonal() {
    if (!lastInput || !personalState) return;
    personalNonce += 1;
    personalState = computePersonal(lastInput, personalState.solar, personalNonce);
    renderPersonal(personalState);
    toast('새 조합으로 다시 뽑았어요 🎲');
    var resultEl = $('#sajuResult');
    if (resultEl && resultEl.scrollIntoView) resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  var dailyState = null;
  var personalState = null;

  function bindEvents() {
    var form = $('#sajuForm');
    if (form) form.addEventListener('submit', handleSubmit);

    $$('input[name="cal"]').forEach(function (r) { r.addEventListener('change', syncCalendarUI); });

    var saveBtn = $('#dailySaveBtn');
    if (saveBtn) saveBtn.addEventListener('click', function () { downloadCard('daily'); });
    var shareBtn = $('#dailyShareBtn');
    if (shareBtn) shareBtn.addEventListener('click', function () { shareCard('daily'); });

    var resultEl = $('#sajuResult');
    if (resultEl) {
      resultEl.addEventListener('click', function (ev) {
        var btn = ev.target.closest ? ev.target.closest('[data-action]') : null;
        if (!btn) return;
        var act = btn.getAttribute('data-action');
        if (act === 'reroll') rerollPersonal();
        else if (act === 'save') downloadCard('personal');
        else if (act === 'share') shareCard('personal');
      });
    }
  }

  function init() {
    dailyState = buildDaily(getTodayInfo(new Date()));
    renderToday();
    renderStats();
    syncCalendarUI();
    restoreInputs();
    bindEvents();

    var fy = $('#footerYear');
    if (fy) fy.textContent = String(dailyState.today.y);

    // 자정을 넘겨 다시 돌아온 경우, 오늘의 픽을 새 날짜로 자동 갱신
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') return;
      var fresh = getTodayInfo(new Date());
      if (fresh.dateKey !== dailyState.today.dateKey) {
        dailyState = buildDaily(fresh);
        renderToday();
        if (lastInput && personalState) {
          personalNonce = 0;
          personalState = computePersonal(lastInput, personalState.solar, personalNonce);
          renderPersonal(personalState);
        }
      }
    });

    // 디버그·검증용 (읽기 전용 API)
    window.LP = {
      dayIndexOf: dayIndexOf,
      getSaju: getSaju,
      getTodayInfo: getTodayInfo,
      buildDaily: buildDaily,
      computePersonal: computePersonal,
      generateGame: generateGame,
      passesFilters: passesFilters,
      comboInfo: comboInfo,
      elementOfNumber: elementOfNumber,
      analyzeElements: analyzeElements,
      lunarToSolar: lunarToSolar,
      solarToLunar: solarToLunar,
      weightFor: buildNumberWeights,
      get dailyState() { return dailyState; },
      get personalState() { return personalState; }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
