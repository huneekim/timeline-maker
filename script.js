/**
 * Character Timeline Maker - Main Application Architecture
 */

// --- Constants & Configurations ---
const STORAGE_KEY = "character_timeline_v1";

const FONT_CATALOG = {
  head: {
    "sans-serif": [
      "Pretendard",
      "Montserrat",
      "Fjalla One",
      "Lexend",
      "Michroma",
      "Economica",
      "Goldman",
      "Bruno Ace SC",
      "Bruno Ace",
      "Changa One",
      "Big Shoulders Stencil",
      "Julius Sans One",
      "Asul",
      "Montenegrin Gothic One",
      "Six Caps",
      "Boldonse",
      "Fugaz One",
      "Bagel Fat One",
    ],
    serif: [
      "Chiron Sung HK",
      "Song Myung",
      "Grandiflora One",
      "Diphylleia",
      "Hahmlet",
      "Instrument Serif",
      "Cormorant Garamond",
      "Newsreader",
      "DM Serif Display",
      "Bodoni Moda",
      "Slabo 27px",
      "Wittgenstein",
      "Gravitas One",
      "Patua One",
      "Special Elite",
      "Asset",
    ],
    handwritten: [
      "Monsieur La Doulaise",
      "Ballet",
      "Mrs Saint Delafield",
      "League Script",
      "WindSong",
      "Meddon",
      "Aguafina Script",
    ],
    blackletter: ["UnifrakturMaguntia"],
    fancy: [
      "BioRhyme",
      "Carter One",
      "Rubik Dirt",
      "Rubik Distressed",
      "Rubik Beastly",
      "Rubik Marker Hatch",
      "Rubik Puddles",
      "Smokum",
      "BioRhyme Expanded",
      "Cherry Bomb One",
      "Snowburst One",
      "Oi",
    ],
  },
  body: {
    "sans-serif": [
      "Pretendard",
      "Orbit",
      "Gowun Dodum",
      "Gothic A1",
    ],
    serif: [
      "Chiron Sung HK",
      "Gowun Batang",
      "Hahmlet",
      "Nanum Myeongjo",
    ],
    typing: [
      "Nanum Brush Script",
      "Black And White Picture",
    ],
    monospace: ["D2Coding", "JetBrains Mono", "Fira Code"],
  },
};
// 글꼴 목록은 abc 순으로 정렬하고, 계열을 바꿀 때 선택되는 기본 폰트는 따로 지정
Object.values(FONT_CATALOG).forEach((group) =>
  Object.values(group).forEach((list) =>
    list.sort((a, b) =>
      a.localeCompare(b, "en", { sensitivity: "base" }),
    ),
  ),
);
const FONT_DEFAULT = {
  "sans-serif": "Pretendard",
  serif: "Chiron Sung HK",
  monospace: "D2Coding",
  fancy: "BioRhyme",
};
const FONT_FALLBACK = {
  "sans-serif":
    "'PyeojinGothic', 'Noto Sans KR', sans-serif",
  serif: "'Noto Serif KR', serif",
  handwritten: "'Noto Sans KR', cursive",
  blackletter: "'Noto Serif KR', serif",
  fancy: "'Noto Sans KR', sans-serif",
  typing: "'Noto Sans KR', sans-serif",
  monospace: "'D2Coding', monospace",
};
// 이미 위쪽 @import 로 불러오는 글꼴
const FONT_PRELOADED = [
  "Pretendard",
  "D2Coding",
  "JetBrains Mono",
  "Fira Code",
  "UnifrakturMaguntia",
  "Hahmlet",
  "Nanum Myeongjo",
];
const FONT_ITEMS = [
  {
    id: "title",
    base: 64,
    label: "제목",
    kind: "head",
    fam: "sans-serif",
    font: "Pretendard",
  },
  {
    id: "subtitle",
    base: 32,
    label: "부제목",
    kind: "head",
    fam: "sans-serif",
    font: "Pretendard",
  },
  {
    id: "pname",
    base: 16,
    label: "이름",
    kind: "head",
    fam: "serif",
    font: "Chiron Sung HK",
  },
  {
    id: "pcontent",
    base: 12,
    label: "프로필 내용",
    kind: "body",
    fam: "sans-serif",
    font: "Pretendard",
  },
  {
    id: "ename",
    base: 16,
    label: "사건명",
    kind: "head",
    fam: "sans-serif",
    font: "Pretendard",
  },
  {
    id: "date",
    base: 12,
    label: "날짜",
    kind: "body",
    fam: "monospace",
    font: "D2Coding",
  },
  {
    id: "econtent",
    base: 14,
    label: "사건 내용",
    kind: "body",
    fam: "sans-serif",
    font: "Pretendard",
  },
];

const FontUI = {
  cur: {},
  stack(fam, font) {
    return `'${font}', ${FONT_FALLBACK[fam]}`;
  },
  load(font) {
    if (FONT_PRELOADED.includes(font)) return;
    const lid = "gf-" + font.replace(/ /g, "-");
    if (document.getElementById(lid)) return;
    const l = document.createElement("link");
    l.id = lid;
    l.rel = "stylesheet";
    l.href =
      "https://fonts.googleapis.com/css2?family=" +
      font.replace(/ /g, "+") +
      "&display=swap";
    document.head.appendChild(l);
  },
  loadFamily(kind, fam) {
    FONT_CATALOG[kind][fam].forEach((f) => this.load(f));
  },
  apply(it) {
    const c = this.cur[it.id];
    this.load(c.font);
    const root = document.documentElement.style;
    root.setProperty(
      "--f-" + it.id,
      this.stack(c.fam, c.font),
    );
    root.setProperty(
      "--fs-" + it.id,
      String(c.size / it.base),
    );
  },
  fillFonts(it, sel) {
    const c = this.cur[it.id];
    sel.innerHTML = "";
    FONT_CATALOG[it.kind][c.fam].forEach((f) => {
      const o = document.createElement("option");
      o.value = f;
      o.textContent = f;
      o.style.fontFamily = this.stack(c.fam, f);
      if (f === c.font) o.selected = true;
      sel.appendChild(o);
    });
    sel.style.fontFamily = this.stack(c.fam, c.font);
  },
  build() {
    const box = document.getElementById("fontControls");
    box.innerHTML = "";
    FONT_ITEMS.forEach((it) => {
      const c = this.cur[it.id];
      const wrap = document.createElement("div");
      wrap.className = "fontItem";
      wrap.innerHTML = `<h2>${it.label}</h2>`;
      const famSel = document.createElement("select");
      famSel.className = "sidebar__input";
      Object.keys(FONT_CATALOG[it.kind]).forEach((f) => {
        const o = document.createElement("option");
        o.value = o.textContent = f;
        if (f === c.fam) o.selected = true;
        famSel.appendChild(o);
      });
      const fontSel = document.createElement("select");
      fontSel.className = "sidebar__input";
      this.fillFonts(it, fontSel);
      const row = document.createElement("div");
      row.className = "fsRow";
      row.innerHTML = `<span class="fsLabel">글꼴 크기</span><input type="number" min="6" max="200" step="1" value="${c.size}" /><span class="fsVal">px</span>`;
      const range = row.querySelector("input");

      famSel.addEventListener("change", () => {
        c.fam = famSel.value;
        const list = FONT_CATALOG[it.kind][c.fam];
        c.font = list.includes(FONT_DEFAULT[c.fam])
          ? FONT_DEFAULT[c.fam]
          : list[0];
        this.loadFamily(it.kind, c.fam);
        this.fillFonts(it, fontSel);
        this.apply(it);
      });
      const preload = () => this.loadFamily(it.kind, c.fam);
      fontSel.addEventListener("mousedown", preload);
      fontSel.addEventListener("focus", preload);
      fontSel.addEventListener("change", () => {
        c.font = fontSel.value;
        fontSel.style.fontFamily = this.stack(
          c.fam,
          c.font,
        );
        this.apply(it);
      });
      range.addEventListener("input", () => {
        const n = Number(range.value);
        if (!(n >= 1)) return;
        c.size = n;
        this.apply(it);
      });
      wrap.append(famSel, fontSel, row);
      if (it.id === "subtitle") {
        const yrow = document.createElement("div");
        yrow.className = "fsRow";
        yrow.innerHTML = `<span class="fsLabel">세로 위치</span><input type="number" step="1" id="fSubtitleY" value="${state.subtitleY || 0}" /><span class="fsVal">px</span>`;
        const yin = yrow.querySelector("input");
        yin.addEventListener("input", () => {
          state.subtitleY = Number(yin.value) || 0;
          DOM.root.style.setProperty(
            "--sub-y",
            state.subtitleY,
          );
        });
        wrap.append(yrow);
      }
      box.appendChild(wrap);
    });
  },
  reset() {
    this.restore(null);
  },
  restore(saved) {
    FONT_ITEMS.forEach((it) => {
      const v = saved && saved[it.id];
      const ok =
        v &&
        FONT_CATALOG[it.kind][v.fam] &&
        FONT_CATALOG[it.kind][v.fam].includes(v.font);
      this.cur[it.id] = ok
        ? {
            fam: v.fam,
            font: v.font,
            size: Number(v.size) || it.base,
          }
        : { fam: it.fam, font: it.font, size: it.base };
      this.apply(it);
    });
    this.build();
  },
};

const IMG_FRAMES =
  "#canvasPhoto, .profile-card__photo-upload, .event__photo-wrap, .content-image";
const ImgView = {
  drag: null,
  // 프레임 -> 확대/이동 값 (프레임 크기에 대한 비율로 저장)
  viewOf(frame, create) {
    let o = null;
    let k = "";
    if (frame.id === "canvasPhoto") return BaseUI.view;
    if (
      frame.classList.contains("profile-card__photo-upload")
    ) {
      o =
        state.profiles[
          frame.closest(".profile-card--b") ? "b" : "a"
        ];
      k = "photoView";
    } else if (
      frame.classList.contains("event__photo-wrap")
    ) {
      o = state.events[Number(frame.dataset.index)];
      k = "imageView";
    } else if (frame.classList.contains("content-image")) {
      o = state.events[Number(frame.dataset.index)];
      k = "image" + frame.dataset.side + "View";
    }
    if (!o) return null;
    if (!o[k] && create) o[k] = { s: 1, x: 0, y: 0 };
    return o[k] || null;
  },
  // 칸을 꽉 채우는(cover) 이미지의 크기(칸 대비 %). 원본 비율 기준이라 잘린 부분도 이동으로 볼 수 있음
  geom(frame, v) {
    const img = frame.querySelector("img");
    if (!img || frame.classList.contains("content-image"))
      return null;
    const iw = img.naturalWidth,
      ih = img.naturalHeight;
    const fw = frame.clientWidth,
      fh = frame.clientHeight;
    if (!iw || !ih || !fw || !fh) return null;
    const ar = iw / ih,
      fa = fw / fh;
    let W, H;
    if (ar >= fa) {
      H = 100 * v.s;
      W = (H * ar) / fa;
    } else {
      W = 100 * v.s;
      H = (W * fa) / ar;
    }
    return { W, H };
  },
  clamp(v, frame) {
    v.s = Math.max(1, Math.min(5, v.s));
    const g = frame && this.geom(frame, v);
    // 이미지가 칸을 빈틈없이 채우는 이동 한계
    const mx = g ? (g.W - 100) / 200 : (v.s - 1) / 2;
    const my = g ? (g.H - 100) / 200 : (v.s - 1) / 2;
    v.x = Math.max(-mx, Math.min(mx, v.x));
    v.y = Math.max(-my, Math.min(my, v.y));
  },
  paint(frame) {
    const img = frame.querySelector("img");
    if (!img) return;
    const v = this.viewOf(frame, false);
    const view = v || { s: 1, x: 0, y: 0 };
    const g = this.geom(frame, view);
    if (!g) {
      // 본문 삽입 이미지(원본 비율 그대로) 또는 아직 로딩 전
      img.style.transform =
        v && (v.s !== 1 || v.x || v.y)
          ? `translate(${v.x * 100}%, ${v.y * 100}%) scale(${v.s})`
          : "";
      return;
    }
    Object.assign(img.style, {
      objectFit: "fill",
      transform: "none",
      width: g.W + "%",
      height: g.H + "%",
      left: 50 + view.x * 100 - g.W / 2 + "%",
      top: 50 + view.y * 100 - g.H / 2 + "%",
    });
  },
  refresh() {
    document
      .querySelectorAll(IMG_FRAMES)
      .forEach((f) => this.paint(f));
  },
  frameOf(e) {
    const f =
      e.target.closest && e.target.closest(IMG_FRAMES);
    return f && f.querySelector("img") && !f.hidden
      ? f
      : null;
  },
  init() {
    // 렌더링 후 저장된 확대/이동 값 복원
    ["renderProfiles", "renderTimeline"].forEach((name) => {
      const orig = Renderer[name].bind(Renderer);
      Renderer[name] = (...a) => {
        const out = orig(...a);
        this.refresh();
        return out;
      };
    });
    document.addEventListener(
      "wheel",
      (e) => {
        const f = this.frameOf(e);
        if (!f) return;
        const v = this.viewOf(f, true);
        if (!v) return;
        e.preventDefault();
        v.s *= Math.exp(-e.deltaY * 0.0015);
        this.clamp(v, f);
        this.paint(f);
      },
      { passive: false },
    );
    document.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const f = this.frameOf(e);
      if (
        !f ||
        (e.target.closest && e.target.closest("button"))
      )
        return;
      this.drag = { f, x: e.clientX, y: e.clientY };
      try {
        f.setPointerCapture(e.pointerId);
      } catch (err) {}
      f.classList.add("is-dragging");
    });
    document.addEventListener("pointermove", (e) => {
      const d = this.drag;
      if (!d) return;
      const v = this.viewOf(d.f, true);
      if (!v) return;
      const r = d.f.getBoundingClientRect();
      if (!r.width || !r.height) return;
      v.x += (e.clientX - d.x) / r.width;
      v.y += (e.clientY - d.y) / r.height;
      d.x = e.clientX;
      d.y = e.clientY;
      this.clamp(v, d.f);
      this.paint(d.f);
    });
    const end = () => {
      if (this.drag)
        this.drag.f.classList.remove("is-dragging");
      this.drag = null;
    };
    document.addEventListener("pointerup", end);
    document.addEventListener("pointercancel", end);
    document.addEventListener("dblclick", (e) => {
      const f = this.frameOf(e);
      if (!f) return;
      const v = this.viewOf(f, false);
      if (v) Object.assign(v, { s: 1, x: 0, y: 0 });
      this.paint(f);
    });
    // 이미지 로딩이 끝나면 원본 크기를 알 수 있으므로 다시 배치
    document.addEventListener(
      "load",
      (e) => {
        const t = e.target;
        if (!t || t.tagName !== "IMG") return;
        const f = t.closest(IMG_FRAMES);
        if (f) this.paint(f);
      },
      true,
    );
    document.addEventListener("dragstart", (e) => {
      if (e.target.closest && e.target.closest(IMG_FRAMES))
        e.preventDefault();
    });
  },
};

const BaseUI = {
  view: { s: 1, x: 0, y: 0 },
  // 화면 모드별 기본 배경 그라데이션 색 [위, 아래]
  THEME_BG: {
    dark: ["#1c1c1c", "#3a3a3a"],
    light: ["#ffffff", "#ececec"],
  },
  isLight() {
    return document.body.classList.contains("light");
  },
  // 모드가 바뀔 때: 사용자가 직접 바꾸지 않은(=이전 모드 기본값 그대로인) 색만 새 모드 기본값으로 전환
  syncThemeColors(light) {
    const prev = this.THEME_BG[light ? "dark" : "light"];
    const next = this.THEME_BG[light ? "light" : "dark"];
    ["fBgTop", "fBgBottom"].forEach((id, i) => {
      const el = $(id);
      if (!el || el.value.toLowerCase() !== prev[i]) return;
      el.value = next[i];
      if (el.parentNode)
        el.parentNode.style.color = next[i];
    });
    this.apply();
  },
  init() {
    const apply = () => this.apply();
    $("fCanvasW").addEventListener("input", apply);
    ["fBgOn", "fBgTop", "fBgBottom"].forEach((id) => {
      $(id).addEventListener("input", apply);
      $(id).addEventListener("change", apply);
    });
    $("fTopPhoto").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => this.setPhoto(rd.result);
      rd.readAsDataURL(f);
    });
    $("fTopPhotoDel").addEventListener("click", () =>
      this.setPhoto(""),
    );
    [
      ["fTitleText", "title"],
      ["fSubtitleText", "subtitle"],
    ].forEach(([id, f]) => {
      $(id).addEventListener("input", (e) => {
        state[f] = e.target.value;
        const el = document.querySelector(
          `[data-tfield="${f}"]`,
        );
        if (el) el.textContent = e.target.value;
      });
    });
    new ResizeObserver(() => this.fit()).observe(
      document.querySelector(".main"),
    );
    window.addEventListener("resize", () => this.fit());
    new ResizeObserver(() => this.apply()).observe($("canvasPhoto"));
    this.apply();
  },
  // 가로폭이 화면보다 크면 비율을 유지한 채 화면 너비에 맞춰 축소
  fit() {
    const main = document.querySelector(".main");
    const wrap = $("canvas");
    const w = Number($("fCanvasW").value);
    if (!main || !wrap || !(w >= 200)) return;
    const cs = getComputedStyle(main);
    const avail =
      main.clientWidth -
      parseFloat(cs.paddingLeft) -
      parseFloat(cs.paddingRight);
    wrap.style.zoom =
      avail > 0 && avail < w ? String(avail / w) : "";
  },
  setPhoto(src) {
    const box = $("canvasPhoto");
    box.querySelector("img").src = src;
    box.classList.toggle("is-empty", !src);
    Object.assign(this.view, { s: 1, x: 0, y: 0 });
    ImgView.paint(box);
    $("fTopPhotoDel").hidden = !src;
  },
  apply() {
    const w = Number($("fCanvasW").value);
    if (w >= 200)
      document.documentElement.style.setProperty(
        "--canvas-w",
        w + "px",
      );
    const on = $("fBgOn").checked;
    $("rowBgBottom").hidden = !on;
    const top = $("fBgTop").value;
    // 그라데이션은 헤더 사진이 끝나는 지점부터 시작 (사진 위쪽은 '위' 단색)
    const ph = $("canvasPhoto").offsetHeight;
    $("canvas").style.background = on
      ? `linear-gradient(to bottom, ${top}, ${$("fBgBottom").value}) 0 100% / 100% calc(100% - ${ph}px) no-repeat ${top}`
      : top;
    this.fit();
  },
  reset() {
    $("fCanvasW").value = 720;
    $("fBgOn").checked = false;
    const bg =
      this.THEME_BG[this.isLight() ? "light" : "dark"];
    $("fBgTop").value = bg[0];
    $("fBgBottom").value = bg[1];
    ["fBgTop", "fBgBottom"].forEach((id) => {
      const el = $(id);
      if (el.parentNode)
        el.parentNode.style.color = el.value;
    });
    this.setPhoto("");
    $("fTitleText").value = "";
    $("fSubtitleText").value = "";
    this.apply();
  },
};

const DEFAULTS = {
  TITLE: "제목",
  SUBTITLE: "부제목",
  COLOR_A: "#2b6e5e",
  COLOR_B: "#a8482b",
  LINE_STYLE: "solid",
  SHAPE: "circle",
  EVENTS: [
    {
      type: "both",
      date: "MM.DD",
      nameA: "사건명",
      contentA: "내용",
      imageA: "",
      nameB: "사건명",
      contentB: "내용",
      imageB: "",
      shape: "circle",
    },
    {
      type: "a",
      date: "MM.DD",
      nameA: "사건명",
      contentA: "내용",
      imageA: "",
      nameB: "",
      contentB: "",
      imageB: "",
      shape: "circle",
    },
    {
      type: "b",
      date: "MM.DD",
      nameA: "",
      contentA: "",
      imageA: "",
      nameB: "사건명",
      contentB: "내용",
      imageB: "",
      shape: "circle",
    },
  ],
  PROFILES: {
    a: {
      photo: "",
      name: "이름",
      altName: "영문명",
      height: "키",
      weight: "몸무게",
      age: "나이",
      birthday: "MM.DD",
      keywords: ["#키워드", "#키워드", "#키워드"],
    },
    b: {
      photo: "",
      name: "이름",
      altName: "영문명",
      height: "키",
      weight: "몸무게",
      age: "나이",
      birthday: "MM.DD",
      keywords: ["#키워드", "#키워드", "#키워드"],
    },
  },
  VISIBILITY: {
    photo: true,
    name: true,
    stats: true,
    agebday: true,
    birthinfo: true,
    keywords: true,
  },
};

const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const DAYS_IN_MONTH = [
  0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
];
const SHAPES = [
  { value: "circle", label: "원형" },
  { value: "square", label: "둥근 사각형" },
  { value: "pentagon", label: "둥근 오각형" },
  { value: "hexagon", label: "둥근 육각형" },
  { value: "star", label: "별" },
  { value: "heart", label: "하트" },
];

const LINE_PATTERNS = {
  solid:
    "linear-gradient(var(--thread-c), var(--thread-c))",
  dotted:
    "repeating-linear-gradient(to bottom, var(--thread-c) 0 .125rem, transparent .125rem .2813rem)",
  dashed:
    "repeating-linear-gradient(to bottom, var(--thread-c) 0 .5rem, transparent .5rem .6875rem)",
  longdash:
    "repeating-linear-gradient(to bottom, var(--thread-c) 0 1.125rem, transparent 1.125rem 1.375rem)",
  dashdot:
    "repeating-linear-gradient(to bottom, var(--thread-c) 0 .875rem, transparent .875rem 1.25rem, var(--thread-c) 1.25rem 1.375rem, transparent 1.375rem 1.75rem)",
  dashdotdot:
    "repeating-linear-gradient(to bottom, var(--thread-c) 0 .875rem, transparent .875rem 1.25rem, var(--thread-c) 1.25rem 1.375rem, transparent 1.375rem 1.75rem, var(--thread-c) 1.75rem 1.875rem, transparent 1.875rem 2.25rem)",
};

const ZODIAC = [
  { name: "염소자리", from: [12, 22], to: [1, 19] },
  { name: "물병자리", from: [1, 20], to: [2, 18] },
  { name: "물고기자리", from: [2, 19], to: [3, 20] },
  { name: "양자리", from: [3, 21], to: [4, 19] },
  { name: "황소자리", from: [4, 20], to: [5, 20] },
  { name: "쌍둥이자리", from: [5, 21], to: [6, 21] },
  { name: "게자리", from: [6, 22], to: [7, 22] },
  { name: "사자자리", from: [7, 23], to: [8, 22] },
  { name: "처녀자리", from: [8, 23], to: [9, 22] },
  { name: "천칭자리", from: [9, 23], to: [10, 22] },
  { name: "전갈자리", from: [10, 23], to: [11, 21] },
  { name: "사수자리", from: [11, 22], to: [12, 21] },
];

const BIRTHDATA = [
  null,
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
];
const HEART_PATH =
  "M8,13.76 C3.68,10.34 1.61,7.73 1.61,5.3 C1.61,2.96 3.41,1.79 5.3,2.24 C6.56,2.56 7.64,3.68 8,4.49 C8.36,3.68 9.44,2.56 10.7,2.24 C12.59,1.79 14.39,2.96 14.39,5.3 C14.39,7.73 12.32,10.34 8,13.76 Z";

// --- Application State ---
const state = {
  events: JSON.parse(JSON.stringify(DEFAULTS.EVENTS)),
  profiles: JSON.parse(JSON.stringify(DEFAULTS.PROFILES)),
  visibility: { ...DEFAULTS.VISIBILITY },
  showBirthInfo: true,
  title: DEFAULTS.TITLE,
  subtitle: DEFAULTS.SUBTITLE,
  subtitleY: 0,
  dragSrcIndex: null,
  openPopup: null,
  activeFormatField: null,
};

// --- DOM Cache ---
// id 네이밍: 사이드바는 frame-netflix 규칙(입력 f접두사, 버튼 *Btn, camelCase)을 따른다.
const $ = (id) => document.getElementById(id);
const DOM = {
  root: document.documentElement,
  timeline: $("js-timeline"),
  threads: document.querySelectorAll(".timeline__thread"),
  profiles: $("js-profiles"),
  lineStyleSelect: $("fLineStyle"),
  shapeSelect: $("fShape"),
  resetModal: $("resetModalOverlay"),
  importJSONInput: $("importJsonInput"),
};

// --- Utility Functions ---
const Utils = {
  formatDateToEnglish(text) {
    const match = (text || "")
      .trim()
      .match(/^(\d{1,2})[.\/-](\d{1,2})$/);
    if (!match) return text;
    const month = parseInt(match[1], 10);
    const day = parseInt(match[2], 10);
    if (month < 1 || month > 12 || day < 1 || day > 31)
      return text;
    return `${MONTH_ABBR[month - 1]} ${day}`;
  },

  parseBirthday(text) {
    const match = (text || "")
      .trim()
      .match(/^(\d{1,2})[.\/-](\d{1,2})$/);
    if (!match) return null;
    const month = parseInt(match[1], 10);
    const day = parseInt(match[2], 10);
    if (
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > DAYS_IN_MONTH[month]
    )
      return null;
    return { month, day };
  },

  downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  todayStamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  },

  // 원본 비율을 그대로 보존 (자르지 않음). 너무 큰 사진만 긴 변 기준으로 축소
  fitImage(file, maxSide = 2000) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const k = Math.min(
          1,
          maxSide / Math.max(img.width, img.height),
        );
        if (k === 1) {
          const rd = new FileReader();
          rd.onload = () => resolve(rd.result);
          rd.onerror = reject;
          rd.readAsDataURL(file);
          return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * k);
        canvas.height = Math.round(img.height * k);
        canvas
          .getContext("2d")
          .drawImage(
            img,
            0,
            0,
            canvas.width,
            canvas.height,
          );
        resolve(
          canvas.toDataURL(
            file.type === "image/png"
              ? "image/png"
              : "image/jpeg",
            0.92,
          ),
        );
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  },

  getZodiac(m, d) {
    for (const z of ZODIAC) {
      const [fm, fd] = z.from;
      const [tm, td] = z.to;
      if (fm === tm) {
        if (m === fm && d >= fd && d <= td) return z.name;
      } else if (fm > tm) {
        if ((m === fm && d >= fd) || (m === tm && d <= td))
          return z.name;
      } else {
        if (
          (m === fm && d >= fd) ||
          (m === tm && d <= td) ||
          (m > fm && m < tm)
        )
          return z.name;
      }
    }
    return "";
  },

  getBirthData(m, d) {
    const month = BIRTHDATA[m];
    return month && month[d - 1] ? month[d - 1] : null;
  },
};

// --- Shape & SVG Generators ---
const ShapeFactory = {
  regularPolygon(sides, cx, cy, r, rotation) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = rotation + i * ((2 * Math.PI) / sides);
      pts.push({
        x: cx + r * Math.cos(a),
        y: cy + r * Math.sin(a),
      });
    }
    return pts;
  },

  roundedPolygonPath(points, radius) {
    const n = points.length;
    let d = "";
    for (let i = 0; i < n; i++) {
      const curr = points[i];
      const prev = points[(i - 1 + n) % n];
      const next = points[(i + 1) % n];
      const toPrev = {
        x: prev.x - curr.x,
        y: prev.y - curr.y,
      };
      const toNext = {
        x: next.x - curr.x,
        y: next.y - curr.y,
      };
      const lp = Math.hypot(toPrev.x, toPrev.y);
      const ln = Math.hypot(toNext.x, toNext.y);
      const p1 = {
        x: curr.x + (toPrev.x / lp) * radius,
        y: curr.y + (toPrev.y / lp) * radius,
      };
      const p2 = {
        x: curr.x + (toNext.x / ln) * radius,
        y: curr.y + (toNext.y / ln) * radius,
      };
      d +=
        (i === 0 ? "M" : "L") +
        ` ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} `;
      d += `Q ${curr.x.toFixed(2)} ${curr.y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} `;
    }
    return d + "Z";
  },

  starPath(cx, cy, rOuter, rInner, points) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = -Math.PI / 2 + i * (Math.PI / points);
      pts.push(
        `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`,
      );
    }
    return `M ${pts.join(" L ")} Z`;
  },

  getMarkup(shape) {
    switch (shape) {
      case "square":
        return `<rect x="2.4" y="2.4" width="11.2" height="11.2" rx="3" ry="3"/>`;
      case "pentagon":
        return `<path d="${this.roundedPolygonPath(this.regularPolygon(5, 8, 8, 6.9, -Math.PI / 2), 1.6)}"/>`;
      case "hexagon":
        return `<path d="${this.roundedPolygonPath(this.regularPolygon(6, 8, 8, 6.6, 0), 1.4)}"/>`;
      case "star":
        return `<path d="${this.starPath(8, 8, 7.4, 3.2, 5)}"/>`;
      case "heart":
        return `<path d="${HEART_PATH}"/>`;
      default:
        return `<circle cx="8" cy="8" r="6.3"/>`;
    }
  },

  createDotSVG(ev, side) {
    const inner = this.getMarkup(ev.shape || "circle");
    return `<svg class="event__dot event__dot--${side}" viewBox="0 0 16 16"><g style="fill:var(--color-${side})">${inner}</g></svg>`;
  },
};

const escHtml = (s) =>
  String(s ?? "").replace(
    /[&<>"]/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
      })[c],
  );

// --- Render Engine ---
const Renderer = {
  renderProfileCard(side) {
    const p = state.profiles[side];
    const parsed = Utils.parseBirthday(p.birthday);
    let extra = "";
    if (parsed) {
      const bd = Utils.getBirthData(
        parsed.month,
        parsed.day,
      );
      extra = bd
        ? `${Utils.getZodiac(parsed.month, parsed.day)} · ${bd[1]} · ${bd[0]} · ${bd[2]}`
        : `${Utils.getZodiac(parsed.month, parsed.day)}`;
    }

    const esc = (s) =>
      String(s ?? "").replace(
        /[&<>"]/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
          })[c],
      );
    const sepHtml =
      '<span class="profile-card__sep">·</span>';
    const kws = p.keywords.filter(Boolean);
    const kwHtml = kws
      .map(
        (kw, i) =>
          `<span class="keyword-chip"><span class="keyword-chip__text">${esc(kw)}</span></span>${i < kws.length - 1 ? '<span class="keyword-chip__sep">·</span>' : ""}`,
      )
      .join("");

    const photoBlock = state.visibility.photo
      ? `<div class="profile-card__photo-upload">${p.photo ? `<img style="display:block;" src="${p.photo}" alt="">` : ""}</div>`
      : "";

    const nameBlock = state.visibility.name
      ? `<div class="profile-card__name"><span data-placeholder="이름" data-side="${side}" data-field="name">${p.name}</span></div>
         <div class="profile-card__name-sub"><span data-placeholder="다른 표기 (예: 영문명)" data-side="${side}" data-field="altName">${p.altName}</span></div>`
      : "";

    const statParts = [p.height, p.weight]
      .filter(Boolean)
      .map(esc);
    const statsBlock =
      state.visibility.stats && statParts.length
        ? `<div class="profile-card__stat-line">${statParts.join(sepHtml)}</div>`
        : "";

    const agebdayParts = [p.age, p.birthday]
      .filter(Boolean)
      .map(esc);
    const agebdayBlock =
      state.visibility.agebday && agebdayParts.length
        ? `<div class="profile-card__agebday-line">${agebdayParts.join(sepHtml)}</div>`
        : "";

    const birthinfoBlock =
      state.visibility.birthinfo && state.showBirthInfo
        ? `<div class="profile-card__birthinfo">${extra}</div>`
        : "";
    const keywordsBlock =
      state.visibility.keywords && kws.length
        ? `<div class="profile-card__keywords">${kwHtml}</div>`
        : "";

    return `
      <div class="profile-card profile-card--${side}">
        ${photoBlock}
        <div class="profile-card__info">
          ${nameBlock}
          ${statsBlock}
          ${agebdayBlock}
          ${birthinfoBlock}
          ${keywordsBlock}
        </div>
      </div>
    `;
  },

  renderProfiles() {
    DOM.profiles.innerHTML =
      this.renderProfileCard("a") +
      this.renderProfileCard("b");
  },

  renderEventElement(ev, idx) {
    const wrap = document.createElement("div");
    wrap.className = `event event--${ev.type}`;
    wrap.dataset.index = idx;
    if (ev === state.selectedEv)
      wrap.classList.add("is-selected");

    if (ev.type === "year") {
      wrap.innerHTML = `
        <div class="event__year-row">
          <span class="event__year-line"></span>
          <span class="event__year-label" data-placeholder="구분선">${escHtml(ev.year)}</span>
          <span class="event__year-line"></span>
        </div>
      `;
      return wrap;
    }

    if (ev.type === "photo") {
      wrap.innerHTML = `
        <div class="event__photo-row">
          ${
            ev.image
              ? `<div class="event__photo-wrap" data-index="${idx}">
                  <img src="${ev.image}" alt="">
                  
                 </div>`
              : `<div class="event__photo-empty">사진 없음</div>`
          }
        </div>
      `;
      return wrap;
    }

    const isB = ev.type === "b";
    const key = isB ? "B" : "A";
    const side = isB ? "b" : "a";
    const name = isB ? ev.nameB : ev.nameA;
    const content = isB ? ev.contentB : ev.contentA;
    const image = isB ? ev.imageB : ev.imageA;

    const dateEl = `<span class="event__date" data-placeholder="날짜">${escHtml(ev.date)}</span>`;
    const nameEl = `<span class="event__name event__name--${side}" data-placeholder="사건명">${escHtml(name)}</span>`;
    const photoBtn = "";
    const contentEl = `<div>
        <div class="event__content event__content--${side}" data-placeholder="내용">${escHtml(content)}</div>
        ${
          image
            ? `<div class="content-image" data-index="${idx}" data-side="${key}">
                <img src="${image}" alt="">
               </div>`
            : ""
        }
      </div>`;

    const dots =
      ev.type === "both"
        ? `<span class="event__connector event__connector--a"></span><span class="event__connector event__connector--b"></span>${ShapeFactory.createDotSVG(ev, "a")}${ShapeFactory.createDotSVG(ev, "b")}`
        : `<span class="event__connector event__connector--${side}"></span>${ShapeFactory.createDotSVG(ev, side)}`;

    wrap.innerHTML = `
      ${dots}
      <div class="event__card">
        <div class="event__names">${nameEl}${dateEl}</div>
        <div class="event__content-wrap">${isB ? photoBtn + contentEl : contentEl + photoBtn}</div>
      </div>
    `;

    return wrap;
  },

  renderTimeline() {
    DOM.timeline
      .querySelectorAll(".event")
      .forEach((el) => el.remove());
    state.events.forEach((ev, idx) => {
      DOM.timeline.appendChild(
        this.renderEventElement(ev, idx),
      );
    });
    if (typeof App !== "undefined") App.refreshEventPanel();
  },
};

// --- Floating Toolbar ---
const FormatToolbar = {
  element: null,

  init() {
    this.element = document.createElement("div");
    this.element.className = "format-toolbar";
    this.element.innerHTML = `
      <button type="button" class="format-toolbar__btn" data-cmd="bold" title="굵게"><b>B</b></button>
      <button type="button" class="format-toolbar__btn" data-cmd="italic" title="기울임"><i>I</i></button>
      <button type="button" class="format-toolbar__btn" data-cmd="underline" title="밑줄"><u>U</u></button>
    `;
    document.body.appendChild(this.element);
    this.bindEvents();
  },

  hide() {
    this.element.classList.remove("is-open");
    state.activeFormatField = null;
  },

  show() {
    const selection = window.getSelection();
    if (
      !selection ||
      selection.rangeCount === 0 ||
      selection.isCollapsed
    ) {
      this.hide();
      return;
    }

    const anchorNode = selection.anchorNode;
    const container =
      anchorNode && anchorNode.nodeType === 3
        ? anchorNode.parentElement
        : anchorNode;
    const field =
      container &&
      container.closest(
        '.event__content--a[contenteditable="true"], .event__content--b[contenteditable="true"]',
      );
    if (!field) {
      this.hide();
      return;
    }

    state.activeFormatField = field;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      this.hide();
      return;
    }

    this.element.classList.add("is-open");
    const toolbarRect =
      this.element.getBoundingClientRect();
    let left =
      rect.left + rect.width / 2 - toolbarRect.width / 2;
    left = Math.max(
      8,
      Math.min(
        left,
        window.innerWidth - toolbarRect.width - 8,
      ),
    );
    const top = rect.top - toolbarRect.height - 8;

    this.element.style.left = `${left + window.scrollX}px`;
    this.element.style.top = `${(top >= 0 ? top : rect.bottom + 8) + window.scrollY}px`;
  },

  bindEvents() {
    this.element.addEventListener("mousedown", (e) =>
      e.preventDefault(),
    );
    this.element.addEventListener("click", () => {
      if (!state.activeFormatField) return;
      document.execCommand("bold", false, null);
      const idx = Number(
        state.activeFormatField.dataset.index,
      );
      const key = state.activeFormatField.dataset.field;
      if (
        idx >= 0 &&
        (key === "contentA" || key === "contentB")
      ) {
        state.events[idx][key] =
          state.activeFormatField.innerHTML.trim();
      }
    });
  },
};

// --- Application Controller ---
const App = {
  // 체크박스 id → visibility state 키 매핑 (id 문자열 파싱 대신 명시적 매핑 테이블 사용)
  VISIBILITY_CHECKBOXES: [
    { id: "fVisPhoto", key: "photo" },
    { id: "fVisName", key: "name" },
    { id: "fVisStats", key: "stats" },
    { id: "fVisAgeBday", key: "agebday" },
    { id: "fVisKeywords", key: "keywords" },
  ],

  init() {
    FormatToolbar.init();
    ImgView.init();
    FontUI.reset();
    BaseUI.init();
    this.bindEvents();
    Renderer.renderProfiles();
    Renderer.renderTimeline();
    this.syncProfileForm();
    this.syncTitleBlock();
    this.loadFromBrowser();
  },

  syncTitleBlock() {
    [
      ["title", "fTitleText"],
      ["subtitle", "fSubtitleText"],
    ].forEach(([f, id]) => {
      const el = document.querySelector(
        `[data-tfield="${f}"]`,
      );
      if (el) el.textContent = state[f];
      const inp = $(id);
      if (inp) inp.value = state[f];
    });
  },

  applyState(loadedState) {
    if (!loadedState) return;
    state.subtitleY = Number(loadedState.subtitleY) || 0;
    DOM.root.style.setProperty("--sub-y", state.subtitleY);
    if (loadedState.fonts)
      FontUI.restore(loadedState.fonts);
    if (loadedState.colorA) {
      DOM.root.style.setProperty(
        "--color-a",
        loadedState.colorA,
      );
      $("fColorA").value = loadedState.colorA;
    }
    if (loadedState.colorB) {
      DOM.root.style.setProperty(
        "--color-b",
        loadedState.colorB,
      );
      $("fColorB").value = loadedState.colorB;
    }
    if (loadedState.lineStyle) {
      DOM.lineStyleSelect.value = loadedState.lineStyle;
      this.applyLineStyle(loadedState.lineStyle);
    }
    ["title", "subtitle"].forEach((f) => {
      if (typeof loadedState[f] === "string") {
        state[f] = loadedState[f];
        const el = document.querySelector(
          `[data-tfield="${f}"]`,
        );
        if (el) el.textContent = loadedState[f];
        const inp = $(
          f === "title" ? "fTitleText" : "fSubtitleText",
        );
        if (inp) inp.value = loadedState[f];
      }
    });
    if (Array.isArray(loadedState.events))
      state.events = loadedState.events;
    if (loadedState.profiles)
      state.profiles = loadedState.profiles;
    if (typeof loadedState.showBirthInfo === "boolean") {
      state.showBirthInfo = loadedState.showBirthInfo;
      $("fVisBirthInfo").checked = state.showBirthInfo;
    }
    if (loadedState.visibility) {
      state.visibility = loadedState.visibility;
      this.VISIBILITY_CHECKBOXES.forEach(({ id, key }) => {
        const el = $(id);
        if (el) el.checked = !!state.visibility[key];
      });
    }
    const b = loadedState.base;
    if (b) {
      if (b.canvasW >= 200) $("fCanvasW").value = b.canvasW;
      $("fBgOn").checked = !!b.bgOn;
      [
        ["fBgTop", b.bgTop],
        ["fBgBottom", b.bgBottom],
      ].forEach(([id, v]) => {
        const el = $(id);
        if (!el || !v) return;
        el.value = v;
        if (el.parentNode) el.parentNode.style.color = v;
      });
      BaseUI.setPhoto(
        typeof b.photo === "string" ? b.photo : "",
      );
      if (b.view && b.photo) {
        Object.assign(BaseUI.view, b.view);
        ImgView.paint($("canvasPhoto"));
      }
      BaseUI.apply();
    }
    [
      ["fColorA", loadedState.colorA],
      ["fColorB", loadedState.colorB],
    ].forEach(([id, v]) => {
      const el = $(id);
      if (el && v && el.parentNode)
        el.parentNode.style.color = v;
    });
    state.selectedEv = null;
    this._evSig = null;
    this.syncBirthInfoAvailability();
    this.syncProfileForm();
    this.syncTitleBlock();
    Renderer.renderProfiles();
    Renderer.renderTimeline();
  },

  syncBirthInfoAvailability() {
    const ageBdayChecked = $("fVisAgeBday").checked;
    const birthInfoCheckbox = $("fVisBirthInfo");
    birthInfoCheckbox.disabled = !ageBdayChecked;
    if (!ageBdayChecked) {
      birthInfoCheckbox.checked = false;
      state.showBirthInfo = false;
    }
  },

  applyLineStyle(key) {
    DOM.threads.forEach((t) => {
      t.style.background =
        LINE_PATTERNS[key] || LINE_PATTERNS.solid;
    });
  },

  closeShapePopup() {
    if (state.openPopup) {
      state.openPopup.remove();
      state.openPopup = null;
    }
  },

  // --- 저장 / 불러오기 ---
  STORAGE_KEY: "oc-timeline-state-v1",

  collectState() {
    const photo = $("canvasPhoto").querySelector("img");
    return {
      version: 1,
      title: state.title,
      subtitle: state.subtitle,
      subtitleY: state.subtitleY || 0,
      fonts: JSON.parse(JSON.stringify(FontUI.cur)),
      colorA: $("fColorA").value,
      colorB: $("fColorB").value,
      lineStyle: DOM.lineStyleSelect.value,
      events: state.events,
      profiles: state.profiles,
      visibility: state.visibility,
      showBirthInfo: state.showBirthInfo,
      base: {
        canvasW: Number($("fCanvasW").value) || 720,
        bgOn: $("fBgOn").checked,
        bgTop: $("fBgTop").value,
        bgBottom: $("fBgBottom").value,
        photo: photo ? photo.getAttribute("src") || "" : "",
        view: { ...BaseUI.view },
      },
    };
  },

  flashBtn(btn, msg) {
    const orig = btn.dataset.label || btn.textContent;
    btn.dataset.label = orig;
    btn.textContent = msg;
    clearTimeout(btn._t);
    btn._t = setTimeout(
      () => (btn.textContent = orig),
      1500,
    );
  },

  exportJSON() {
    const json = JSON.stringify(this.collectState());
    Utils.downloadTextFile(
      `timeline_${Utils.todayStamp()}.json`,
      json,
      "application/json",
    );
  },

  importJSON(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const data = JSON.parse(rd.result);
        if (!data || typeof data !== "object")
          throw new Error("invalid");
        this.applyState(data);
      } catch (err) {
        alert(
          "파일을 불러오지 못했습니다. 올바른 JSON 파일인지 확인해 주세요.",
        );
      }
    };
    rd.onerror = () => alert("파일을 읽지 못했습니다.");
    rd.readAsText(file);
  },

  saveToBrowser() {
    try {
      localStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify(this.collectState()),
      );
      this.flashBtn($("saveBtn"), "저장되었습니다");
    } catch (err) {
      alert(
        "브라우저에 저장하지 못했습니다. 사진 용량이 크면 저장 공간이 부족할 수 있으니, 파일 내보내기를 이용해 주세요.",
      );
    }
  },

  loadFromBrowser() {
    let raw = null;
    try {
      raw = localStorage.getItem(this.STORAGE_KEY);
    } catch (err) {}
    if (!raw) return;
    try {
      this.applyState(JSON.parse(raw));
    } catch (err) {}
  },

  async captureTimeline() {
    const target = $("canvas");
    if (!target) return;
    if (typeof html2canvas !== "function") {
      alert(
        "이미지 저장 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.",
      );
      return;
    }

    this.closeShapePopup();
    document.body.classList.add("capturing");
    const prevZoom = target.style.zoom;
    target.style.zoom = "";
    const btn = $("captureBtn");
    this.flashBtn(btn, "저장 중...");

    try {
      if (document.fonts && document.fonts.ready)
        await document.fonts.ready;
      const rect = target.getBoundingClientRect();
      const canvas = await html2canvas(target, {
        scale: 2,
        useCORS: true,
        backgroundColor: getComputedStyle(document.body)
          .backgroundColor,
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: Math.max(
          window.innerWidth,
          Math.ceil(rect.right + window.scrollX) + 50,
        ),
        // SVG 도형은 캡처 과정에서 CSS 변수/스타일을 해석하지 못해 사라지므로,
        // 실제 색 값을 넣은 독립 SVG 이미지로 바꿔서 캡처
        onclone: (doc) => {
          const cs = getComputedStyle(document.body);
          const val = (n) => cs.getPropertyValue(n).trim();
          doc
            .querySelectorAll("svg.event__dot")
            .forEach((svg) => {
              const inner = svg.innerHTML.replace(
                /var\((--[\w-]+)\)/g,
                (m, n) => val(n) || m,
              );
              const xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="64" height="64">${inner}</svg>`;
              const img = doc.createElement("img");
              img.className = svg.getAttribute("class");
              img.alt = "";
              img.src =
                "data:image/svg+xml;charset=utf-8," +
                encodeURIComponent(xml);
              svg.replaceWith(img);
            });
        },
      });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `timeline_${Utils.todayStamp()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error(err);
      alert(
        "이미지 저장 중 오류가 발생했습니다.\n" +
          (err && err.message ? err.message : err),
      );
    } finally {
      target.style.zoom = prevZoom;
      document.body.classList.remove("capturing");
      this.flashBtn(
        btn,
        btn.dataset.label || "이미지로 저장",
      );
    }
  },

  resetAll() {
    state.events = JSON.parse(
      JSON.stringify(DEFAULTS.EVENTS),
    );
    state.selectedEv = null;
    this._evSig = null;
    state.profiles = JSON.parse(
      JSON.stringify(DEFAULTS.PROFILES),
    );
    state.visibility = { ...DEFAULTS.VISIBILITY };
    state.showBirthInfo = true;
    state.title = DEFAULTS.TITLE;
    state.subtitle = DEFAULTS.SUBTITLE;
    state.subtitleY = 0;
    DOM.root.style.setProperty("--sub-y", 0);
    if ($("fSubtitleY")) $("fSubtitleY").value = 0;
    this.syncTitleBlock();

    FontUI.reset();
    BaseUI.reset();

    DOM.root.style.setProperty(
      "--color-a",
      DEFAULTS.COLOR_A,
    );
    DOM.root.style.setProperty(
      "--color-b",
      DEFAULTS.COLOR_B,
    );
    $("fColorA").value = DEFAULTS.COLOR_A;
    $("fColorB").value = DEFAULTS.COLOR_B;

    [
      "fVisPhoto",
      "fVisName",
      "fVisStats",
      "fVisAgeBday",
      "fVisBirthInfo",
      "fVisKeywords",
    ].forEach((id) => {
      const el = $(id);
      if (el) el.checked = true;
    });

    DOM.lineStyleSelect.value = DEFAULTS.LINE_STYLE;
    this.applyLineStyle(DEFAULTS.LINE_STYLE);
    DOM.shapeSelect.value = DEFAULTS.SHAPE;

    this.syncBirthInfoAvailability();

    Renderer.renderProfiles();
    Renderer.renderTimeline();
    this.syncProfileForm();
  },

  // --- 사이드바 이벤트 편집 ---
  selectEvent(i) {
    state.selectedEv = state.events[i] || null;
    Renderer.renderTimeline();
    const f = $("evForm");
    if (f) f.scrollIntoView({ block: "nearest" });
  },

  eventLabel(ev) {
    const tag =
      {
        a: "A",
        b: "B",
        both: "A+B",
        year: "구분선",
        photo: "사진",
      }[ev.type] || "";
    const title =
      ev.type === "year"
        ? ev.year
        : ev.type === "photo"
          ? ""
          : ev.type === "b"
            ? ev.nameB
            : ev.nameA;
    return tag + (title ? " · " + title : "");
  },

  refreshEventPanel() {
    const list = $("evList");
    if (!list) return;
    const n = state.events.length;
    if (this._lastLen != null && n > this._lastLen)
      state.selectedEv = state.events[n - 1];
    this._lastLen = n;
    if (
      state.selectedEv &&
      !state.events.includes(state.selectedEv)
    )
      state.selectedEv = null;
    if (!list._dnd) {
      list._dnd = true;
      // 드래그 중인 항목이 마우스 위치에 따라 항목 사이로 실시간 이동
      list.addEventListener("dragover", (e) => {
        const drag = this._dragItem;
        if (!drag) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const others = [...list.children].filter(
          (c) => c !== drag,
        );
        const after = others.find((c) => {
          const r = c.getBoundingClientRect();
          return e.clientY < r.top + r.height / 2;
        });
        if (after) {
          if (drag.nextElementSibling !== after)
            list.insertBefore(drag, after);
        } else if (list.lastElementChild !== drag) {
          list.appendChild(drag);
        }
      });
      list.addEventListener("drop", (e) => {
        if (!this._dragItem) return;
        e.preventDefault();
        this._dropped = true;
      });
    }
    list.innerHTML = "";
    state.events.forEach((ev, i) => {
      const item = document.createElement("div");
      item.className =
        "evItem" +
        (ev === state.selectedEv ? " is-on" : "");
      item.dataset.type = ev.type;
      const grip = document.createElement("span");
      grip.className = "evGrip";
      grip.textContent = "";
      grip.title = "드래그하여 순서 변경";
      grip.addEventListener(
        "mousedown",
        () => (item.draggable = true),
      );
      const b = document.createElement("button");
      b.type = "button";
      b.className =
        "evRow" + (ev === state.selectedEv ? " is-on" : "");
      b.textContent = this.eventLabel(ev);
      b.addEventListener("click", () =>
        this.selectEvent(i),
      );
      // 드래그 손잡이와 이름 사이: 이벤트 모양 (클릭하면 모양 변경)
      const shapeBtn = document.createElement(
        this.hasShape(ev) ? "button" : "span",
      );
      shapeBtn.className = "evShape";
      if (this.hasShape(ev)) {
        shapeBtn.type = "button";
        shapeBtn.title = "이벤트 모양 변경";
        let defs = "";
        let fill =
          ev.type === "a"
            ? "var(--color-a)"
            : ev.type === "b"
              ? "var(--color-b)"
              : "currentColor";
        if (ev.type === "both") {
          const gid = "evlistgrad" + i;
          defs = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--color-a)"/><stop offset="1" style="stop-color:var(--color-b)"/></linearGradient></defs>`;
          fill = `url(#${gid})`;
        }
        shapeBtn.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${defs}<g style="fill:${fill}">${ShapeFactory.getMarkup(ev.shape || "circle")}</g></svg>`;
        shapeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.openEventShapePopup(ev, shapeBtn);
        });
      }
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "evDel";
      delBtn.title = "이벤트 삭제";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const at = state.events.indexOf(ev);
        if (at < 0) return;
        state.events.splice(at, 1);
        if (state.selectedEv === ev)
          state.selectedEv = null;
        Renderer.renderTimeline();
      });
      // 위/아래 화살표로 순서 변경 (드래그 앤 드롭과 병행)
      const moveBtn = (label, title, delta, disabled) => {
        const mb = document.createElement("button");
        mb.type = "button";
        mb.className = "evMove";
        mb.title = title;
        mb.textContent = label;
        mb.disabled = disabled;
        mb.addEventListener("click", (e) => {
          e.stopPropagation();
          const at = state.events.indexOf(ev);
          const to = at + delta;
          if (at < 0 || to < 0 || to >= state.events.length)
            return;
          state.events.splice(
            to,
            0,
            state.events.splice(at, 1)[0],
          );
          Renderer.renderTimeline();
        });
        return mb;
      };
      item.append(
        grip,
        shapeBtn,
        b,
        moveBtn("↑", "위로 이동", -1, i === 0),
        moveBtn(
          "↓",
          "아래로 이동",
          1,
          i === state.events.length - 1,
        ),
        delBtn,
      );
      item._ev = ev;
      item.addEventListener("dragstart", (e) => {
        if (!item.draggable) return;
        this._dragItem = item;
        this._dropped = false;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(i));
        // 드래그 이미지가 만들어진 뒤 반투명 처리
        setTimeout(
          () => item.classList.add("is-dragging"),
          0,
        );
      });
      item.addEventListener("dragend", () => {
        item.draggable = false;
        item.classList.remove("is-dragging");
        const committed = this._dropped;
        this._dragItem = null;
        this._dropped = false;
        if (committed) {
          const order = [...list.children]
            .map((c) => c._ev)
            .filter(Boolean);
          const changed =
            order.length === state.events.length &&
            order.some((e2, k) => e2 !== state.events[k]);
          if (changed) {
            state.events.splice(
              0,
              state.events.length,
              ...order,
            );
            Renderer.renderTimeline();
            return;
          }
        }
        this.refreshEventPanel(); // 취소/변경 없음 → 원래 순서로 복원
      });
      list.appendChild(item);
    });
    const ev = state.selectedEv;
    const sig = ev
      ? [
          state.events.indexOf(ev),
          ev.type,
          !!ev.image,
          !!ev.imageA,
          !!ev.imageB,
        ].join("|")
      : "none";
    if (sig === this._evSig) return;
    this._evSig = sig;
    this.buildEventForm(ev);
  },

  hasShape(ev) {
    return (
      ev.type === "a" ||
      ev.type === "b" ||
      ev.type === "both"
    );
  },

  openEventShapePopup(ev, anchor) {
    this.closeShapePopup();
    const rect = anchor.getBoundingClientRect();
    const popup = document.createElement("div");
    popup.className = "shape-popup";
    popup.style.zIndex = "300";
    popup.style.top = `${rect.bottom + window.scrollY + 4}px`;
    popup.style.left = `${rect.left + window.scrollX}px`;
    SHAPES.forEach((sh) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shape-popup__btn";
      btn.title = sh.label;
      btn.innerHTML = `<svg viewBox="0 0 16 16"><g style="fill:var(--color-sub)">${ShapeFactory.getMarkup(sh.value)}</g></svg>`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        ev.shape = sh.value;
        this.closeShapePopup();
        Renderer.renderTimeline();
      });
      popup.appendChild(btn);
    });
    document.body.appendChild(popup);
    state.openPopup = popup;
  },

  buildEventForm(ev) {
    const form = $("evForm");
    form.innerHTML = "";
    if (!ev) {
      const p = document.createElement("p");
      p.className = "visHint";
      p.textContent =
        "타임라인의 이벤트를 클릭하거나 위 목록에서 선택하세요.";
      form.appendChild(p);
      return;
    }
    const field = (label, el) => {
      const l = document.createElement("span");
      l.className = "field-label";
      l.textContent = label;
      form.append(l, el);
    };
    const input = (
      get,
      set,
      { area = false, placeholder = "", onChange } = {},
    ) => {
      const el = document.createElement(
        area ? "textarea" : "input",
      );
      if (!area) el.type = "text";
      el.className = "sidebar__input";
      el.placeholder = placeholder;
      el.value = get() || "";
      el.addEventListener("input", () => {
        set(el.value);
        Renderer.renderTimeline();
      });
      if (onChange) {
        el.addEventListener("change", () => {
          onChange(el);
          Renderer.renderTimeline();
        });
      }
      return el;
    };
    const imageRow = (key, crop) => {
      const row = document.createElement("div");
      row.className = "ep-img";
      const lb = document.createElement("label");
      lb.className = "imgBtn";
      const t = document.createElement("span");
      t.textContent = ev[key]
        ? "이미지 변경"
        : "이미지 추가";
      const fi = document.createElement("input");
      fi.type = "file";
      fi.accept = "image/*";
      fi.addEventListener("change", () => {
        const f = fi.files && fi.files[0];
        if (!f) return;
        const done = (url) => {
          ev[key] = url;
          ev[key + "View"] = null;
          Renderer.renderTimeline();
        };
        if (crop) Utils.fitImage(f).then(done);
        else {
          const rd = new FileReader();
          rd.onload = () => done(rd.result);
          rd.readAsDataURL(f);
        }
      });
      lb.append(t, fi);
      row.appendChild(lb);
      if (ev[key]) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "imgDel";
        del.textContent = "삭제";
        del.addEventListener("click", () => {
          ev[key] = "";
          Renderer.renderTimeline();
        });
        row.appendChild(del);
      }
      return row;
    };

    if (ev.type === "year") {
      field(
        "구분선",
        input(
          () => ev.year,
          (v) => (ev.year = v.trim()),
          { placeholder: "구분선" },
        ),
      );
    } else if (ev.type === "photo") {
      const l = document.createElement("span");
      l.className = "field-label";
      l.textContent = "사진";
      form.append(l, imageRow("image", false));
    } else {
      const k = ev.type === "b" ? "B" : "A";
      field(
        "사건명",
        input(
          () => ev["name" + k],
          (v) => (ev["name" + k] = v.trim()),
          { placeholder: "사건명" },
        ),
      );
      field(
        "날짜",
        input(
          () => ev.date,
          (v) => (ev.date = v.trim()),
          {
            placeholder: "MM.DD",
            onChange: (el) => {
              ev.date = Utils.formatDateToEnglish(
                el.value.trim(),
              );
              el.value = ev.date;
            },
          },
        ),
      );
      field(
        "내용",
        input(
          () => ev["content" + k],
          (v) => (ev["content" + k] = v),
          { area: true, placeholder: "내용" },
        ),
      );
      const l = document.createElement("span");
      l.className = "field-label";
      l.textContent = "이미지";
      form.append(l, imageRow("image" + k, false));
    }
  },

  // --- 사이드바 프로필 편집 ---
  syncVisChecks() {
    document
      .querySelectorAll("[data-vis]")
      .forEach((el) => {
        const k = el.dataset.vis;
        el.checked =
          k === "birthinfo"
            ? state.showBirthInfo
            : !!state.visibility[k];
        if (k === "birthinfo")
          el.disabled = !state.visibility.agebday;
      });
  },

  syncPhotoButtons() {
    ["a", "b"].forEach((s) => {
      const has = !!state.profiles[s].photo;
      const input = document.querySelector(
        `.sidePhotoInput[data-pside="${s}"]`,
      );
      const t =
        input &&
        input.parentElement.querySelector(".imgBtn__t");
      if (t)
        t.textContent = has ? "이미지 변경" : "이미지 추가";
      const del = document.querySelector(
        `[data-photo-remove="${s}"]`,
      );
      if (del) del.hidden = !has;
    });
  },

  syncProfileForm() {
    this.syncPhotoButtons();
    this.syncVisChecks();
    document
      .querySelectorAll("[data-pfield]")
      .forEach((el) => {
        el.value =
          state.profiles[el.dataset.pside][
            el.dataset.pfield
          ] || "";
      });
    this.renderKeywordList("a");
    this.renderKeywordList("b");
  },

  renderKeywordList(side) {
    const box = document.querySelector(
      `[data-kwlist="${side}"]`,
    );
    if (!box) return;
    box.innerHTML = "";
    state.profiles[side].keywords.forEach((kw, i) => {
      const row = document.createElement("div");
      row.className = "kwRow";
      const input = document.createElement("input");
      input.type = "text";
      input.className = "sidebar__input";
      input.placeholder = "키워드";
      input.value = kw;
      input.addEventListener("input", () => {
        state.profiles[side].keywords[i] =
          input.value.trim();
        Renderer.renderProfiles();
      });
      input.addEventListener("change", () => {
        let t = input.value.trim();
        if (t && !t.startsWith("#")) t = "#" + t;
        input.value = t;
        state.profiles[side].keywords[i] = t;
        Renderer.renderProfiles();
      });
      const del = document.createElement("button");
      del.type = "button";
      del.className = "imgDel";
      del.title = "삭제";
      del.textContent = "×";
      del.addEventListener("click", () => {
        state.profiles[side].keywords.splice(i, 1);
        this.renderKeywordList(side);
        Renderer.renderProfiles();
      });
      row.append(input, del);
      box.appendChild(row);
    });
  },

  bindProfileForm() {
    document
      .querySelectorAll(".sidePhotoInput")
      .forEach((input) => {
        input.addEventListener("change", () => {
          const file = input.files && input.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            state.profiles[input.dataset.pside].photo =
              reader.result;
            state.profiles[input.dataset.pside].photoView =
              null;
            Renderer.renderProfiles();
            this.syncPhotoButtons();
          };
          reader.readAsDataURL(file);
          input.value = "";
        });
      });
    document
      .querySelectorAll("[data-photo-remove]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          state.profiles[btn.dataset.photoRemove].photo =
            "";
          Renderer.renderProfiles();
          this.syncPhotoButtons();
        });
      });
    document.addEventListener("change", (e) => {
      const el = e.target;
      const k = el.dataset && el.dataset.vis;
      if (!k) return;
      if (k === "birthinfo")
        state.showBirthInfo = el.checked;
      else state.visibility[k] = el.checked;
      this.syncVisChecks();
      this.syncBirthInfoAvailability();
      this.syncVisChecks();
      Renderer.renderProfiles();
    });
    document
      .querySelectorAll("[data-pfield]")
      .forEach((el) => {
        const side = el.dataset.pside;
        const field = el.dataset.pfield;
        el.addEventListener("input", () => {
          state.profiles[side][field] = el.value.trim();
          Renderer.renderProfiles();
        });
        el.addEventListener("change", () => {
          let t = el.value.trim();
          if (
            field === "height" &&
            t &&
            !/[a-zA-Z가-힣]/.test(t)
          )
            t += "cm";
          if (
            field === "weight" &&
            t &&
            !/[a-zA-Z가-힣]/.test(t)
          )
            t += "kg";
          el.value = t;
          state.profiles[side][field] = t;
          Renderer.renderProfiles();
        });
      });
  },

  // --- Event Binding ---
  bindEvents() {
    this.bindProfileForm();
    // Title block
    const titleBlock =
      document.querySelector(".titleblock");
    if (titleBlock) {
      titleBlock.addEventListener("focusout", (e) => {
        const f =
          e.target.dataset && e.target.dataset.tfield;
        if (f) state[f] = e.target.textContent.trim();
      });
    }

    // Top Bar & Actions
    $("saveBtn").addEventListener("click", () =>
      this.saveToBrowser(),
    );
    $("captureBtn").addEventListener("click", () =>
      this.captureTimeline(),
    );
    $("exportJsonBtn").addEventListener("click", () =>
      this.exportJSON(),
    );
    $("importJsonBtn").addEventListener("click", () =>
      DOM.importJSONInput.click(),
    );
    DOM.importJSONInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) this.importJSON(file);
      e.target.value = "";
    });

    // Reset Modal (모달 열기/닫기 UI는 유지, 초기화 기능은 비활성화)
    $("resetBtn").onclick = () =>
      DOM.resetModal.classList.add("open");
    $("mNo").onclick = () =>
      DOM.resetModal.classList.remove("open");
    $("mYes").onclick = () => {
      // 기능 비활성화됨 (this.resetAll() 호출 제거)
      DOM.resetModal.classList.remove("open");
    };

    // Font Selectors

    // Color Pickers (Coloris)
    if (window.Coloris) {
      Coloris({
        el: ".coloris-input",
        theme: "polaroid",
        themeMode: "light",
        format: "hex",
        alpha: false,
        clearButton: false,
        closeButton: false,
        swatches: [],
      });
    }

    const bindColorSync = (pickerId, cssVar) => {
      const picker = $(pickerId);
      picker.addEventListener("input", () => {
        DOM.root.style.setProperty(cssVar, picker.value);
      });
      picker.addEventListener("change", () => {
        DOM.root.style.setProperty(cssVar, picker.value);
      });
    };
    bindColorSync("fColorA", "--color-a");
    bindColorSync("fColorB", "--color-b");

    // Checkboxes
    $("fVisBirthInfo").addEventListener("change", (e) => {
      state.showBirthInfo = e.target.checked;
      Renderer.renderProfiles();
    });

    this.VISIBILITY_CHECKBOXES.forEach(({ id, key }) => {
      $(id).addEventListener("change", (e) => {
        state.visibility[key] = e.target.checked;
        if (id === "fVisAgeBday")
          this.syncBirthInfoAvailability();
        Renderer.renderProfiles();
      });
    });

    // Add Buttons (Panel)
    $("addKeywordABtn").addEventListener("click", () => {
      state.profiles.a.keywords.push("");
      this.renderKeywordList("a");
      Renderer.renderProfiles();
    });
    $("addKeywordBBtn").addEventListener("click", () => {
      state.profiles.b.keywords.push("");
      this.renderKeywordList("b");
      Renderer.renderProfiles();
    });

    document
      .querySelectorAll("[data-add-event]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          state.events.push({
            type: btn.dataset.addEvent,
            date: "",
            nameA: "",
            contentA: "",
            imageA: "",
            nameB: "",
            contentB: "",
            imageB: "",
            shape: DOM.shapeSelect.value,
          });
          Renderer.renderTimeline();
        });
      });

    $("addYearBtn").addEventListener("click", () => {
      state.events.push({ type: "year", year: "" });
      Renderer.renderTimeline();
    });

    $("addPhotoBtn").addEventListener("click", () => {
      state.events.push({ type: "photo", image: "" });
      Renderer.renderTimeline();
    });

    DOM.lineStyleSelect.addEventListener("change", (e) => {
      this.applyLineStyle(e.target.value);
    });

    DOM.shapeSelect.addEventListener("change", (e) => {
      const shape = e.target.value;
      state.events.forEach((ev) => {
        if (ev.type !== "year") ev.shape = shape;
      });
      Renderer.renderTimeline();
    });

    // Profiles Delegation
    DOM.profiles.addEventListener("focusout", (e) => {
      const el = e.target;
      const side = el.dataset && el.dataset.side;
      if (!side) return;

      if (el.dataset.field) {
        let text = el.textContent.trim();
        const field = el.dataset.field;
        if (
          field === "height" &&
          text &&
          !/[a-zA-Z가-힣]/.test(text)
        )
          text += "cm";
        if (
          field === "weight" &&
          text &&
          !/[a-zA-Z가-힣]/.test(text)
        )
          text += "kg";
        state.profiles[side][field] = text;
        Renderer.renderProfiles();
        App.syncProfileForm();
      } else if (
        el.classList.contains("keyword-chip__text")
      ) {
        let text = el.textContent.trim();
        if (text && !text.startsWith("#"))
          text = "#" + text;
        state.profiles[side].keywords[
          Number(el.dataset.kwidx)
        ] = text;
        Renderer.renderProfiles();
      }
    });

    DOM.profiles.addEventListener("click", (e) => {
      const del = e.target.closest(".keyword-chip__delete");
      if (!del) return;
      state.profiles[del.dataset.side].keywords.splice(
        Number(del.dataset.kwidx),
        1,
      );
      Renderer.renderProfiles();
    });

    DOM.profiles.addEventListener("change", (e) => {
      const input = e.target.closest(
        ".profile-photo-input",
      );
      if (!input || !input.files || !input.files[0]) return;
      const side = input.dataset.side;
      const reader = new FileReader();
      reader.onload = () => {
        state.profiles[side].photo = reader.result;
        state.profiles[side].photoView = null;
        Renderer.renderProfiles();
      };
      reader.readAsDataURL(input.files[0]);
    });

    // 이벤트 클릭 → 사이드바에서 편집
    DOM.timeline.addEventListener("click", (e) => {
      if (e.target.closest(".event__dot")) return;
      const evEl = e.target.closest(".event");
      if (evEl)
        this.selectEvent(Number(evEl.dataset.index));
    });

    // Timeline Delegation & Actions
    DOM.timeline.addEventListener("click", (e) => {
      const imgDelBtn = e.target.closest(
        ".content-image__delete",
      );
      if (imgDelBtn) {
        const idx = Number(imgDelBtn.dataset.index);
        const side = imgDelBtn.dataset.side;
        if (side === "A") state.events[idx].imageA = "";
        else if (side === "B")
          state.events[idx].imageB = "";
        else state.events[idx].image = "";
        Renderer.renderTimeline();
        return;
      }

      const dot = e.target.closest(".event__dot");
      if (dot) {
        e.stopPropagation();
        this.closeShapePopup();

        const idx = Number(
          dot.closest(".event").dataset.index,
        );
        const rect = dot.getBoundingClientRect();
        const popup = document.createElement("div");
        popup.className = "shape-popup";
        popup.style.top = `${rect.bottom + window.scrollY + 6}px`;
        popup.style.left = `${rect.left + window.scrollX - 54}px`;

        SHAPES.forEach((s) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "shape-popup__btn";
          btn.title = s.label;
          btn.innerHTML = `<svg viewBox="0 0 16 16"><g style="fill:var(--color-sub)">${ShapeFactory.getMarkup(s.value)}</g></svg>`;
          btn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            state.events[idx].shape = s.value;
            this.closeShapePopup();
            Renderer.renderTimeline();
          });
          popup.appendChild(btn);
        });

        document.body.appendChild(popup);
        state.openPopup = popup;
      }
    });

    DOM.timeline.addEventListener("change", (e) => {
      const input = e.target.closest(
        ".content-photo-input",
      );
      if (!input || !input.files || !input.files[0]) return;

      const idx = Number(input.dataset.index);
      const side = input.dataset.side;
      const file = input.files[0];

      if (side === "node") {
        Utils.fitImage(file).then((dataUrl) => {
          state.events[idx].image = dataUrl;
          state.events[idx].imageView = null;
          Renderer.renderTimeline();
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (side === "A")
          state.events[idx].imageA = reader.result;
        else state.events[idx].imageB = reader.result;
        Renderer.renderTimeline();
      };
      reader.readAsDataURL(file);
    });

    DOM.timeline.addEventListener("focusout", (e) => {
      const el = e.target;
      const field = el.dataset && el.dataset.field;
      if (!field) return;

      const idx = Number(el.dataset.index);
      const text = el.textContent.trim();

      if (field === "date-left" || field === "date-right") {
        const formatted = Utils.formatDateToEnglish(text);
        state.events[idx].date = formatted;
        DOM.timeline
          .querySelectorAll(
            `[data-index="${idx}"][data-field="date-left"], [data-index="${idx}"][data-field="date-right"]`,
          )
          .forEach((twin) => {
            if (twin.textContent !== formatted)
              twin.textContent = formatted;
          });
      } else if (field === "year") {
        state.events[idx].year = text;
      } else if (
        field === "contentA" ||
        field === "contentB"
      ) {
        state.events[idx][field] = el.innerHTML.trim();
      } else {
        state.events[idx][field] = text;
      }
    });

    // Global Key & Text Listeners
    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const el = e.target;
        if (el.getAttribute("contenteditable") === "true") {
          const field = el.dataset.field;
          if (
            ![
              "nameA",
              "nameB",
              "contentA",
              "contentB",
            ].includes(field)
          ) {
            e.preventDefault();
            el.blur();
          }
        }
      }
    });

    document.addEventListener("paste", (e) => {
      const el = e.target;
      if (
        !el ||
        el.getAttribute("contenteditable") !== "true"
      )
        return;
      e.preventDefault();
      const text = (
        e.clipboardData || window.clipboardData
      ).getData("text/plain");
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      selection.deleteFromDocument();
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(text));
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    });

    document.addEventListener("selectionchange", () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed)
        FormatToolbar.hide();
    });

    DOM.timeline.addEventListener("mouseup", () =>
      setTimeout(() => FormatToolbar.show(), 0),
    );
    DOM.timeline.addEventListener("keyup", () =>
      setTimeout(() => FormatToolbar.show(), 0),
    );

    document.addEventListener("mousedown", (e) => {
      if (
        !e.target.closest(
          ".format-toolbar, .event__content--a, .event__content--b",
        )
      )
        FormatToolbar.hide();
    });

    document.addEventListener("click", () =>
      this.closeShapePopup(),
    );
  },
};

// Initialize Application when DOM ready
document.addEventListener("DOMContentLoaded", () =>
  App.init(),
);

// sidebar tabs navigation
function setView(v) {
  const vb = document.getElementById("visBox");
  const tp = document.getElementById("panel-" + v);
  if (vb && tp && (v === "profileA" || v === "profileB"))
    tp.appendChild(vb);
  document.querySelectorAll(".tabBtn").forEach((x) => {
    x.classList.toggle("active", x.dataset.tab === v);
  });
  document.querySelectorAll(".tab-panel").forEach((p) => {
    p.classList.toggle("active", p.id === "panel-" + v);
  });
}
document.querySelectorAll(".tabBtn").forEach((b) => {
  b.onclick = () => setView(b.dataset.tab);
});

// sidebar close / open
(function () {
  const sbs = document.querySelectorAll(
      ".sidebar, .appbar",
    ),
    ob = $("openBtn");
  $("closeBtn").addEventListener("click", () => {
    sbs.forEach((el) => (el.hidden = true));
    ob.hidden = false;
    document.body.classList.add("sidebar-closed");
  });
  ob.addEventListener("click", () => {
    sbs.forEach((el) => (el.hidden = false));
    ob.hidden = true;
    document.body.classList.remove("sidebar-closed");
  });
})();

// ===== 밝은 화면 / 어두운 화면 모드 =====
(function () {
  const btn = $("themeBtn"),
    KEY = "oc-timeline-ui-theme";
  function apply(light) {
    const changed =
      document.body.classList.contains("light") !== light;
    document.body.classList.toggle("light", light);
    if (changed) BaseUI.syncThemeColors(light);
    const t = light
      ? "어두운 화면 모드로 전환"
      : "밝은 화면 모드로 전환";
    btn.setAttribute("aria-label", t);
    btn.title = t;
    btn.setAttribute("aria-pressed", String(light));
  }
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch (e) {}
  apply(saved === "light");
  btn.addEventListener("click", () => {
    const light =
      !document.body.classList.contains("light");
    apply(light);
    try {
      localStorage.setItem(KEY, light ? "light" : "dark");
    } catch (e) {}
  });
})();
