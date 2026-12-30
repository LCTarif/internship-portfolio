(function () {
  "use strict";

  var D = window.PORTFOLIO;
  var A = D.assignment;
  var A2 = D.assignment2;
  var A3 = D.assignment3;
  var A4 = D.assignment4;
  var A5 = D.assignment5;
  var A6 = D.assignment6;
  var A7 = D.assignment7;
  var A8 = D.assignment8;
  var MORE = D.moreAssignments || [];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Helpers
     --------------------------------------------------------- */

  /**
   * Build a DOM element. Strings become text nodes (never parsed as HTML).
   * @param {string} tag
   * @param {Object} [attrs]
   * @param {...(Node|string|Array|null)} children
   */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === "class") el.className = v;
        else if (k === "text") el.textContent = v;
        else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? "" : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) return c.forEach(function (x) { append(el, x); });
    el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }

  var SVG_NS = "http://www.w3.org/2000/svg";
  /** Inline icon from the sprite in index.html. */
  function icon(name) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    var use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#i-" + name);
    svg.appendChild(use);
    return svg;
  }

  function $(id) { return document.getElementById(id); }

  /** Parse "YYYY-MM-DD" as a local date. */
  function parseDate(s) {
    var p = s.split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  var fmtLong = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  var fmtShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  var fmtFull = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  function dateRange(entries) {
    var ds = entries.map(function (e) { return e.date; }).sort();
    var a = parseDate(ds[0]), b = parseDate(ds[ds.length - 1]);
    if (ds[0] === ds[ds.length - 1]) return fmtShort.format(a) + " " + a.getFullYear();
    return fmtShort.format(a) + " – " + fmtShort.format(b) + " " + b.getFullYear();
  }

  var TYPES = {
    training: { label: "Training", plural: "Training", icon: "board" },
    session: { label: "Session", plural: "Sessions", icon: "video" },
    live: { label: "Live event", plural: "Live events", icon: "live" },
    meeting: { label: "Meeting", plural: "Meetings", icon: "users" },
    task: { label: "Task", plural: "Tasks", icon: "file" }
  };

  /* ---------------------------------------------------------
     Theme + header
     --------------------------------------------------------- */
  var root = document.documentElement;
  var topbar = $("topbar");

  // Dark / light switch. The choice is kept in localStorage; index.html applies it before the first paint.
  var themeBtn = $("themeToggle");
  function applyTheme(theme) {
    var other = theme === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", theme);
    themeBtn.setAttribute("aria-label", "Switch to " + other + " mode");
    $("themeText").textContent = other === "light" ? "Light mode" : "Dark mode";
    document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#0a0d13" : "#f3f6fb");
  }
  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark");
  themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("internship-theme", next); } catch (e) { /* storage blocked: lasts until reload */ }
  });

  function onScroll() { topbar.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var nav = $("nav");
  var menuBtn = $("menuToggle");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !e.target.closest("#nav, #menuToggle")) setMenu(false);
  });

  /* ---------------------------------------------------------
     Hero, about
     --------------------------------------------------------- */
  var P = D.profile;
  var weeksLogged = D.weeks.filter(function (w) {
    return D.entries.some(function (e) { return e.week === w.n; });
  }).length;

  var toolSet = {};
  A.systems.forEach(function (s) { s.tools.split(" & ").forEach(function (t) { toolSet[t.split(" ")[0]] = 1; }); });
  A2.tools.forEach(function (t) { toolSet[t.name] = 1; });
  [A5, A6, A7, A8].concat(MORE).reduce(function (all, a) { return all.concat(a.tools); }, []).forEach(function (t) { toolSet[t] = 1; });

  var heroStats = [
    { v: D.entries.length, l: "Activities logged" },
    { v: weeksLogged, l: "Weeks documented" },
    { v: [A, A2, A3, A4, A5, A6, A7, A8].concat(MORE).length, l: "Assignments completed" },
    { v: Object.keys(toolSet).length, l: "AI & testing tools used" }
  ];
  heroStats.forEach(function (s) {
    $("heroStats").appendChild(h("div", null, h("dt", { text: s.l }), h("dd", { "data-count": s.v, text: String(s.v) })));
  });

  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };
  $("heroWeek").textContent = "Week " + pad2(weeksLogged) + " of " + D.totalWeeks + " · internship in progress";

  [
    ["Organisation", P.org + " (" + P.orgShort + ")"],
    ["Wing", P.wing],
    ["Position", P.role],
    ["Joined", fmtLong.format(parseDate(P.started))],
    ["Duration", D.totalWeeks + " weeks"]
  ].forEach(function (f) {
    $("aboutFacts").appendChild(h("div", null, h("dt", { text: f[0] }), h("dd", { text: f[1] })));
  });

  /* ---------------------------------------------------------
     Lightbox (groups of images)
     --------------------------------------------------------- */
  var lb = $("lightbox");
  var lbImg = $("lbImg");
  var lbState = { items: [], i: 0, opener: null };
  var groups = {};

  function register(group, item) {
    (groups[group] = groups[group] || []).push(item);
    return groups[group].length - 1;
  }

  /** A clickable thumbnail that opens the lightbox. */
  function thumb(group, src, alt, caption) {
    var idx = register(group, { src: src, alt: alt, caption: caption });
    return h("button", {
      class: "thumb", type: "button", "aria-label": "Enlarge image: " + (caption || alt),
      // Absolute URL: url() inside a custom property resolves against the stylesheet otherwise.
      style: "--thumb:url(" + JSON.stringify(new URL(src, document.baseURI).href) + ")",
      onclick: function (e) { openLightbox(group, idx, e.currentTarget); }
    },
      h("img", { src: src, alt: alt, loading: "lazy", decoding: "async" }),
      h("span", { class: "thumb__zoom", "aria-hidden": "true" }, icon("expand"))
    );
  }

  function showItem() {
    var it = lbState.items[lbState.i];
    lbImg.src = it.src;
    lbImg.alt = it.alt;
    $("lbCaption").textContent = it.caption || "";
    var many = lbState.items.length > 1;
    $("lbCount").textContent = many ? (lbState.i + 1) + " / " + lbState.items.length : "";
    lb.querySelectorAll(".lightbox__nav").forEach(function (b) { b.hidden = !many; });
  }
  function openLightbox(group, i, opener) {
    lbState = { items: groups[group], i: i, opener: opener };
    showItem();
    if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
    document.body.style.overflow = "hidden";
  }
  function step(d) {
    lbState.i = (lbState.i + d + lbState.items.length) % lbState.items.length;
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    showItem();
  }
  function afterClose() {
    document.body.style.overflow = "";
    var opener = lbState.opener;
    lbState.opener = null;
    if (opener) opener.focus();
  }
  function closeLightbox() {
    if (lb.open) lb.close();
    afterClose();
  }
  // Esc closes the dialog natively; restore scroll and focus then too.
  lb.addEventListener("close", afterClose);
  lb.addEventListener("click", function (e) {
    var act = e.target.closest("[data-lb]");
    if (act) {
      var a = act.getAttribute("data-lb");
      if (a === "close") closeLightbox(); else step(a === "next" ? 1 : -1);
    } else if (e.target === lb || e.target.classList.contains("lightbox__frame")) {
      closeLightbox();
    }
  });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" && lbState.items.length > 1) step(1);
    if (e.key === "ArrowLeft" && lbState.items.length > 1) step(-1);
  });

  /* ---------------------------------------------------------
     Journey timeline + filters
     --------------------------------------------------------- */
  var timeline = $("timeline");
  var filterBar = $("journeyFilters");

  D.weeks.forEach(function (w) {
    var list = D.entries
      .filter(function (e) { return e.week === w.n; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var empty = list.length === 0;
    var nn = (w.n < 10 ? "0" : "") + w.n;

    var label = h("div", { class: "week__label" },
      h("div", { class: "week__num" }, h("small", { text: "Week" }), nn),
      w.title ? h("p", { class: "week__title", text: w.title }) : null,
      h("p", { class: "week__meta", text: empty ? "Not logged yet" : dateRange(list) + " · " + list.length + (list.length === 1 ? " activity" : " activities") })
    );

    var body = h("div", { class: "week__entries" });
    if (empty) {
      body.appendChild(h("div", { class: "empty" },
        h("span", { class: "empty__icon" }, icon("clock")),
        h("p", null, h("strong", { text: "Coming soon" }), "Sessions and tasks from week " + w.n + " will be added here.")
      ));
    }
    list.forEach(function (e) { body.appendChild(entryCard(e)); });

    timeline.appendChild(h("section", {
      class: "week reveal" + (empty ? " week--empty" : ""), "data-week": w.n, "aria-label": "Week " + w.n
    }, label, body));
  });

  var lastWeek = D.weeks.length ? D.weeks[D.weeks.length - 1].n : 0;
  if (D.totalWeeks > lastWeek) {
    var from = lastWeek + 1, pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var left = D.totalWeeks - lastWeek;
    timeline.appendChild(h("section", { class: "week week--empty reveal", "aria-label": "Upcoming weeks" },
      h("div", { class: "week__label" },
        h("div", { class: "week__num" }, h("small", { text: "Weeks" }), from === D.totalWeeks ? pad(from) : pad(from) + "–" + pad(D.totalWeeks)),
        h("p", { class: "week__meta", text: left + (left === 1 ? " week" : " weeks") + " to go" })
      ),
      h("div", { class: "week__entries" },
        h("div", { class: "empty" },
          h("span", { class: "empty__icon" }, icon("clock")),
          h("p", null, h("strong", { text: "Coming soon" }),
            "Week " + from + (from === D.totalWeeks ? "" : " to week " + D.totalWeeks) + " of my " + D.totalWeeks + "-week internship will be added here, week by week.")
        )
      )
    ));
  }

  function entryCard(e) {
    var t = TYPES[e.type] || TYPES.session;
    var d = parseDate(e.date);
    var extra = [];
    if (e.points) {
      extra.push(h("table", { class: "mini-compare" },
        h("thead", null, h("tr", null, (e.pointsHead || ["Traditional software", "AI system"]).map(function (t) { return h("th", { scope: "col", text: t }); }))),
        h("tbody", null, e.points.map(function (p) { return h("tr", null, h("td", { text: p[0] }), h("td", { text: p[1] })); }))
      ));
    }
    if (e.quote) extra.push(h("blockquote", { class: "entry__quote", text: "“" + e.quote + "”" }));

    var actions = [];
    if (e.deck) {
      var group = "deck-" + e.date + "-" + slug(e.title);
      e.deck.slides.forEach(function (sl) { register(group, { src: sl.src, alt: sl.caption, caption: sl.caption }); });
      if (e.deck.slides.length) actions.push(h("button", {
        class: "btn btn--primary btn--sm", type: "button",
        onclick: function (ev) { openLightbox(group, 0, ev.currentTarget); }
      }, icon("board"), e.deck.label || "View slides", h("span", { class: "btn__meta", text: String(e.deck.slides.length) })));
      if (e.deck.pdf) actions.push(h("a", { class: "btn " + (e.deck.slides.length ? "btn--ghost" : "btn--primary") + " btn--sm", href: e.deck.pdf, target: "_blank", rel: "noopener" },
        icon("file"), e.deck.pdfLabel || "PDF", e.deck.pdfLabel ? h("span", { class: "btn__meta", text: "PDF" }) : null));
      if (e.deck.pptx) actions.push(h("a", { class: "btn btn--ghost btn--sm", href: e.deck.pptx, download: "" }, icon("download"), "PPTX"));
    }
    if (e.link) {
      actions.push(e.link.external
        ? h("a", { class: "btn btn--ghost btn--sm", href: e.link.href, target: "_blank", rel: "noopener" }, e.link.label, icon("external"))
        : h("a", { class: "btn btn--ghost btn--sm", href: e.link.href, "data-goto": e.link.href }, e.link.label, icon("arrow")));
    }
    if (actions.length) extra.push(h("div", { class: "entry__actions" }, actions));

    return h("article", { class: "entry", "data-type": e.type },
      thumb("journey", e.image, e.alt, e.title + ": " + e.caption),
      h("div", { class: "entry__body" },
        h("div", { class: "entry__meta" },
          h("span", { class: "type" }, icon(t.icon), t.label),
          h("time", { class: "entry__date", datetime: e.date }, icon("calendar"), fmtLong.format(d))
        ),
        h("h3", { text: e.title }),
        h("p", { class: "entry__summary", text: e.summary }),
        extra,
        h("div", { class: "entry__facts" }, (e.facts || []).map(function (f) { return h("span", { class: "tag", text: f }); }))
      )
    );
  }

  var counts = D.entries.reduce(function (acc, e) { acc[e.type] = (acc[e.type] || 0) + 1; return acc; }, {});
  var filters = [{ key: "all", label: "All", n: D.entries.length }].concat(
    Object.keys(TYPES).filter(function (k) { return counts[k]; }).map(function (k) {
      return { key: k, label: TYPES[k].plural, n: counts[k] };
    })
  );
  filters.forEach(function (f, i) {
    filterBar.appendChild(h("button", {
      class: "chip", type: "button", "aria-pressed": i === 0 ? "true" : "false", "data-filter": f.key,
      onclick: function () { applyFilter(f.key); }
    }, f.label, h("span", { class: "chip__n", text: String(f.n) })));
  });

  // The journey shows one week at a time (the latest by default) or all weeks, combined with the type filter.
  var loggedWeeks = D.weeks.filter(function (w) { return D.entries.some(function (e) { return e.week === w.n; }); });
  var latestWeek = loggedWeeks.length ? String(loggedWeeks[loggedWeeks.length - 1].n) : "all";
  var view = { type: "all", week: latestWeek };

  function refreshJourney() {
    timeline.querySelectorAll(".week").forEach(function (sec) {
      var wn = sec.getAttribute("data-week");
      if (!wn) { // the "coming soon" block for future weeks
        sec.hidden = view.type !== "all" || (view.week !== "all" && view.week !== latestWeek);
        return;
      }
      var any = false;
      sec.querySelectorAll(".entry").forEach(function (en) {
        var show = view.type === "all" || en.getAttribute("data-type") === view.type;
        en.hidden = !show;
        if (show) any = true;
      });
      sec.hidden = (view.week !== "all" && wn !== view.week) || (view.type !== "all" && !any);
      if (!sec.hidden) sec.classList.add("is-in");
    });
    var shown = timeline.querySelectorAll(".week[data-week]:not([hidden]) .entry:not([hidden])").length;
    weekNote.textContent = shown ? "" : "No activities of this type in this week. Try “All weeks”.";
  }

  function applyFilter(key) {
    view.type = key;
    filterBar.querySelectorAll(".chip").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-filter") === key));
    });
    refreshJourney();
  }

  var weekBar = h("div", { class: "weekbar", role: "group", "aria-label": "Choose a week" });
  var weekNote = h("p", { class: "weekbar__note muted small", role: "status" });
  function selectWeek(w) {
    view.week = w;
    weekBar.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-w") === w)); });
    refreshJourney();
  }
  loggedWeeks.concat([{ n: "all" }]).forEach(function (w) {
    var n = w.n === "all" ? D.entries.length : D.entries.filter(function (e) { return e.week === w.n; }).length;
    weekBar.appendChild(h("button", {
      class: "weekbar__btn", type: "button", "data-w": String(w.n), "aria-pressed": String(String(w.n) === latestWeek),
      onclick: function () { selectWeek(String(w.n)); }
    },
      h("span", { class: "weekbar__k mono", text: w.n === "all" ? "All" : "Week" }),
      h("b", { text: w.n === "all" ? "weeks" : (w.n < 10 ? "0" : "") + w.n }),
      h("span", { class: "weekbar__n mono", text: n + (n === 1 ? " log" : " logs") })
    ));
  });
  timeline.parentNode.insertBefore(weekBar, timeline);
  timeline.parentNode.insertBefore(weekNote, timeline);
  refreshJourney();
  // Start with the latest week in view.
  function showLatestWeek() { weekBar.scrollLeft = weekBar.scrollWidth; }
  showLatestWeek();
  window.addEventListener("load", showLatestWeek);

  /* ---------------------------------------------------------
     Assignment header + tabs
     --------------------------------------------------------- */
  $("assignTitle").textContent = A.title;
  $("assignSub").textContent = A.subtitle + " · Submitted by " + P.name + ", " + P.role;
  $("reportLink").href = A.report;
  $("shotsLink").href = A.screenshots;

  var tabs = Array.prototype.slice.call(document.querySelectorAll('#a1 [role="tab"]'));
  function selectTab(tab, focus, updateHash) {
    if (updateHash) {
      try { history.replaceState(null, "", "#step-" + (tabs.indexOf(tab) + 1)); } catch (e) {}
    }
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = $(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) {
        panel.classList.remove("is-entering"); void panel.offsetWidth; panel.classList.add("is-entering");
        if (panel.id === "panel-3") animateBars();
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(t, false, true); });
    t.addEventListener("keydown", function (e) {
      var j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true, true); }
    });
  });

  /* ---------------------------------------------------------
     Assignment switcher (01 / 02)
     --------------------------------------------------------- */
  /** One content block of a data-driven assignment panel (see moreAssignments in data.js). */
  function buildBlock(el, a, b) {
    if (b.head) el.appendChild(h("h4", { class: "sub-title" + (b.first ? " sub-title--first" : ""), text: b.head }));
    if (b.lead) el.appendChild(h("p", { class: "panel-lead", text: b.lead }));
    if (b.quote) el.appendChild(h("blockquote", { class: "verdict" }, "“" + b.quote + "”", h("cite", { text: "From my report" })));
    if (b.note) el.appendChild(h("p", { class: "muted small sub-after", text: b.note }));
    var box;
    if (b.tiles) { box = h("div", { class: "tiles" }); tileRow(box, b.tiles); el.appendChild(box); }
    if (b.rules) { box = h("ol", { class: "rules" }); ruleList(box, b.rules); el.appendChild(box); }
    if (b.shots) { box = h("div", { class: "shots" }); shotGrid(box, "a" + a.n, b.shots); el.appendChild(box); }
    if (b.table) {
      box = h("table", { class: "compare" });
      simpleTable(box, b.table[0], b.table.slice(1));
      el.appendChild(h("div", { class: "table-wrap", tabindex: "0", role: "region", "aria-label": b.head }, box));
    }
  }

  /** Build the picker button and the panel of each assignment in moreAssignments. */
  MORE.forEach(function (a, i) {
    var id = "a" + a.n, num = pad2(a.n), latest = i === MORE.length - 1;
    $("assignSwitch").appendChild(h("button", { class: "assign-pick", role: "tab", id: "pick-" + a.n, "aria-controls": id, "aria-selected": String(latest), tabindex: latest ? null : "-1" },
      h("span", { class: "assign-pick__n mono" }, "Assignment " + num + " ", latest ? h("span", { class: "assign-pick__new", text: "Latest" }) : null),
      h("span", { class: "assign-pick__t", text: a.pick }),
      h("span", { class: "assign-pick__m", text: a.meta })));
    var panels = a.tabs.map(function (t, k) {
      var p = h("div", { class: "tabs__panel", role: "tabpanel", id: id + "panel-" + (k + 1), "aria-labelledby": id + "tab-" + (k + 1), tabindex: "0", hidden: k > 0 });
      t[1].forEach(function (b) { buildBlock(p, a, b); });
      return p;
    });
    $("a8").parentNode.insertBefore(h("div", { class: "assign-panel", id: id, role: "tabpanel", "aria-labelledby": "pick-" + a.n, hidden: !latest },
      h("article", { class: "assign-hero" },
        h("div", { class: "assign-hero__copy" },
          h("p", { class: "mono assign-hero__kicker", text: P.wing + " · Assignment " + num }),
          h("h3", { text: a.title }),
          h("p", { class: "assign-hero__sub", text: a.subtitle + " · " + (a.by || "Submitted by") + " " + P.name + ", " + P.role })),
        h("div", { class: "assign-hero__actions" },
          a.report ? h("a", { class: "btn btn--primary", href: a.report, target: "_blank", rel: "noopener" }, icon("file"), " Read the report ", h("span", { class: "btn__meta", text: "PDF" })) : null,
          a.links.map(function (l) { return h("a", { class: "btn btn--ghost", href: l.href, target: "_blank", rel: "noopener" }, l.label + " ", icon("external")); }))),
      h("div", { class: "tabs" },
        h("div", { class: "tabs__list tabs__list--four", role: "tablist", "aria-label": "Assignment " + num + " sections" }, a.tabs.map(function (t, k) {
          return h("button", { class: "tab", role: "tab", id: id + "tab-" + (k + 1), "aria-controls": id + "panel-" + (k + 1), "aria-selected": String(k === 0), tabindex: k ? "-1" : null },
            h("span", { class: "tab__n", text: pad2(k + 1) }), h("span", { class: "tab__t", text: t[0] }));
        })), panels)), $("a8"));
    a.wired = wireTabs(id, playBars);
  });

  var picks = Array.prototype.slice.call(document.querySelectorAll("#assignSwitch .assign-pick"));
  function selectAssignment(n, focus) {
    picks.forEach(function (pk, i) {
      var on = i + 1 === n;
      pk.setAttribute("aria-selected", String(on));
      pk.tabIndex = on ? 0 : -1;
      var panel = $(pk.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) { panel.classList.remove("is-entering"); void panel.offsetWidth; panel.classList.add("is-entering"); }
    });
    if (n === 1 && !$("panel-3").hidden) animateBars();
    if (n === 2 && !$("a2panel-3").hidden) animateTotals();
    if (n === 4 && !$("a4panel-4").hidden) animateA4();
    if (n >= 5) document.querySelectorAll("#a" + n + " .tabs__panel:not([hidden])").forEach(playBars);
    if (focus) picks[n - 1].focus();
  }
  picks.forEach(function (pk, i) {
    pk.addEventListener("click", function () {
      selectAssignment(i + 1);
      try { history.replaceState(null, "", "#a" + (i + 1)); } catch (e) {}
    });
    pk.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var d = e.key === "ArrowRight" ? 1 : -1;
      selectAssignment((i + d + picks.length) % picks.length + 1, true);
    });
  });

  // Deep links: #a1–#a3, #step-1..3 (Assignment 01), #a2-1..5 (Assignment 02), #a3-1..5 (Assignment 03)
  function route(hash) {
    var m;
    if ((m = /^#step-([1-3])$/.exec(hash))) { selectAssignment(1); selectTab(tabs[Number(m[1]) - 1]); }
    else if ((m = /^#a2-([1-5])$/.exec(hash))) { selectAssignment(2); selectA2Tab(a2Tabs[Number(m[1]) - 1]); }
    else if ((m = /^#a3-([1-5])$/.exec(hash))) { selectAssignment(3); selectA3Tab(a3Tabs[Number(m[1]) - 1]); }
    else if ((m = /^#a4-([1-5])$/.exec(hash))) { selectAssignment(4); selectA4Tab(a4Tabs[Number(m[1]) - 1]); }
    else if ((m = /^#a5-([1-4])$/.exec(hash))) { selectAssignment(5); a5.select(a5.tabs[Number(m[1]) - 1]); }
    else if ((m = /^#a6-([1-4])$/.exec(hash))) { selectAssignment(6); a6.select(a6.tabs[Number(m[1]) - 1]); }
    else if ((m = /^#a7-([1-4])$/.exec(hash))) { selectAssignment(7); a7.select(a7.tabs[Number(m[1]) - 1]); }
    else if ((m = /^#a8-([1-4])$/.exec(hash))) { selectAssignment(8); a8.select(a8.tabs[Number(m[1]) - 1]); }
    else if ((m = /^#a(\d+)-([1-4])$/.exec(hash)) && MORE.some(function (a) { return a.n === Number(m[1]); })) {
      var more = MORE.filter(function (a) { return a.n === Number(m[1]); })[0];
      selectAssignment(more.n); more.wired.select(more.wired.tabs[Number(m[2]) - 1]);
    }
    else if ((m = /^#a(\d+)$/.exec(hash)) && picks[Number(m[1]) - 1]) { selectAssignment(Number(m[1])); }
    else return false;
    $("assignment").scrollIntoView();
    return true;
  }
  function openStepFromHash() { route(location.hash); }
  window.addEventListener("hashchange", openStepFromHash);
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-goto]");
    if (!a) return;
    var hash = a.getAttribute("data-goto");
    if (route(hash)) {
      e.preventDefault();
      try { history.replaceState(null, "", hash); } catch (err) {}
    }
  });

  /* Step 1 */
  A.concepts.forEach(function (c, i) {
    $("concepts").appendChild(h("article", { class: "card concept" },
      h("span", { class: "concept__n", text: "0" + (i + 1) }),
      h("h4", { text: c.title }),
      h("p", { text: c.body }),
      h("ul", { class: "concept__uses" }, c.uses.map(function (u) { return h("li", { text: u }); }))
    ));
  });

  /* Step 2 */
  $("promptText").textContent = A.prompt;
  A.systems.forEach(function (s) {
    $("systems").appendChild(h("article", { class: "card system" },
      h("div", { class: "system__head" },
        h("p", { class: "system__label" }, h("span", { text: s.label }), h("span", { class: "system__kind", text: s.kind })),
        h("h4", { text: s.tools })
      ),
      h("ul", null, s.notes.map(function (n) { return h("li", { text: n }); })),
      h("div", { class: "system__shots" }, s.shots.map(function (sh) {
        return thumb("systems", sh.src, sh.caption, s.label + ": " + sh.caption);
      }))
    ));
  });

  var cols = A.systems.map(function (s) { return h("th", { scope: "col" }, h("small", { text: s.label + " · " + s.kind }), s.tools); });
  $("compareTable").appendChild(h("thead", null, h("tr", null, h("th", { scope: "col", text: "Metric" }), cols)));
  $("compareTable").appendChild(h("tbody", null, A.comparison.map(function (row) {
    return h("tr", null,
      h("th", { scope: "row", text: row.metric }),
      row.cells.map(function (c, i) {
        var lvl = null;
        if (row.level) {
          var on = { None: 0, Low: 1, High: 3 }[row.level[i]];
          lvl = h("span", { class: "level" },
            h("span", { class: "level__bar", "aria-hidden": "true" }, [0, 1, 2].map(function (k) { return h("i", { class: k < on ? "on" : null }); })),
            row.level[i]);
        }
        return h("td", null, lvl, lvl ? h("br") : null, c);
      })
    );
  })));
  $("verdict").appendChild(document.createTextNode("“" + A.verdict + "”"));
  $("verdict").appendChild(h("cite", { text: "My takeaway from Step 2" }));

  /* Step 3: tiles */
  var T = A.tokens, en = T.en, bn = T.bn;
  var tpwEnIn = en.inputTokens / en.inputWords, tpwBnIn = bn.inputTokens / bn.inputWords;
  var costIncrease = (bn.costBdt / en.costBdt - 1) * 100;

  [
    { v: (tpwBnIn / tpwEnIn).toFixed(1) + "×", l: "more tokens per word in Bengali", s: tpwEnIn.toFixed(2) + " vs " + tpwBnIn.toFixed(2) + " tokens/word (prompt)" },
    { v: (bn.inputTokens + bn.outputTokens) + "", l: "total Bengali tokens", s: "vs " + (en.inputTokens + en.outputTokens) + " for the same English message" },
    { v: "+" + costIncrease.toFixed(1) + "%", l: "higher API cost", s: "≈ " + bn.costBdt.toFixed(2) + " BDT vs " + en.costBdt.toFixed(2) + " BDT per message" },
    { v: "3 bytes", l: "per Bengali character in UTF-8", s: "vs 1 byte per English letter" }
  ].forEach(function (t) {
    $("tokenTiles").appendChild(h("div", { class: "tile" }, h("p", { class: "tile__v", text: t.v }), h("p", { class: "tile__l" }, t.l, h("span", { class: "tile__sub", text: t.s }))));
  });

  /* Step 3: chart (paired bars, each row on its own scale) */
  var rows = [
    { label: "Prompt tokens", sub: "Input", en: en.inputTokens, bn: bn.inputTokens },
    { label: "Response tokens", sub: "Output", en: en.outputTokens, bn: bn.outputTokens },
    { label: "Tokens per word", sub: "Prompt", en: tpwEnIn, bn: tpwBnIn, dec: 2 },
    { label: "Tokens per word", sub: "Response", en: en.outputTokens / en.outputWords, bn: bn.outputTokens / bn.outputWords, dec: 2 },
    { label: "UTF-8 bytes", sub: "Prompt", en: en.promptBytes, bn: bn.promptBytes },
    { label: "UTF-8 bytes", sub: "Response", en: en.responseBytes, bn: bn.responseBytes }
  ];
  var fmtN = function (v, dec) { return dec ? v.toFixed(dec) : v.toLocaleString("en-US"); };
  var tip = h("div", { class: "tooltip", role: "tooltip", "aria-hidden": "true" });
  document.body.appendChild(tip);

  function showTip(target, html) {
    tip.replaceChildren.apply(tip, html);
    var r = target.getBoundingClientRect();
    tip.classList.add("is-on");
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var x = Math.min(Math.max(8, r.left + 12), window.innerWidth - tw - 8);
    var y = r.top - th - 8;
    if (y < 8) y = r.bottom + 8;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  function hideTip() { tip.classList.remove("is-on"); }
  window.addEventListener("scroll", hideTip, { passive: true });

  rows.forEach(function (r) {
    var max = Math.max(r.en, r.bn);
    var ratio = r.bn / r.en;
    var rowEl = h("div", { class: "bar-row" });
    function line(lang, v) {
      var name = lang === "en" ? "English" : "Bengali";
      var el = h("div", {
        class: "bar-line", tabindex: "0",
        "aria-label": r.label + " (" + r.sub + "), " + name + ": " + fmtN(v, r.dec)
      },
        h("span", { class: "bar bar--" + lang, "data-w": (v / max * 100).toFixed(2) + "%" }),
        h("span", { class: "bar-val", text: fmtN(v, r.dec) })
      );
      function on() {
        rowEl.classList.add("is-hover");
        showTip(el, [
          h("b", { text: r.label + " · " + r.sub }),
          h("div", null, h("span", { class: "k", style: "background:var(--en)" }), "English: " + fmtN(r.en, r.dec)),
          h("div", null, h("span", { class: "k", style: "background:var(--bn)" }), "Bengali: " + fmtN(r.bn, r.dec)),
          h("div", { text: "Bengali ÷ English: " + ratio.toFixed(2) + "×" })
        ]);
      }
      el.addEventListener("mouseenter", on);
      el.addEventListener("focus", on);
      el.addEventListener("mouseleave", hideTip);
      el.addEventListener("blur", hideTip);
      return el;
    }
    rowEl.appendChild(h("div", { class: "bar-row__label" }, r.label, h("small", { text: r.sub })));
    rowEl.appendChild(h("div", { class: "bar-row__bars" }, line("en", r.en), line("bn", r.bn)));
    rowEl.appendChild(h("div", { class: "bar-row__ratio" }, ratio.toFixed(2) + "×", h("small", { text: "Bengali" })));
    $("tokenChart").appendChild(rowEl);
  });

  var barsDone = false;
  function animateBars() {
    if (barsDone) return;
    barsDone = true;
    var bars = $("tokenChart").querySelectorAll(".bar");
    requestAnimationFrame(function () {
      bars.forEach(function (b, i) {
        b.style.transitionDelay = reduceMotion ? "0s" : (i * 40) + "ms";
        b.style.width = b.getAttribute("data-w");
      });
    });
  }

  $("tokenTable").appendChild(h("thead", null, h("tr", null,
    ["Metric", "English", "Bengali", "Bengali ÷ English"].map(function (c) { return h("th", { scope: "col", text: c }); })
  )));
  $("tokenTable").appendChild(h("tbody", null,
    [
      ["Prompt words", en.inputWords, bn.inputWords],
      ["Prompt tokens", en.inputTokens, bn.inputTokens],
      ["Response words", en.outputWords, bn.outputWords],
      ["Response tokens", en.outputTokens, bn.outputTokens],
      ["Total tokens", en.inputTokens + en.outputTokens, bn.inputTokens + bn.outputTokens],
      ["Prompt UTF-8 bytes", en.promptBytes, bn.promptBytes],
      ["Response UTF-8 bytes", en.responseBytes, bn.responseBytes],
      ["Total cost (USD)", "$" + en.costUsd, "$" + bn.costUsd, (bn.costUsd / en.costUsd).toFixed(2) + "×"],
      ["Total cost (BDT)", en.costBdt.toFixed(4), bn.costBdt.toFixed(4), (bn.costBdt / en.costBdt).toFixed(2) + "×"]
    ].map(function (r) {
      var ratio = r[3] || (r[2] / r[1]).toFixed(2) + "×";
      return h("tr", null, h("th", { scope: "row", text: r[0] }), h("td", { text: String(r[1]) }), h("td", { text: String(r[2]) }), h("td", { text: ratio }));
    })
  ));

  A.reasons.forEach(function (r, i) {
    $("reasons").appendChild(h("article", { class: "card reason" },
      h("span", { class: "reason__n", text: String(i + 1) }),
      h("h5", { text: r.title }),
      h("p", { text: r.body })
    ));
  });

  /* Step 3: UTF-8 byte counter */
  var byteInput = $("byteInput");
  var encoder = new TextEncoder();
  var byteOut = {};
  [["chars", "Characters"], ["bytes", "UTF-8 bytes"], ["ratio", "Bytes / char"], ["words", "Words"]].forEach(function (f) {
    var dd = h("dd", { text: "0" });
    byteOut[f[0]] = dd;
    $("byteReadout").appendChild(h("div", null, h("dt", { text: f[1] }), dd));
  });
  function measure() {
    var s = byteInput.value;
    var chars = Array.from(s).length;
    var bytes = encoder.encode(s).length;
    var words = s.trim() ? s.trim().split(/\s+/).length : 0;
    byteOut.chars.textContent = chars.toLocaleString("en-US");
    byteOut.bytes.textContent = bytes.toLocaleString("en-US");
    byteOut.ratio.textContent = chars ? (bytes / chars).toFixed(2) : "0";
    byteOut.words.textContent = words.toLocaleString("en-US");
  }
  var sampleBtns = document.querySelectorAll("[data-sample]");
  sampleBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-sample");
      byteInput.value = k === "clear" ? "" : A.samples[k];
      byteInput.lang = k === "bn" ? "bn" : "en";
      sampleBtns.forEach(function (x) { x.classList.toggle("is-active", x === b && k !== "clear"); });
      measure();
      if (k === "clear") byteInput.focus();
    });
  });
  byteInput.addEventListener("input", function () {
    sampleBtns.forEach(function (x) { x.classList.remove("is-active"); });
    measure();
  });
  byteInput.value = A.samples.en;
  sampleBtns[0].classList.add("is-active");
  measure();

  /* Step 3: cost estimator */
  var inTok = $("inTok"), outTok = $("outTok"), msgs = $("msgs"), fx = $("fx");
  var costOut = {};
  [["in", "Input cost"], ["out", "Output cost"], ["usd", "Total (USD)"], ["bdt", "Total (BDT)"]].forEach(function (f) {
    var dd = h("dd", { text: "–" });
    costOut[f[0]] = dd;
    $("costReadout").appendChild(h("div", { class: f[0] === "usd" || f[0] === "bdt" ? "is-total" : null }, h("dt", { text: f[1] }), dd));
  });
  function num(el, min) {
    var v = parseFloat(el.value);
    return isFinite(v) && v >= min ? v : min;
  }
  function usd(v) {
    if (v === 0) return "$0";
    if (v < 0.01) return "$" + v.toFixed(7).replace(/0+$/, "");
    return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }
  function calc() {
    var n = Math.max(1, Math.round(num(msgs, 1)));
    var ci = num(inTok, 0) / 1e6 * T.rates.input * n;
    var co = num(outTok, 0) / 1e6 * T.rates.output * n;
    var total = ci + co;
    costOut.in.textContent = usd(ci);
    costOut.out.textContent = usd(co);
    costOut.usd.textContent = usd(total);
    costOut.bdt.textContent = (total * num(fx, 0)).toLocaleString("en-US", { maximumFractionDigits: 4 }) + " BDT";
  }
  var presetBtns = document.querySelectorAll("[data-preset]");
  function preset(k) {
    inTok.value = T[k].inputTokens;
    outTok.value = T[k].outputTokens;
    presetBtns.forEach(function (b) { b.classList.toggle("is-active", b.getAttribute("data-preset") === k); });
    calc();
  }
  presetBtns.forEach(function (b) { b.addEventListener("click", function () { preset(b.getAttribute("data-preset")); }); });
  [inTok, outTok, msgs, fx].forEach(function (el) {
    el.addEventListener("input", function () {
      if (el === inTok || el === outTok) presetBtns.forEach(function (b) { b.classList.remove("is-active"); });
      calc();
    });
  });
  $("costForm").addEventListener("submit", function (e) { e.preventDefault(); });
  fx.value = T.rates.bdtPerUsd;
  preset("en");

  /* Step 3: tokenizer screenshots + conclusion */
  A.shots.forEach(function (s) {
    $("tokenShots").appendChild(h("figure", { class: "shot" },
      thumb("tokens", s.src, s.caption, s.caption),
      h("figcaption", { text: s.caption })
    ));
  });
  $("conclusion").appendChild(document.createTextNode("“" + A.conclusion + "”"));
  $("conclusion").appendChild(h("cite", { text: "From my conclusion" }));

  /* ---------------------------------------------------------
     Assignment 02: AI Tool Exploration
     --------------------------------------------------------- */
  var a2Tabs = Array.prototype.slice.call(document.querySelectorAll('#a2 [role="tab"]'));
  function selectA2Tab(tab, focus, updateHash) {
    var idx = a2Tabs.indexOf(tab);
    if (updateHash) {
      try { history.replaceState(null, "", "#a2-" + (idx + 1)); } catch (e) {}
    }
    a2Tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = $(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) {
        panel.classList.remove("is-entering"); void panel.offsetWidth; panel.classList.add("is-entering");
        if (panel.id === "a2panel-3") animateTotals();
      }
    });
    if (focus) {
      tab.focus();
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }
  a2Tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectA2Tab(t, false, true); });
    t.addEventListener("keydown", function (e) {
      var j = null;
      if (e.key === "ArrowRight") j = (i + 1) % a2Tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + a2Tabs.length) % a2Tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = a2Tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectA2Tab(a2Tabs[j], true, true); }
    });
  });

  $("a2Title").textContent = A2.title;
  $("a2Sub").textContent = A2.subtitle + " · Submitted by " + P.name + ", " + P.role;
  $("a2Report").href = A2.report;
  $("a2Zip").href = A2.responses;

  var fmtInt = function (v) { return v.toLocaleString("en-US"); };
  var totals = {};
  A2.tools.forEach(function (t) {
    totals[t.name] = A2.scores[t.name].reduce(function (a, b) { return a + b; }, 0);
  });
  var maxTotal = A2.criteria.length * 5;

  /* 1. Tools & task */
  A2.tools.forEach(function (t) {
    $("a2Tools").appendChild(h("article", { class: "card tool" + (t.name === A2.recommended ? " is-pick" : "") },
      thumb("a2tools", t.shot, t.name + " home screen", t.name + " home screen (sidebar cropped)"),
      h("div", { class: "tool__body" },
        h("div", { class: "tool__head" },
          h("h4", { text: t.name }),
          h("span", { class: "tool__score mono", title: "Total score" }, totals[t.name] + "/" + maxTotal)
        ),
        h("p", { class: "tool__meta", text: t.company + " · " + t.about }),
        h("p", { class: "tool__best" }, h("span", { class: "mono", text: "Best for" }), t.best),
        h("div", { class: "tool__chips" },
          h("span", { class: "tag", text: "Images: " + t.images }),
          h("span", { class: "tag", text: "Live web: " + t.web })
        ),
        h("p", { class: "tool__note", text: t.noticed })
      )
    ));
  });

  var sc = A2.scenario;
  $("a2Scenario").appendChild(h("div", { class: "scenario__head" },
    h("span", { class: "learn__icon" }, icon("users")),
    h("div", null, h("h4", { text: sc.title }), h("p", { text: sc.text }))
  ));
  $("a2Scenario").appendChild(h("dl", { class: "scenario__facts" }, sc.facts.map(function (f) {
    return h("div", null, h("dt", { text: f[0] }), h("dd", { text: f[1] }));
  })));
  $("a2Scenario").appendChild(h("p", { class: "scenario__why" }, h("strong", { text: "Why this task: " }), sc.why));

  /* 2. Prompt */
  A2.prompt.forEach(function (part) {
    $("a2Prompt").appendChild(h("div", { class: "prompt-part" },
      h("span", { class: "prompt-part__k mono", text: part[0].toUpperCase() + ":" }),
      h("p", { class: "prompt-part__v", text: part[1] })
    ));
  });
  /** Copy `text` to the clipboard when `btn` is clicked, with a short label change as feedback. */
  function bindCopy(btn, text) {
    var label = btn.querySelector("span");
    var original = label.textContent;
    btn.addEventListener("click", function () {
      function done(ok) {
        label.textContent = ok ? "Copied" : "Couldn’t copy";
        setTimeout(function () { label.textContent = original; }, 1800);
      }
      function legacyCopy() {
        var ta = h("textarea", { class: "sr-only", "aria-hidden": "true" });
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) {}
        ta.remove();
        btn.focus();
        done(ok);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, legacyCopy);
      } else {
        legacyCopy();
      }
    });
  }
  bindCopy($("a2Copy"), A2.prompt.map(function (part) { return part[0].toUpperCase() + ":\n" + part[1]; }).join("\n\n"));
  A2.promptWhy.forEach(function (w, i) {
    $("a2Why").appendChild(h("article", { class: "card why" },
      h("span", { class: "why__n mono", text: "0" + (i + 1) + " · " + w[0] }),
      h("p", { text: w[1] })
    ));
  });
  A2.promptRules.forEach(function (r) { $("a2Rules").appendChild(h("li", { text: r })); });

  /* 3. Scores */
  var ranked = A2.tools.map(function (t) { return t.name; }).sort(function (a, b) { return totals[b] - totals[a]; });
  var low = ranked[ranked.length - 1];
  var budgetsOk = A2.budgets.filter(function (b) { return b[2] === b[3] && b[3] <= A2.budgetLimit; }).length;
  [
    { v: totals[ranked[0]] + "/" + maxTotal, l: ranked[0] + ", highest total", s: ranked[1] + " close behind at " + totals[ranked[1]] },
    { v: totals[low] + "/" + maxTotal, l: low + ", lowest total", s: "Skipped most of the required structure" },
    { v: budgetsOk + " of " + A2.budgets.length, l: "budgets added up correctly", s: "All within " + fmtInt(A2.budgetLimit) + " BDT" },
    { v: String(A2.issues.length), l: "issues found and verified", s: "See Errors & retest" }
  ].forEach(function (t) {
    $("a2Tiles").appendChild(h("div", { class: "tile" }, h("p", { class: "tile__v", text: t.v }), h("p", { class: "tile__l" }, t.l, h("span", { class: "tile__sub", text: t.s }))));
  });

  ranked.forEach(function (name) {
    var pick = name === A2.recommended;
    $("a2Totals").appendChild(h("div", {
      class: "score-row" + (pick ? " is-pick" : ""),
      role: "img", "aria-label": name + ": " + totals[name] + " out of " + maxTotal + (pick ? " (recommended)" : "")
    },
      h("span", { class: "score-row__name" }, name, pick ? h("small", { text: "Recommended" }) : null),
      h("span", { class: "score-row__track" }, h("span", { class: "score-row__fill", "data-w": (totals[name] / maxTotal * 100).toFixed(2) + "%" })),
      h("span", { class: "score-row__val mono", text: String(totals[name]) })
    ));
  });
  var totalsDone = false;
  function animateTotals() {
    if (totalsDone) return;
    totalsDone = true;
    var fills = $("a2Totals").querySelectorAll(".score-row__fill");
    void $("a2Totals").offsetWidth; // commit the 0 width first so the transition runs
    fills.forEach(function (f, i) {
      f.style.transitionDelay = reduceMotion ? "0s" : (i * 70) + "ms";
      f.style.width = f.getAttribute("data-w");
    });
  }

  var toolNames = A2.tools.map(function (t) { return t.name; });
  $("a2Matrix").appendChild(h("thead", null, h("tr", null,
    h("th", { scope: "col", text: "Criterion" }),
    toolNames.map(function (n) { return h("th", { scope: "col", class: n === A2.recommended ? "is-pick" : null, text: n }); })
  )));
  $("a2Matrix").appendChild(h("tbody", null, A2.criteria.map(function (c, ci) {
    return h("tr", null,
      h("th", { scope: "row", text: (ci + 1) + ". " + c }),
      toolNames.map(function (n) {
        var v = A2.scores[n][ci];
        return h("td", { class: "heat-" + v + (n === A2.recommended ? " is-pick" : ""), "aria-label": n + ", " + c + ": " + v + " of 5" }, h("span", { text: String(v) }));
      })
    );
  })));
  $("a2Matrix").appendChild(h("tfoot", null, h("tr", null,
    h("th", { scope: "row", text: "Total (out of " + maxTotal + ")" }),
    toolNames.map(function (n) { return h("td", { class: n === A2.recommended ? "is-pick" : null, text: String(totals[n]) }); })
  )));

  $("a2Budget").appendChild(h("thead", null, h("tr", null,
    ["Tool", "Items", "Sum of items (BDT)", "Stated total (BDT)", "Left from " + fmtInt(A2.budgetLimit) + " BDT"].map(function (c) { return h("th", { scope: "col", text: c }); })
  )));
  $("a2Budget").appendChild(h("tbody", null, A2.budgets.map(function (b) {
    return h("tr", null, h("th", { scope: "row", text: b[0] }), h("td", { text: String(b[1]) }), h("td", { text: fmtInt(b[2]) }), h("td", { text: fmtInt(b[3]) }), h("td", { text: fmtInt(A2.budgetLimit - b[3]) }));
  })));

  A2.outputs.forEach(function (o) {
    $("a2Outputs").appendChild(h("div", { class: "output" },
      h("span", { class: "output__tool", text: o[0] }),
      h("div", null, h("p", { class: "output__theme", text: o[1] }), h("p", { class: "output__info", text: o[2] }))
    ));
  });

  /* 4. Errors & retest */
  A2.issues.forEach(function (it, i) {
    $("a2Issues").appendChild(h("article", { class: "card issue" },
      h("div", { class: "issue__top" },
        h("span", { class: "issue__n mono", text: (i + 1 < 10 ? "0" : "") + (i + 1) }),
        h("span", { class: "tag", text: it.tool })
      ),
      h("h5", { text: it.title }),
      h("p", { text: it.text }),
      h("p", { class: "issue__check" }, icon("search"), h("span", null, h("strong", { text: "Verify: " }), it.check))
    ));
  });

  var RT = A2.retest;
  var BADGE = {
    "Improved": ["good", "✓"],
    "Slightly better": ["good", "✓"],
    "No change": ["warn", "–"],
    "Worse": ["bad", "✕"],
    "Not fixed": ["bad", "✕"]
  };
  $("a2Retest").appendChild(h("div", { class: "card retest__card" },
    h("p", { class: "retest__why" }, h("strong", { text: "Why " + RT.tool + ": " }), RT.why + " I kept the original prompt exactly the same and added a block of extra requirements at the end."),
    h("details", { class: "retest__added" },
      h("summary", { text: "The " + RT.added.length + " requirements I added" }),
      h("ol", null, RT.added.map(function (a) { return h("li", { text: a }); }))
    ),
    h("div", { class: "table-wrap", tabindex: "0", role: "region", "aria-label": "Original versus revised response" },
      h("table", { class: "compare retest__table" },
        h("thead", null, h("tr", null, ["Aspect", "Original response", "Revised response", "Result"].map(function (c) { return h("th", { scope: "col", text: c }); }))),
        h("tbody", null, RT.rows.map(function (r) {
          var b = BADGE[r[3]] || ["warn", "–"];
          return h("tr", null,
            h("th", { scope: "row", text: r[0] }),
            h("td", { text: r[1] }),
            h("td", { text: r[2] }),
            h("td", null, h("span", { class: "badge badge--" + b[0] }, h("span", { class: "badge__i", "aria-hidden": "true", text: b[1] }), r[3]))
          );
        }))
      )
    )
  ));
  $("a2Retest").appendChild(h("blockquote", { class: "verdict" }, "“" + RT.lesson + "”", h("cite", { text: "What the retest taught me" })));

  /* 5. Verdict */
  var V = A2.verdict;
  $("a2Pick").appendChild(h("div", { class: "pick__card" },
    h("div", { class: "pick__main" },
      h("p", { class: "mono pick__k", text: "My recommendation" }),
      h("h4", null, V.pick, h("span", { class: "pick__score mono", text: totals[V.pick] + "/" + maxTotal })),
      h("p", { class: "pick__runner", text: V.runnerUp + " is a very close second (" + totals[V.runnerUp] + "/" + maxTotal + ")." }),
      h("p", { class: "pick__reason", text: V.reason })
    ),
    h("div", { class: "pick__lists" },
      h("div", null, h("p", { class: "mono pick__lh", text: "Advantages" }), h("ul", { class: "pros" }, V.pros.map(function (x) { return h("li", { text: x }); }))),
      h("div", null, h("p", { class: "mono pick__lh", text: "Disadvantages" }), h("ul", { class: "cons" }, V.cons.map(function (x) { return h("li", { text: x }); })))
    )
  ));
  V.alternatives.forEach(function (a) {
    $("a2Alts").appendChild(h("article", { class: "card alt" },
      h("h5", null, a[0], h("span", { class: "mono alt__score", text: totals[a[0]] + "/" + maxTotal })),
      h("p", { text: a[1] })
    ));
  });
  V.workflow.forEach(function (w, i) {
    $("a2Flow").appendChild(h("li", { class: i === V.workflow.length - 1 ? "is-human" : null },
      h("span", { class: "flow__n mono", text: String(i + 1) }), h("span", { text: w })
    ));
  });
  A2.reflection.forEach(function (r) {
    $("a2Reflect").appendChild(h("article", { class: "card reflect__card" }, h("h5", { text: r.title }), h("p", { text: r.text })));
  });
  $("a2Conclusion").appendChild(document.createTextNode("“" + A2.conclusion + "”"));
  $("a2Conclusion").appendChild(h("cite", { text: "From my conclusion" }));

  /* ---------------------------------------------------------
     Assignment 03: AI + Cybersecurity Basics
     --------------------------------------------------------- */
  var a3Tabs = Array.prototype.slice.call(document.querySelectorAll('#a3 [role="tab"]'));
  function selectA3Tab(tab, focus, updateHash) {
    if (updateHash) {
      try { history.replaceState(null, "", "#a3-" + (a3Tabs.indexOf(tab) + 1)); } catch (e) {}
    }
    a3Tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = $(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) { panel.classList.remove("is-entering"); void panel.offsetWidth; panel.classList.add("is-entering"); }
    });
    if (focus) {
      tab.focus();
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }
  a3Tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectA3Tab(t, false, true); });
    t.addEventListener("keydown", function (e) {
      var j = null;
      if (e.key === "ArrowRight") j = (i + 1) % a3Tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + a3Tabs.length) % a3Tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = a3Tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectA3Tab(a3Tabs[j], true, true); }
    });
  });

  var LMH = ["", "Low", "Medium", "High"];
  var LMH_SHORT = { L: "Low", M: "Medium", H: "High" };
  /** Severity band for a likelihood × impact score (1–9). */
  function sevClass(score) { return score >= 9 ? "crit" : score >= 6 ? "high" : score >= 3 ? "med" : "low"; }
  function scorePill(score) {
    return h("span", { class: "sev sev--" + sevClass(score), title: "Risk score " + score + " of 9" }, String(score));
  }
  function lvl(v) { return h("span", { class: "lvl lvl--" + v.toLowerCase() }, v); }
  var riskById = {};
  A3.risks.forEach(function (r) { riskById[r.id] = r; });

  $("a3Title").textContent = A3.title;
  $("a3Sub").textContent = A3.subtitle + " · Submitted by " + P.name + ", " + P.role;
  $("a3Report").href = A3.report;

  /* 1. Fundamentals */
  A3.fundamentals.forEach(function (f, i) {
    $("a3Qa").appendChild(h("article", { class: "card qa" },
      h("span", { class: "qa__n mono", text: "Q" + (i + 1) }),
      h("h5", { text: f.q }),
      h("p", { text: f.a }),
      f.ex ? h("p", { class: "qa__ex" }, h("span", { class: "mono", text: "Example" }), f.ex) : null,
      f.table ? h("p", { class: "qa__ex" }, h("span", { class: "mono", text: "See below" }), "One example of each type for the recruitment platform.") : null
    ));
  });
  var CTRL_ICON = { Preventive: "shield", Detective: "search", Corrective: "check" };
  A3.controls.forEach(function (c) {
    $("a3Controls").appendChild(h("article", { class: "card ctrl" },
      h("span", { class: "learn__icon" }, icon(CTRL_ICON[c[0]] || "shield")),
      h("h5", { text: c[0] }),
      h("p", { class: "ctrl__purpose", text: c[1] }),
      h("p", { class: "ctrl__ex", text: c[2] })
    ));
  });

  /* 2. Risk assessment */
  var SC = A3.scenario;
  $("a3Scenario").appendChild(h("div", { class: "scenario__head" },
    h("span", { class: "learn__icon" }, icon("lock")),
    h("div", null, h("p", { class: "mono scenario__kicker", text: "Scenario · fictional" }), h("h4", { text: SC.title }), h("p", { text: SC.text }))
  ));
  $("a3Scenario").appendChild(h("dl", { class: "scenario__facts" }, SC.facts.map(function (f) {
    return h("div", null, h("dt", { text: f[0] }), h("dd", { text: f[1] }));
  })));
  $("a3Scenario").appendChild(h("div", { class: "local" },
    h("p", { class: "mono local__k", text: "Local details that change the risk" }),
    h("div", { class: "local__chips" }, SC.local.map(function (l) { return h("span", { class: "tag", text: l }); }))
  ));
  $("a3Scenario").appendChild(h("p", { class: "note" }, icon("alert"), h("span", { text: SC.note })));

  A3.assets.forEach(function (a, i) {
    $("a3Assets").appendChild(h("div", { class: "asset" },
      h("span", { class: "asset__n mono", text: (i + 1 < 10 ? "0" : "") + (i + 1) }),
      h("div", null, h("p", { class: "asset__name", text: a[0] }), h("p", { class: "asset__risk", text: a[1] }))
    ));
  });

  // heat map: rows = likelihood (High → Low), columns = impact (Low → High)
  var heat = $("a3Heat");
  heat.appendChild(h("div", { class: "heat-axis heat-axis--y", "aria-hidden": "true" }, h("span", { text: "Likelihood" })));
  [3, 2, 1].forEach(function (L) {
    heat.appendChild(h("div", { class: "heat-row", role: "row" },
      h("span", { class: "heat-lab", role: "rowheader", text: LMH[L] }),
      [1, 2, 3].map(function (I) {
        var ids = A3.risks.filter(function (r) { return r.L === L && r.I === I; }).map(function (r) { return r.id; });
        return h("div", {
          class: "heat-cell sev-bg--" + sevClass(L * I) + (ids.length ? " has" : ""), role: "cell",
          "aria-label": "Likelihood " + LMH[L] + ", impact " + LMH[I] + ", score " + (L * I) + (ids.length ? ": " + ids.join(", ") : ": no risks")
        },
          h("span", { class: "heat-score mono", text: String(L * I) }),
          h("span", { class: "heat-ids" }, ids.map(function (id) { return h("span", { class: "rid", text: id }); }))
        );
      })
    ));
  });
  heat.appendChild(h("div", { class: "heat-row heat-row--x", "aria-hidden": "true" },
    h("span", { class: "heat-lab" }),
    [1, 2, 3].map(function (I) { return h("span", { class: "heat-xlab", text: LMH[I] }); })
  ));
  heat.appendChild(h("p", { class: "heat-axis heat-axis--x", "aria-hidden": "true", text: "Impact" }));

  A3.ranking.forEach(function (id) {
    var r = riskById[id];
    $("a3Rank").appendChild(h("li", null,
      scorePill(r.L * r.I),
      h("div", null, h("p", { class: "rank__t" }, h("span", { class: "rid", text: r.id }), r.title), h("p", { class: "rank__why", text: r.reason }))
    ));
  });

  A3.risks.forEach(function (r) {
    $("a3Risks").appendChild(h("article", { class: "card risk" },
      h("div", { class: "risk__top" },
        h("span", { class: "rid rid--lg", text: r.id }),
        h("span", { class: "risk__meta" }, "Likelihood ", h("b", { text: LMH[r.L] }), " · Impact ", h("b", { text: LMH[r.I] })),
        scorePill(r.L * r.I)
      ),
      h("h5", { text: r.title }),
      h("p", { class: "risk__asset" }, h("span", { class: "mono", text: "Asset" }), r.asset),
      h("details", { class: "risk__more" },
        h("summary", { text: "Weakness, controls and verification" }),
        h("dl", null,
          h("dt", { text: "Possible weakness (hypothetical)" }), h("dd", { text: r.weakness }),
          h("dt", { text: "Recommended controls" }), h("dd", { text: r.controls }),
          h("dt", { text: "How to verify" }), h("dd", { text: r.verify })
        )
      )
    ));
  });

  /* 3. AI analysis */
  $("a3AiLead").textContent = "I finished my own assessment first and only then asked the AI, so I could compare the two fairly instead of copying its ideas. Tool: " + A3.aiTool + ".";
  $("a3Prompt").textContent = A3.prompt;
  bindCopy($("a3Copy"), A3.prompt);
  [
    { v: A3.compare.matched + " of " + A3.risks.length, l: "of my risks matched the AI closely", s: "Same or similar ratings and controls" },
    { v: "+1", l: "risk the AI found that I missed", s: A3.compare.aiAdded },
    { v: "+1", l: "local risk the AI missed", s: A3.compare.iAdded },
    { v: String(A3.review.length), l: "AI points corrected by human review", s: "Wrong law, unsafe tests, guessed technology" }
  ].forEach(function (t) {
    $("a3AiTiles").appendChild(h("div", { class: "tile" }, h("p", { class: "tile__v", text: t.v }), h("p", { class: "tile__l" }, t.l, h("span", { class: "tile__sub", text: t.s }))));
  });
  $("a3AiTable").appendChild(h("thead", null, h("tr", null,
    ["#", "Risk identified by the AI", "Likelihood", "Impact", "Main controls it suggested"].map(function (c) { return h("th", { scope: "col", text: c }); })
  )));
  $("a3AiTable").appendChild(h("tbody", null, A3.aiRisks.map(function (r) {
    return h("tr", null, h("th", { scope: "row", text: r[0] }), h("td", { text: r[1] }), h("td", null, lvl(LMH_SHORT[r[2]])), h("td", null, lvl(LMH_SHORT[r[3]])), h("td", { text: r[4] }));
  })));
  A3.useful.forEach(function (u) {
    $("a3Useful").appendChild(h("div", { class: "stack-item stack-item--good" },
      h("span", { class: "stack-item__i" }, icon("check")), h("div", null, h("h5", { text: u.title }), h("p", { text: u.text }))));
  });
  A3.review.forEach(function (u) {
    $("a3Review").appendChild(h("div", { class: "stack-item stack-item--warn" },
      h("span", { class: "stack-item__i" }, icon("alert")), h("div", null, h("h5", { text: u.title }), h("p", { text: u.text }))));
  });
  $("a3Final").appendChild(h("thead", null, h("tr", null,
    ["Rank", "Risk", "L", "I", "Score", "Most important control", "How to verify"].map(function (c) { return h("th", { scope: "col", text: c }); })
  )));
  $("a3Final").appendChild(h("tbody", null, A3.final.map(function (r) {
    return h("tr", { class: r[1] === "R11" ? "is-new" : null },
      h("th", { scope: "row", text: String(r[0]) }),
      h("td", null, h("span", { class: "rid", text: r[1] }), " ", r[2], r[1] === "R11" ? h("span", { class: "new-tag mono", text: "from AI" }) : null),
      h("td", { text: LMH[r[3]].charAt(0) }), h("td", { text: LMH[r[4]].charAt(0) }),
      h("td", null, scorePill(r[3] * r[4])),
      h("td", { text: r[5] }), h("td", { text: r[6] })
    );
  })));

  /* 4. Checklist */
  var CL = A3.checklist;
  var prioCount = CL.reduce(function (acc, c) { acc[c[5]] = (acc[c[5]] || 0) + 1; return acc; }, {});
  [
    { v: String(CL.length), l: "reusable security checks", s: "5 categories plus the 3 brief examples" },
    { v: String(prioCount.High || 0), l: "High priority", s: (prioCount.Medium || 0) + " Medium · " + (prioCount.Low || 0) + " Low" },
    { v: String(A3.tests.length), l: "proposed verification tests", s: A3.preRelease.length + " must pass before release" },
    { v: "0", l: "marked Pass", s: "No evidence yet, so every check stays Not Checked" }
  ].forEach(function (t) {
    $("a3CheckTiles").appendChild(h("div", { class: "tile" }, h("p", { class: "tile__v", text: t.v }), h("p", { class: "tile__l" }, t.l, h("span", { class: "tile__sub", text: t.s }))));
  });

  var groupName = {};
  A3.checklistGroups.forEach(function (g) { groupName[g[0]] = g[1]; });
  var tbody = h("tbody");
  var lastGroup = null;
  CL.forEach(function (c) {
    if (c[1] !== lastGroup) {
      tbody.appendChild(h("tr", { class: "group-row", "data-group": c[1] }, h("th", { colspan: "6", scope: "colgroup", text: groupName[c[1]] })));
      lastGroup = c[1];
    }
    tbody.appendChild(h("tr", { "data-group": c[1] },
      h("th", { scope: "row", text: String(c[0]) }),
      h("td", null, h("span", { class: "tag", text: c[2] })),
      h("td", { text: c[3] }),
      h("td", { text: c[4] }),
      h("td", null, h("span", { class: "status-badge", text: "Not Checked" })),
      h("td", null, h("span", { class: "prio prio--" + c[5].toLowerCase(), text: c[5] }))
    ));
  });
  $("a3Checklist").appendChild(h("thead", null, h("tr", null,
    ["No.", "Category", "Security requirement", "Verification method", "Status", "Priority"].map(function (c) { return h("th", { scope: "col", text: c }); })
  )));
  $("a3Checklist").appendChild(tbody);

  var groupCounts = CL.reduce(function (acc, c) { acc[c[1]] = (acc[c[1]] || 0) + 1; return acc; }, {});
  [["all", "All"]].concat(A3.checklistGroups).forEach(function (g, i) {
    $("a3CheckFilter").appendChild(h("button", {
      class: "chip", type: "button", "aria-pressed": i === 0 ? "true" : "false", "data-g": g[0],
      onclick: function () {
        $("a3CheckFilter").querySelectorAll(".chip").forEach(function (b) { b.setAttribute("aria-pressed", String(b === this)); }, this);
        tbody.querySelectorAll("tr").forEach(function (tr) { tr.hidden = g[0] !== "all" && tr.getAttribute("data-group") !== g[0]; });
      }
    }, g[1], h("span", { class: "chip__n", text: String(g[0] === "all" ? CL.length : groupCounts[g[0]]) })));
  });

  A3.tests.forEach(function (t) {
    var pre = A3.preRelease.indexOf(t[0]) > -1;
    $("a3Tests").appendChild(h("article", { class: "card test" },
      h("div", { class: "test__top" },
        h("span", { class: "rid rid--lg", text: t[0] }),
        h("span", { class: "mono test__check", text: "Check " + t[2] }),
        pre ? h("span", { class: "pre-tag mono", text: "Before release" }) : null
      ),
      h("h5", { text: t[1] }),
      h("p", { class: "test__steps", text: t[3] }),
      h("p", { class: "test__exp" }, h("span", { class: "mono", text: "Expected" }), t[4]),
      h("p", { class: "test__status" }, h("span", { class: "status-badge", text: "Not yet tested" }))
    ));
  });
  A3.remaining.forEach(function (r) {
    $("a3Remaining").appendChild(h("div", { class: "stack-item stack-item--warn" },
      h("span", { class: "stack-item__i" }, icon("search")), h("div", null, h("h5", { text: r[0] }), h("p", { text: r[1] }))));
  });

  /* 5. Report & plan */
  var rt = $("a3ReportText");
  rt.appendChild(h("p", { class: "mono report-card__k", text: "Final report · Section 6" }));
  rt.appendChild(h("p", { text: A3.reportText[0] }));
  rt.appendChild(h("p", { class: "report-card__lh", text: "The five highest priorities" }));
  rt.appendChild(h("ol", { class: "top5" }, A3.final.slice(0, 5).map(function (r) {
    return h("li", null, h("span", { class: "rid", text: r[1] }), r[2], scorePill(r[3] * r[4]));
  })));
  A3.reportText.slice(1).forEach(function (t) { rt.appendChild(h("p", { text: t })); });

  var PLAN_ICON = ["alert", "shield", "clock"];
  A3.plan.forEach(function (col, i) {
    $("a3Plan").appendChild(h("article", { class: "card plan__col plan__col--" + i },
      h("div", { class: "plan__head" }, h("span", { class: "learn__icon" }, icon(PLAN_ICON[i])), h("div", null, h("h5", { text: col[0] }), h("p", { class: "mono", text: col[1] }))),
      h("ul", null, col[2].map(function (a) { return h("li", { text: a }); }))
    ));
  });
  $("a3Conclusion").appendChild(document.createTextNode("“" + A3.conclusion + "”"));
  $("a3Conclusion").appendChild(h("cite", { text: "From my final report" }));
  $("a3Sources").appendChild(h("strong", { text: "AI tool used: " }));
  $("a3Sources").appendChild(document.createTextNode(A3.aiTool + ". No real credentials, keys or personal data were shared, and no real system was tested. "));
  $("a3Sources").appendChild(h("strong", { text: "Sources: " }));
  $("a3Sources").appendChild(document.createTextNode(A3.sources.join(" · ") + "."));

  /* ---------------------------------------------------------
     Assignment 04: Prompt Engineering Basics
     --------------------------------------------------------- */
  var a4Tabs = Array.prototype.slice.call(document.querySelectorAll('#a4 [role="tab"]'));
  function selectA4Tab(tab, focus, updateHash) {
    if (updateHash) {
      try { history.replaceState(null, "", "#a4-" + (a4Tabs.indexOf(tab) + 1)); } catch (e) {}
    }
    a4Tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = $(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) {
        panel.classList.remove("is-entering"); void panel.offsetWidth; panel.classList.add("is-entering");
        if (panel.id === "a4panel-4") animateA4();
      }
    });
    if (focus) {
      tab.focus();
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }
  a4Tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectA4Tab(t, false, true); });
    t.addEventListener("keydown", function (e) {
      var j = null;
      if (e.key === "ArrowRight") j = (i + 1) % a4Tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + a4Tabs.length) % a4Tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = a4Tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectA4Tab(a4Tabs[j], true, true); }
    });
  });

  $("a4Title").textContent = A4.title;
  $("a4Sub").textContent = A4.subtitle + " · Submitted by " + P.name + ", " + P.role;
  $("a4Report").href = A4.report;
  $("a4Question").textContent = A4.question;

  /* 1. Concepts */
  A4.concepts.forEach(function (c, i) {
    $("a4Concepts").appendChild(h("article", { class: "card pe" },
      h("span", { class: "qa__n mono", text: "3." + (i + 1) }),
      h("h5", { text: c.title }),
      h("p", { text: c.def }),
      h("p", { class: "qa__ex" }, h("span", { class: "mono", text: "Example" }), c.ex),
      h("p", { class: "pe__effect" }, h("span", { class: "mono", text: "What I saw in testing" }), c.effect)
    ));
  });

  /* 2. The test */
  $("a4Shop").appendChild(h("div", { class: "scenario__head" },
    h("span", { class: "learn__icon" }, icon("users")),
    h("div", null, h("p", { class: "mono scenario__kicker", text: "Test scenario · fictional shop" }), h("h4", { text: A4.shop.name }), h("p", { text: A4.shop.text }))
  ));
  $("a4Shop").appendChild(h("p", { class: "scenario__why" }, h("strong", { text: "The job for the AI: " }), A4.shop.job));
  A4.traps.forEach(function (t) {
    $("a4Traps").appendChild(h("div", { class: "trap" },
      h("p", { class: "trap__k" }, t[0], h("span", { class: "rid", text: t[1] })),
      h("p", { class: "trap__v", text: t[2] })
    ));
  });
  var K = A4.answerKey;
  [
    { v: "15", l: "reviews in the test set", s: "R12 is spam, so 14 are analyzed" },
    { v: K.average.toFixed(2), l: "correct average rating", s: K.sum + " ÷ " + K.rated + " rated reviews" },
    { v: K.sentiment.map(function (x) { return x[1]; }).join(" · "), l: "correct sentiment counts", s: K.sentiment.map(function (x) { return x[0]; }).join(" · ") },
    { v: String(A4.traps.length), l: "traps built in", s: "Banglish, sarcasm, spam, arithmetic…" }
  ].forEach(function (t) {
    $("a4Key").appendChild(h("div", { class: "tile" }, h("p", { class: "tile__v", text: t.v }), h("p", { class: "tile__l" }, t.l, h("span", { class: "tile__sub", text: t.s }))));
  });
  $("a4Reviews").appendChild(h("thead", null, h("tr", null,
    ["ID", "Rating", "Review text (as pasted)", "Correct label"].map(function (c) { return h("th", { scope: "col", text: c }); })
  )));
  $("a4Reviews").appendChild(h("tbody", null, A4.reviews.map(function (r) {
    var stars = r[1] == null ? h("span", { class: "muted", text: "no rating" }) : h("span", { class: "stars", "aria-label": r[1] + " of 5 stars", text: "★★★★★".slice(0, r[1]) + "☆☆☆☆☆".slice(0, 5 - r[1]) });
    return h("tr", { class: r[3] === "Excluded" ? "is-excluded" : null },
      h("th", { scope: "row", text: r[0] }),
      h("td", null, stars),
      h("td", { lang: r[4] === "Banglish" ? "bn-Latn" : "en" }, r[2], r[4] ? h("span", { class: "trap-tag mono", text: r[4] }) : null),
      h("td", null, h("span", { class: "label label--" + r[3].toLowerCase(), text: r[3] }))
    );
  })));

  /* 3. Prompts */
  var cols4 = A4.prompts.map(function (pr) { return pr.id; });
  $("a4Elements").appendChild(h("thead", null, h("tr", null,
    h("th", { scope: "col", text: "Element" }),
    cols4.map(function (c) { return h("th", { scope: "col", text: c }); })
  )));
  var MARK = { 1: ["●", "Yes", "on"], 0.5: ["◐", "Partly", "part"], 0: ["–", "No", "off"] };
  $("a4Elements").appendChild(h("tbody", null, A4.elements.map(function (row) {
    return h("tr", null,
      h("th", { scope: "row", text: row[0] }),
      row[1].map(function (v) { var m = MARK[v]; return h("td", { class: "el el--" + m[2], "aria-label": m[1] }, h("span", { "aria-hidden": "true", text: m[0] })); })
    );
  })));
  $("a4Elements").appendChild(h("tfoot", null, h("tr", null,
    h("th", { scope: "row", text: "Instruction length (words)" }),
    A4.prompts.map(function (pr) { return h("td", { text: String(pr.words) }); })
  )));
  A4.prompts.forEach(function (pr, i) {
    var body = h("pre", { class: "prompt-pre mono", text: pr.text });
    var copy = h("button", { class: "btn btn--ghost btn--sm", type: "button" }, icon("file"), h("span", { text: "Copy" }));
    bindCopy(copy, pr.text);
    $("a4Prompts").appendChild(h("details", { class: "card prompt-item", open: i === 4 ? "" : null },
      h("summary", null,
        h("span", { class: "prompt-item__id mono", text: pr.id }),
        h("span", { class: "prompt-item__t" }, h("b", { text: pr.name }), h("small", { text: pr.type })),
        h("span", { class: "prompt-item__adds" }, "+ " + pr.adds),
        h("span", { class: "prompt-item__w mono", text: pr.words + " words" })
      ),
      h("div", { class: "prompt-item__body" }, h("div", { class: "prompt-item__bar" }, copy), body)
    ));
  });

  /* 4. Results */
  $("a4Tool").textContent = "Every prompt ran in a brand-new chat with exactly the same 15 reviews. Tool: " + A4.tool + ". I scored each output against the answer key with one fixed rubric.";
  var a4Total = {};
  A4.scores.forEach(function (r) { a4Total[r[0]] = r[2].reduce(function (a, b) { return a + b; }, 0); });
  var wrongAvg = A4.averages.filter(function (a) { return a[1] != null && Math.abs(a[1] - K.average) > 0.005; }).length;
  [
    { v: a4Total.P5 + "/30", l: "P5, the best measured prompt", s: "Fully structured, with an “Unclear” rule" },
    { v: a4Total.P1 + "/30", l: "P1, the one-line baseline", s: "Three factual errors, including the average" },
    { v: wrongAvg + " of " + A4.averages.filter(function (a) { return a[1] != null; }).length, l: "runs reported a wrong average", s: "Same data, same tool, different chats" },
    { v: "5/5", l: "handled spam, sarcasm and Banglish", s: "Language was never the problem; numbers were" }
  ].forEach(function (t) {
    $("a4Tiles").appendChild(h("div", { class: "tile" }, h("p", { class: "tile__v", text: t.v }), h("p", { class: "tile__l" }, t.l, h("span", { class: "tile__sub", text: t.s }))));
  });
  A4.scores.forEach(function (r) {
    var best = r[0] === A4.verdict.best, rec = r[0] === A4.verdict.recommended;
    $("a4Totals").appendChild(h("div", {
      class: "score-row" + (best ? " is-pick" : "") + (r[0].length > 2 ? " is-variant" : ""),
      role: "img", "aria-label": r[0] + " " + r[1] + ": " + a4Total[r[0]] + " out of 30" + (best ? " (best measured)" : "") + (rec ? " (recommended)" : "")
    },
      h("span", { class: "score-row__name" }, r[0] + " · " + r[1], best ? h("small", { text: "Best measured" }) : rec ? h("small", { text: "Recommended" }) : null),
      h("span", { class: "score-row__track" }, h("span", { class: "score-row__fill", "data-w": (a4Total[r[0]] / 30 * 100).toFixed(2) + "%" })),
      h("span", { class: "score-row__val mono", text: String(a4Total[r[0]]) })
    ));
  });

  // dot plot of the reported averages, with the correct value as a reference line
  var LO = 2.6, HI = 3.5;
  var pct = function (v) { return ((v - LO) / (HI - LO) * 100).toFixed(2) + "%"; };
  var plot = $("a4Avg");
  var axis = h("div", { class: "avg-axis", "aria-hidden": "true" });
  [2.6, 2.8, 3.0, 3.2, 3.4].forEach(function (v) { axis.appendChild(h("span", { style: "left:" + pct(v), text: v.toFixed(1) })); });
  var rowsWrap = h("div", { class: "avg-rows" },
    h("span", { class: "avg-ref", style: "--p:" + ((K.average - LO) / (HI - LO)).toFixed(4), "aria-hidden": "true" }, h("b", { text: "Correct " + K.average.toFixed(2) }))
  );
  A4.averages.forEach(function (a) {
    var ok = a[1] != null && Math.abs(a[1] - K.average) < 0.005;
    rowsWrap.appendChild(h("div", { class: "avg-row", role: "img", "aria-label": a[0] + ": " + (a[1] == null ? "not asked for" : a[1] + (ok ? ", correct" : ", wrong")) },
      h("span", { class: "avg-row__k mono", text: a[0] }),
      h("span", { class: "avg-row__track" },
        a[1] == null
          ? h("span", { class: "avg-row__na", text: "not asked for" })
          : h("span", { class: "avg-dot " + (ok ? "is-ok" : "is-bad"), style: "left:" + pct(a[1]) },
              h("span", { class: "avg-dot__i", "aria-hidden": "true", text: ok ? "✓" : "✕" }),
              h("span", { class: "avg-dot__lab", text: a[1].toFixed(2) }))
      )
    ));
  });
  plot.appendChild(rowsWrap);
  plot.appendChild(axis);

  var a4Done = false;
  function animateA4() {
    if (a4Done) return;
    a4Done = true;
    var fills = $("a4Totals").querySelectorAll(".score-row__fill");
    void $("a4Totals").offsetWidth;
    fills.forEach(function (f, i) {
      f.style.transitionDelay = reduceMotion ? "0s" : (i * 70) + "ms";
      f.style.width = f.getAttribute("data-w");
    });
    plot.classList.add("is-in");
  }

  $("a4Matrix").appendChild(h("thead", null, h("tr", null,
    h("th", { scope: "col", text: "Criterion" }),
    A4.scores.map(function (r) { return h("th", { scope: "col", class: r[0] === A4.verdict.best ? "is-pick" : null, text: r[0] }); })
  )));
  $("a4Matrix").appendChild(h("tbody", null, A4.criteria.map(function (c, ci) {
    return h("tr", null,
      h("th", { scope: "row", text: String.fromCharCode(65 + ci) + ". " + c }),
      A4.scores.map(function (r) {
        var v = r[2][ci];
        return h("td", { class: "heat-" + v + (r[0] === A4.verdict.best ? " is-pick" : ""), "aria-label": r[0] + ", " + c + ": " + v + " of 5" }, h("span", { text: String(v) }));
      })
    );
  })));
  $("a4Matrix").appendChild(h("tfoot", null, h("tr", null,
    h("th", { scope: "row", text: "Total (out of 30)" }),
    A4.scores.map(function (r) { return h("td", { class: r[0] === A4.verdict.best ? "is-pick" : null, text: String(a4Total[r[0]]) }); })
  )));

  var FC = { yes: ["✓", "ok", "Yes"], no: ["✕", "bad", "No"], partly: ["~", "part", "Partly"] };
  $("a4Fact").appendChild(h("thead", null, h("tr", null,
    h("th", { scope: "col", text: "Check" }), ["P1", "P2", "P3", "P4", "P5"].map(function (c) { return h("th", { scope: "col", text: c }); })
  )));
  $("a4Fact").appendChild(h("tbody", null, A4.factCheck.map(function (row) {
    return h("tr", null,
      h("th", { scope: "row", text: row[0] }),
      row[1].map(function (v) {
        var f = FC[v];
        if (!f) return h("td", null, h("span", { class: "fc fc--" + (v === "not asked" ? "na" : "bad") }, v === "not asked" ? "–" : "✕", " ", v));
        return h("td", null, h("span", { class: "fc fc--" + f[1] }, f[0], " ", f[2]));
      })
    );
  })));
  A4.errors.forEach(function (e, i) {
    $("a4Errors").appendChild(h("article", { class: "card issue" },
      h("div", { class: "issue__top" }, h("span", { class: "issue__n mono", text: "0" + (i + 1) }), h("span", { class: "tag", text: e[0] })),
      h("h5", { text: e[1] }),
      h("p", { text: e[2] })
    ));
  });
  A4.shots.forEach(function (s) {
    $("a4Shots").appendChild(h("figure", { class: "shot" },
      thumb("a4shots", "assets/img/assignment-4/" + s[0] + ".webp", s[1], s[1]),
      h("figcaption", { text: s[1] })
    ));
  });

  /* 5. Optimize & verdict */
  A4.improve.forEach(function (f, i) {
    $("a4Fixes").appendChild(h("div", { class: "fix" },
      h("span", { class: "fix__n mono", text: String(i + 1) }),
      h("p", { class: "fix__from" }, h("span", { class: "mono", text: "Weakness" }), f[0]),
      h("span", { class: "fix__arrow", "aria-hidden": "true" }, icon("arrow")),
      h("p", { class: "fix__to" }, h("span", { class: "mono", text: "Change" }), f[1])
    ));
  });
  A4.p5family.forEach(function (f) {
    $("a4Family").appendChild(h("article", { class: "card fam" + (f[0] === A4.verdict.best ? " is-best" : "") + (f[0] === A4.verdict.recommended ? " is-rec" : "") },
      h("div", { class: "fam__top" }, h("span", { class: "rid rid--lg", text: f[0] }), h("span", { class: "mono fam__k", text: f[1] }), h("span", { class: "fam__score mono", text: f[2] + "/30" })),
      h("p", { text: f[3] })
    ));
  });
  $("a4Change").appendChild(document.createTextNode("“" + A4.finalChange + "”"));
  $("a4Change").appendChild(h("cite", { text: "The final change in P5F: making the model show every step" }));
  var V4 = A4.verdict;
  $("a4Verdict").appendChild(h("div", { class: "pick__card" },
    h("div", { class: "pick__main" },
      h("p", { class: "mono pick__k", text: "My recommendation" }),
      h("h4", null, V4.recommended, h("span", { class: "pick__score mono", text: "built on " + V4.best + " (" + a4Total[V4.best] + "/30)" })),
      h("p", { class: "pick__reason", text: V4.text })
    ),
    h("div", { class: "pick__lists" },
      h("div", null, h("p", { class: "mono pick__lh", text: "Use rule" }), h("ul", { class: "cons" }, h("li", { text: V4.rule }))),
      h("div", null, h("p", { class: "mono pick__lh", text: "What worked" }), h("ul", { class: "pros" },
        h("li", { text: "Written-out sums gave the right average" }),
        h("li", { text: "Requests kept apart from complaints" }),
        h("li", { text: "One issue per problem, with counts" })))
    )
  ));
  A4.workflow.forEach(function (w, i) {
    $("a4Flow").appendChild(h("li", { class: i === 3 ? "is-human" : null },
      h("span", { class: "flow__n mono", text: String(i + 1) }), h("span", null, h("b", { text: w[0] + ": " }), w[1])));
  });
  A4.lessons.forEach(function (l) { $("a4Lessons").appendChild(h("li", { text: l })); });
  $("a4Conclusion").appendChild(document.createTextNode("“" + A4.conclusion + "”"));
  $("a4Conclusion").appendChild(h("cite", { text: "From my conclusion" }));

  /* ---------------------------------------------------------
     Bento: activity heatmap, tools, internship, top work
     --------------------------------------------------------- */
  (function buildHeatmap() {
    var DAY = 86400000;
    var startD = parseDate(P.started);
    var first = new Date(startD.getTime() - startD.getDay() * DAY);            // Sunday on or before the start
    var endD = new Date(startD.getTime() + D.totalWeeks * 7 * DAY);
    var cols = Math.ceil((endD - first) / DAY / 7) + 1;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var byDate = {};
    D.entries.forEach(function (e) { (byDate[e.date] = byDate[e.date] || []).push(e); });
    var iso = function (d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); };
    var fmtDay = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
    var fmtMon = new Intl.DateTimeFormat("en-US", { month: "short" });

    var months = h("div", { class: "heat__months", style: "grid-template-columns:repeat(" + cols + ",minmax(0,1fr))", "aria-hidden": "true" });
    var grid = h("div", { class: "heat__grid", style: "grid-template-columns:repeat(" + cols + ",minmax(0,1fr))", role: "img",
      "aria-label": D.entries.length + " activities logged between " + fmtFull.format(startD) + " and today, shown as a calendar heatmap" });
    var labels = [];
    for (var c = 0; c < cols; c++) {
      for (var r = 0; r < 7; r++) {
        var d = new Date(first.getTime() + (c * 7 + r) * DAY);
        if (c === 0 && r === 0) labels.push({ c: 0, t: fmtMon.format(d) });
        else if (d.getDate() === 1) labels.push({ c: r === 0 ? c : c + 1, t: fmtMon.format(d) });
        var list = byDate[iso(d)] || [];
        var lv = list.length >= 3 ? 3 : list.length;
        var outside = d < startD || d > endD;
        var cls = "heat__c lv" + lv + (d > today ? " is-future" : "") + (outside ? " is-out" : "");
        var tip = fmtDay.format(d) + ": " + (list.length ? list.length + (list.length === 1 ? " activity" : " activities") + " (" + list.map(function (e) { return e.title; }).join("; ") + ")" : "no activity logged");
        var cell = h("span", { class: cls, title: outside ? null : tip });
        if (list.length) {
          (function (wk) {
            cell.addEventListener("click", function () { selectWeek(String(wk)); $("journey").scrollIntoView(); });
          })(list[0].week);
        }
        grid.appendChild(cell);
      }
    }
    labels.forEach(function (l, i) {
      var next = labels[i + 1];
      if (next && next.c - l.c < 3) return;            // too close to the next month's label
      if (l.c >= cols) return;
      months.appendChild(h("span", { style: "grid-column:" + (l.c + 1) + " / span 2", text: l.t }));
    });
    $("heatmap").appendChild(months);
    $("heatmap").appendChild(grid);
    $("heatTotal").appendChild(h("b", { text: String(D.entries.length) }));
    $("heatTotal").appendChild(document.createTextNode(" activities since " + fmtFull.format(startD)));
  })();

  D.tools.forEach(function (t) {
    $("toolGrid").appendChild(h("li", { class: "stack-tile", "data-label": t.name, title: t.name },
      t.icon
        ? h("img", { src: "assets/icons/" + t.icon + ".svg", alt: "", width: "30", height: "30" })
        : h("span", { class: "stack-tile__mono", style: "--c:" + t.color, text: t.mono }),
      h("span", { class: "sr-only", text: t.name })
    ));
  });

  D.experience.forEach(function (x) {
    $("expList").appendChild(h("li", { class: "exp" },
      x.logo ? h("img", { class: "exp__logo", src: x.logo, alt: "", width: "44", height: "44" }) : h("span", { class: "exp__logo exp__logo--icon" }, icon(x.icon)),
      h("div", null,
        h("p", { class: "exp__t" }, h("b", { text: x.org }), " ", h("span", { text: x.role })),
        h("p", { class: "exp__when", text: x.when }))
    ));
  });

  D.topWork.forEach(function (w) {
    $("appGrid").appendChild(h("a", { class: "app-tile", href: "#a" + w.n, "data-goto": "#a" + w.n, style: "--c:" + w.color },
      h("span", { class: "app-tile__i", "aria-hidden": "true" }, icon(w.icon)),
      h("span", { class: "app-tile__txt" }, h("b", { text: w.title }), h("small", { text: w.sub }))
    ));
  });

  /* ---------------------------------------------------------
     Shared helpers for Assignments 05 and 06
     --------------------------------------------------------- */
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""); }

  /** Wire a tab list inside an assignment panel. Returns { tabs, select }. */
  function wireTabs(prefix, onShow) {
    var list = Array.prototype.slice.call(document.querySelectorAll("#" + prefix + ' [role="tab"]'));
    function select(tab, focus, updateHash) {
      if (updateHash) {
        try { history.replaceState(null, "", "#" + prefix + "-" + (list.indexOf(tab) + 1)); } catch (e) {}
      }
      list.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = $(t.getAttribute("aria-controls"));
        panel.hidden = !on;
        if (on) {
          panel.classList.remove("is-entering"); void panel.offsetWidth; panel.classList.add("is-entering");
          if (onShow) onShow(panel);
        }
      });
      if (focus) {
        tab.focus();
        tab.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    list.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false, true); });
      t.addEventListener("keydown", function (e) {
        var j = null;
        if (e.key === "ArrowRight") j = (i + 1) % list.length;
        if (e.key === "ArrowLeft") j = (i - 1 + list.length) % list.length;
        if (e.key === "Home") j = 0;
        if (e.key === "End") j = list.length - 1;
        if (j !== null) { e.preventDefault(); select(list[j], true, true); }
      });
    });
    return { tabs: list, select: select };
  }

  /** Play the bar animations inside a panel once it is visible. */
  function playBars(panel) {
    panel.querySelectorAll(".stackbars, .agree, .rubric").forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      void el.offsetWidth;
      el.classList.add("is-in");
    });
  }

  /** Stacked horizontal bars: one row per group, one segment per status. */
  function stackBars(el, statuses, rows, unit) {
    el.appendChild(h("ul", { class: "legend legend--status", "aria-hidden": "true" }, statuses.map(function (s) {
      return h("li", null, h("span", { class: "swatch st-" + slug(s) }), s);
    })));
    rows.forEach(function (r) {
      var total = r[1].reduce(function (a, b) { return a + b; }, 0);
      var bar = h("span", { class: "stackbar__bar" });
      r[1].forEach(function (v, i) {
        if (!v) return;
        var pct = v / total * 100;
        bar.appendChild(h("span", {
          class: "stackbar__seg st-" + slug(statuses[i]) + (pct < 9 ? " is-narrow" : ""),
          style: "flex-basis:" + pct.toFixed(2) + "%", title: statuses[i] + ": " + v
        }, h("b", { text: String(v) })));
      });
      el.appendChild(h("div", {
        class: "stackbar", role: "img",
        "aria-label": r[0] + ": " + statuses.map(function (s, i) { return r[1][i] + " " + s; }).join(", ") + "; " + total + " " + unit
      },
        h("span", { class: "stackbar__k" }, r[0], h("small", { text: total + " " + unit })),
        bar
      ));
    });
  }

  function tileRow(el, rows) {
    rows.forEach(function (t) {
      el.appendChild(h("div", { class: "tile" }, h("p", { class: "tile__v", text: t[0] }), h("p", { class: "tile__l" }, t[1], h("span", { class: "tile__sub", text: t[2] }))));
    });
  }

  function simpleTable(el, head, rows, rowHead) {
    el.appendChild(h("thead", null, h("tr", null, head.map(function (c) { return h("th", { scope: "col", text: c }); }))));
    el.appendChild(h("tbody", null, rows.map(function (r) {
      return h("tr", null, r.map(function (c, i) {
        var node = c && c.nodeType ? c : document.createTextNode(String(c));
        return i === 0 && rowHead !== false ? h("th", { scope: "row" }, node) : h("td", null, node);
      }));
    })));
  }

  function shotGrid(el, group, items) {
    items.forEach(function (s) {
      el.appendChild(h("figure", { class: "shot" }, thumb(group, s[0], s[1], s[1]), h("figcaption", { text: s[1] })));
    });
  }

  function ruleList(el, items) { items.forEach(function (l) { el.appendChild(h("li", { text: l })); }); }

  /* ---------------------------------------------------------
     Assignment 05: AI Fake News Hub
     --------------------------------------------------------- */
  var a5 = wireTabs("a5", playBars);
  $("a5Title").textContent = A5.title;
  $("a5Sub").textContent = A5.subtitle + " · Submitted by " + P.name + ", " + P.role;
  $("a5Report").href = A5.report;
  $("a5Lead").textContent = A5.lead;
  tileRow($("a5Tiles"), A5.tiles);
  simpleTable($("a5Types"), ["Type", "What it means", "Where I saw it"], A5.hallucinations);

  stackBars($("a5Claims"), A5.statuses, A5.claimGroups.concat([["All claims", A5.statuses.map(function (s, i) {
    return A5.claimGroups.reduce(function (a, g) { return a + g[1][i]; }, 0);
  })]]), "claims");
  $("a5ClaimNote").textContent = A5.claimNote;
  $("a5Planted").appendChild(h("div", { class: "planted__card" },
    h("div", { class: "planted__text" },
      h("p", { class: "mono planted__k", text: "Finding" }),
      h("h4", { text: A5.planted.title }),
      h("p", { text: A5.planted.text })
    ),
    h("figure", { class: "shot planted__shot" },
      thumb("a5shots", "assets/img/assignment-5/" + A5.planted.shot[0] + ".webp", A5.planted.shot[1], A5.planted.shot[1]),
      h("figcaption", { text: A5.planted.shot[1] }))
  ));
  simpleTable($("a5Tools"), ["Tool", "Unsupported claims", "Citation quality", "The planted paper"], A5.toolRows.map(function (r) {
    return [r[0], String(r[1]), r[2], h("span", { class: "fc fc--" + (/refused/i.test(r[3]) ? "ok" : "bad") }, /refused/i.test(r[3]) ? "✓ " : "✕ ", r[3])];
  }));
  A5.stories.forEach(function (st) {
    $("a5Stories").appendChild(h("li", null,
      h("span", { class: "rid", text: st[0] }),
      h("span", { class: "stories__cat mono", text: st[1] }),
      h("span", { class: "stories__h", text: st[2] }),
      h("span", { class: "stories__label mono", text: "Fictional" })
    ));
  });

  var ruler = h("div", { class: "ruler", role: "img", "aria-label": "Evidence score out of 100: " + A5.rubric.map(function (r) { return r[0] + " " + r[1]; }).join(", ") });
  A5.rubric.forEach(function (r, i) {
    ruler.appendChild(h("span", { class: "ruler__seg", style: "flex-basis:" + r[1] + "%; --d:" + (i * 80) + "ms" }, h("b", { text: String(r[1]) })));
  });
  $("a5Rubric").appendChild(ruler);
  $("a5Rubric").appendChild(h("ol", { class: "ruler__key" }, A5.rubric.map(function (r) {
    return h("li", null, h("span", { text: r[0] }), h("b", { class: "mono", text: r[1] + " pts" }));
  })));
  ruleList($("a5Rules"), A5.rules);
  shotGrid($("a5Diagrams"), "a5shots", A5.shots.filter(function (s) { return /workflow|architecture/.test(s[0]); }).map(function (s) {
    return ["assets/img/assignment-5/" + s[0] + ".webp", s[1]];
  }));

  A5.builds.forEach(function (b, i) {
    $("a5Builds").appendChild(h("article", { class: "card build" },
      h("p", { class: "mono build__k", text: i === 0 ? "Main build" : "Second build" }),
      h("h5", { text: b[0] }),
      h("p", { text: b[1] })
    ));
  });
  A5.modules.forEach(function (m) { $("a5Modules").appendChild(h("li", null, h("b", { text: m[0] }), h("span", { text: m[1] }))); });
  simpleTable($("a5Tests"), ["Test", "What happened", "Result"], A5.guideTests.map(function (t) {
    return [t[0], t[1], h("span", { class: "fc fc--" + (t[2] === "Pass" ? "ok" : "part") }, t[2] === "Pass" ? "✓ " : "~ ", t[2])];
  }));
  A5.fixes.forEach(function (f, i) {
    $("a5Fixes").appendChild(h("div", { class: "fix" },
      h("span", { class: "fix__n mono", text: String(i + 1) }),
      h("p", { class: "fix__from" }, h("span", { class: "mono", text: "Problem" }), f[0]),
      h("span", { class: "fix__arrow", "aria-hidden": "true" }, icon("arrow")),
      h("p", { class: "fix__to" }, h("span", { class: "mono", text: "Fix" }), f[1])
    ));
  });
  shotGrid($("a5Shots"), "a5shots", A5.shots.filter(function (s) { return !/workflow|architecture/.test(s[0]); }).map(function (s) {
    return ["assets/img/assignment-5/" + s[0] + ".webp", s[1]];
  }));
  ruleList($("a5Insights"), A5.insights);
  $("a5Limits").textContent = "Limits: " + A5.limits;

  /* ---------------------------------------------------------
     Assignment 06: AI + Human Fact-Checking
     --------------------------------------------------------- */
  var a6 = wireTabs("a6", playBars);
  $("a6Title").textContent = A6.title;
  $("a6Sub").textContent = A6.subtitle + " · Submitted by " + P.name + ", " + P.role;
  $("a6Report").href = A6.report;
  $("a6Lead").textContent = A6.lead;
  tileRow($("a6Tiles"), A6.tiles);
  simpleTable($("a6Articles"), ["ID", "Category", "Headline", "Publisher", "Published"], A6.articles.map(function (a) {
    return [h("span", { class: "rid", text: a[0] }), a[1], h("span", { class: "headline", text: a[2] }), a[3], a[4]];
  }));
  var CRED = { Yes: "ok", No: "bad" };
  simpleTable($("a6Cred"), ["Question"].concat(A6.articles.map(function (a) { return a[0]; })), A6.credibility.questions.map(function (q, qi) {
    return [q].concat(A6.credibility.answers[qi].map(function (v) { return h("span", { class: "fc fc--" + (CRED[v] || "part"), text: v }); }));
  }));

  stackBars($("a6Verdicts"), A6.statuses, A6.verdicts.concat([["All", A6.statuses.map(function (s, i) {
    return A6.verdicts.reduce(function (a, g) { return a + g[1][i]; }, 0);
  })]]), "claims");
  A6.found.forEach(function (f) {
    $("a6Found").appendChild(h("article", { class: "card issue" },
      h("div", { class: "issue__top" }, h("span", { class: "rid rid--lg", text: f[0] })),
      h("h5", { text: f[1] }),
      h("p", { text: f[2] })
    ));
  });

  A6.toolRows.forEach(function (t) {
    $("a6Agree").appendChild(h("div", { class: "agree__row", role: "img", "aria-label": t[0] + ": agreed with the human verdict " + t[2] + "% of the time, " + t[3] + " errors logged" },
      h("span", { class: "agree__k", text: t[0] }),
      h("span", { class: "agree__track" }, h("span", { class: "agree__fill", style: "--w:" + t[2] + "%" })),
      h("span", { class: "agree__v mono", text: t[2] + "%" })
    ));
  });
  simpleTable($("a6Tools"), ["Tool", "Claims assessed", "Agreement", "Errors logged", "Strength", "Weakness"], A6.toolRows.map(function (t) {
    return [t[0], String(t[1]), t[2] + "%", String(t[3]), t[4], t[5]];
  }));
  $("a6ToolNote").textContent = A6.toolNote;
  shotGrid($("a6AiShots"), "a6ai", A6.aiShots.map(function (s) { return ["assets/img/assignment-6/" + s[0] + ".webp", s[1]]; }));

  A6.hub.forEach(function (x) { $("a6Hub").appendChild(h("div", null, h("dt", { text: x[1] }), h("dd", { text: x[0] }))); });
  shotGrid($("a6HubShots"), "a6hub", A6.hubShots.map(function (s) { return ["assets/img/assignment-6/" + s[0] + ".webp", s[1]]; }));
  ruleList($("a6Insights"), A6.insights);
  $("a6Conclusion").appendChild(document.createTextNode("“" + A6.conclusion + "”"));
  $("a6Conclusion").appendChild(h("cite", { text: "From my conclusion" }));
  $("a6Limits").textContent = "Limits: " + A6.limits;

  /* ---------------------------------------------------------
     Assignment 07: AI Classification + Human Review
     --------------------------------------------------------- */
  var a7 = wireTabs("a7", playBars);
  $("a7Title").textContent = A7.title;
  $("a7Sub").textContent = A7.subtitle + " · Submitted by " + P.name + ", " + P.role;
  $("a7Report").href = A7.report;
  $("a7Lead").textContent = A7.lead;
  tileRow($("a7Tiles"), A7.tiles);
  stackBars($("a7Cats"), A7.categories, A7.byClassifier, "items");
  simpleTable($("a7Areas"), ["Subject area", "Items", "Real", "Fake", "Suspicious"], A7.areas.map(function (r) {
    return [r[0], String(r[1]), String(r[2]), String(r[3]), String(r[4])];
  }));
  A7.agreement.forEach(function (t) {
    $("a7Agree").appendChild(h("div", { class: "agree__row", role: "img", "aria-label": t[0] + ": agreed with the reviewer on " + t[1] + "% of items" },
      h("span", { class: "agree__k", text: t[0] }),
      h("span", { class: "agree__track" }, h("span", { class: "agree__fill", style: "--w:" + t[1] + "%" })),
      h("span", { class: "agree__v mono", text: t[1].toFixed(1) + "%" })
    ));
  });
  simpleTable($("a7Agreement"), ["Classifier", "All 30 items", "28 settled items", "Cohen’s kappa"], A7.agreement.map(function (t) {
    return [t[0], t[2], t[3], t[4]];
  }));
  $("a7AgreeNote").textContent = A7.agreeNote;
  A7.review.forEach(function (x) { $("a7Review").appendChild(h("div", null, h("dt", { text: x[1] }), h("dd", { text: x[0] }))); });
  A7.changed.forEach(function (f) {
    $("a7Changed").appendChild(h("article", { class: "card issue" },
      h("div", { class: "issue__top" }, h("span", { class: "rid rid--lg", text: f[0] })),
      h("h5", { text: f[1] }),
      h("p", { text: f[2] })
    ));
  });
  shotGrid($("a7AiShots"), "a7ai", A7.aiShots.map(function (s) { return ["assets/img/assignment-7/" + s[0] + ".webp", s[1]]; }));
  A7.module.forEach(function (m) { $("a7Module").appendChild(h("li", null, h("b", { text: m[0] }), h("span", { text: m[1] }))); });
  shotGrid($("a7ModuleShots"), "a7hub", A7.moduleShots.map(function (s) { return ["assets/img/assignment-7/" + s[0] + ".webp", s[1]]; }));
  $("a7Tests").textContent = A7.tests;
  ruleList($("a7Insights"), A7.insights);
  $("a7Conclusion").appendChild(document.createTextNode("“" + A7.conclusion + "”"));
  $("a7Conclusion").appendChild(h("cite", { text: "From my recommendations" }));
  $("a7Limits").textContent = "Limits: " + A7.limits;

  /* ---------------------------------------------------------
     Assignment 08: Testing Tool Experience
     --------------------------------------------------------- */
  var a8 = wireTabs("a8", playBars);
  $("a8Title").textContent = A8.title;
  $("a8Sub").textContent = A8.subtitle + " · Submitted by " + P.name + ", " + P.role;
  $("a8Report").href = A8.report;
  $("a8Live").href = A8.live;
  $("a8Lead").textContent = A8.lead;
  tileRow($("a8Tiles"), A8.tiles);
  simpleTable($("a8Compare"), ["Tool", "Best for", "Setup", "What it found in the hub"], A8.compare);
  $("a8CompareNote").textContent = A8.compareNote;
  A8.api.forEach(function (x) { $("a8Api").appendChild(h("div", null, h("dt", { text: x[1] }), h("dd", { text: x[0] }))); });
  shotGrid($("a8ApiShots"), "a8api", A8.apiShots.map(function (s) { return ["assets/img/assignment-8/" + s[0] + ".webp", s[1]]; }));
  simpleTable($("a8Load"), ["Run", "Virtual users", "Result"], A8.load);
  simpleTable($("a8Zap"), ["Scan", "Medium", "Low", "Informational"], A8.zap.map(function (r) {
    return [r[0], String(r[1]), String(r[2]), String(r[3])];
  }));
  shotGrid($("a8LoadShots"), "a8load", A8.loadShots.map(function (s) { return ["assets/img/assignment-8/" + s[0] + ".webp", s[1]]; }));
  var FIX = { Fixed: "ok", Open: "bad" };
  simpleTable($("a8Findings"), ["Finding", "Found by", "Severity", "Status"], A8.findings.map(function (f) {
    var c = FIX[f[3]] || "part";
    return [f[0], f[1], f[2], h("span", { class: "fc fc--" + c }, c === "ok" ? "✓ " : c === "bad" ? "• " : "~ ", f[3])];
  }), false);
  shotGrid($("a8FixShot"), "a8fix", [["assets/img/assignment-8/" + A8.fixShot[0] + ".webp", A8.fixShot[1]]]);
  ruleList($("a8Insights"), A8.insights);
  $("a8Conclusion").appendChild(document.createTextNode("“" + A8.conclusion + "”"));
  $("a8Conclusion").appendChild(h("cite", { text: "From my conclusion" }));
  $("a8Limits").textContent = "Limits: " + A8.limits;

  /* ---------------------------------------------------------
     Achievements + project
     --------------------------------------------------------- */
  /** A card with a slide deck: cover, text, buttons and optional facts (hackathon and business competition). */
  function deckCard(id, d) {
    var open = function (ev) { openLightbox(id, 0, ev.currentTarget); };
    d.slides.forEach(function (sl) { register(id, { src: sl.src, alt: sl.caption, caption: sl.caption }); });
    $(id).appendChild(h("article", { class: "hack biz reveal" },
      h("button", { class: "biz__cover", type: "button", "aria-label": "View the " + d.title + " slides", onclick: open },
        h("img", { src: d.slides[0].src, alt: d.slides[0].caption, loading: "lazy", width: "1600", height: "900" })),
      h("div", null,
        h("p", { class: "award__k mono", text: d.kicker }),
        h("h3", { text: d.title }),
        h("p", { class: "award__text", text: d.text }),
        h("div", { class: "biz__actions" },
          d.live ? h("a", { class: "btn btn--primary btn--sm", href: d.live, target: "_blank", rel: "noopener" }, "Open the live project", icon("external")) : null,
          h("button", { class: "btn " + (d.live ? "btn--ghost" : "btn--primary") + " btn--sm", type: "button", onclick: open },
            icon("board"), "View slides", h("span", { class: "btn__meta", text: String(d.slides.length) })),
          h("a", { class: "btn btn--ghost btn--sm", href: d.pptx, download: "" }, icon("download"), "Animated PPTX", h("span", { class: "btn__meta", text: d.pptxSize }))),
        d.note ? h("p", { class: "muted small biz__note", text: d.note }) : null),
      d.facts ? h("dl", { class: "hack__facts" }, d.facts.map(function (f) { return h("div", null, h("dt", { text: f[0] }), h("dd", { text: f[1] })); })) : null
    ));
  }
  deckCard("hack", D.hackathon);
  deckCard("biz", D.business);

  D.achievements.forEach(function (a) {
    $("awards").appendChild(h("article", { class: "award reveal" },
      h("figure", { class: "award__frame" }, thumb("awards", a.image, a.alt, a.title + ", " + a.when)),
      h("div", { class: "award__body" },
        h("p", { class: "award__k mono", text: a.when + " · " + a.dept }),
        h("h3", { text: a.title }),
        h("p", { class: "award__text", text: a.text }),
        h("p", { class: "award__org", text: a.org }),
        a.link ? h("p", { class: "award__actions" }, h("a", { class: "btn btn--ghost btn--sm", href: a.link.href, target: "_blank", rel: "noopener" }, a.link.label, icon("external"))) : null
      )
    ));
  });

  D.certificates.forEach(function (c) {
    $("certs").appendChild(h("article", { class: "award award--cert reveal" },
      h("figure", { class: "award__frame" }, thumb("certs", c.image, c.alt, c.kind + ": " + c.title)),
      h("div", { class: "award__body" },
        h("p", { class: "award__k mono", text: c.kind }),
        h("h3", { text: c.title }),
        h("p", { class: "award__text", text: c.text }),
        h("p", { class: "award__org", text: c.org + " · " + c.when + (c.no ? " · No. " + c.no : "") }),
        h("p", { class: "award__actions" }, h("a", { class: "btn btn--ghost btn--sm", href: c.pdf || c.image, target: "_blank", rel: "noopener" }, icon("file"), "Open the certificate", h("span", { class: "btn__meta", text: c.pdf ? "PDF" : "Image" }))))
    ));
  });

  var PR = D.project;
  var gallery = h("div", { class: "project__gallery" });
  PR.gallery.forEach(function (g) { gallery.appendChild(h("figure", { class: "shot" }, thumb("project", g[0], g[1], g[1]), h("figcaption", { text: g[1] }))); });
  $("project").appendChild(h("article", { class: "project reveal" },
    h("div", { class: "project__visual" },
      h("figure", { class: "shot project__cover" }, thumb("project", PR.image, "Jachai web app: verification dashboard", PR.imageCaption)),
      gallery,
      h("dl", { class: "ledger ledger--sm" }, PR.numbers.map(function (n) { return h("div", null, h("dt", { text: n[1] }), h("dd", { text: n[0] })); })),
      h("div", { class: "project__stack" }, PR.stack.map(function (s) { return h("span", { class: "tag", text: s }); }))
    ),
    h("div", { class: "project__body" },
      h("p", { class: "project__k mono", text: PR.kicker }),
      h("h3", { lang: "en" }, PR.name),
      h("p", { class: "project__tag", text: PR.tagline }),
      h("p", { class: "project__text", text: PR.text }),
      h("ol", { class: "project__weeks" }, PR.weeks.map(function (w) {
        return h("li", null,
          h("span", { class: "project__wk mono", text: w[0] }),
          h("div", null, h("b", { text: w[1] }), h("p", { text: w[2] }),
            w[3] ? h("a", { href: w[3], "data-goto": w[3], class: "inline-link" }, "Assignment " + pad2(Number(w[3].slice(2))) + " write-up", icon("arrow")) : null)
        );
      })),
      h("div", { class: "project__links" }, PR.links.map(function (l, i) {
        return h("a", { class: "btn " + (i === 0 ? "btn--primary" : "btn--ghost") + " btn--sm", href: l.href, target: "_blank", rel: "noopener" },
          l.label, h("span", { class: "btn__meta", text: l.meta }), icon("external"));
      }))
    )
  ));

  /* ---------------------------------------------------------
     Learnings + contact
     --------------------------------------------------------- */
  D.learnings.forEach(function (l) {
    $("learnGrid").appendChild(h("article", { class: "card learn reveal" },
      h("span", { class: "learn__icon" }, icon(l.icon)),
      h("h3", { text: l.title }),
      h("p", { text: l.body }),
      h("div", { class: "learn__tags" }, l.tags.map(function (t) { return h("span", { class: "tag", text: t }); }))
    ));
  });

  D.toolkit.forEach(function (g) {
    $("toolkitGrid").appendChild(h("article", { class: "card learn reveal" },
      h("span", { class: "learn__icon" }, icon(g.icon)),
      h("h3", { text: g.title }),
      h("div", { class: "learn__tags" }, g.items.map(function (t) { return h("span", { class: "tag", text: t }); }))
    ));
  });

  var bare = function (u) { return u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""); };
  var heroCv = $("heroCv");
  heroCv.href = P.cv;
  heroCv.setAttribute("download", "Tariful_Hoque_CV_2026.pdf");
  $("heroPortfolio").href = P.links.portfolio;

  [
    { icon: "globe", label: "Portfolio", value: bare(P.links.portfolio), href: P.links.portfolio },
    { icon: "github", label: "GitHub", value: bare(P.links.github), href: P.links.github },
    { icon: "github", label: "Projects", value: bare(P.links.github2), href: P.links.github2 },
    { icon: "users", label: "Team & hackathon", value: bare(P.links.github3), href: P.links.github3 },
    { icon: "phone", label: "Contact 01", value: P.phones[0], href: "tel:" + P.phones[0].replace(/[^+\d]/g, "") },
    { icon: "phone", label: "Contact 02", value: P.phones[1], href: "tel:" + P.phones[1].replace(/[^+\d]/g, "") },
    { icon: "mail", label: "Email", value: P.email, href: "mailto:" + P.email },
    { icon: "linkedin", label: "LinkedIn", value: bare(P.links.linkedin), href: P.links.linkedin },
    { icon: "download", label: "My CV", value: "Tariful_Hoque_CV_2026.pdf", href: P.cv, download: true }
  ].forEach(function (c) {
    var ext = c.href.indexOf("http") === 0;
    $("contactLinks").appendChild(h("a", {
      class: "contact-link", href: c.href, target: ext ? "_blank" : null, rel: ext ? "noopener" : null,
      download: c.download ? "Tariful_Hoque_CV_2026.pdf" : null
    },
      h("span", { class: "contact-link__icon" }, icon(c.icon)),
      h("span", { class: "contact-link__text" }, h("b", { text: c.label }), h("span", { text: c.value })),
      icon(c.download ? "download" : ext ? "external" : "arrow")
    ));
  });

  $("year").textContent = String(new Date().getFullYear());
  openStepFromHash();

  /* ---------------------------------------------------------
     Motion: reveal, count-up, active nav
     --------------------------------------------------------- */
  function countUp(el) {
    var target = Number(el.getAttribute("data-count"));
    if (reduceMotion || !target) return;
    var start = null, dur = 900;
    function frame(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(frame);
    }
    el.textContent = "0";
    requestAnimationFrame(frame);
    // Guarantee the final value even if animation frames are throttled.
    setTimeout(function () { el.textContent = String(target); }, dur + 150);
  }

  document.querySelectorAll(".hero .reveal").forEach(function (el, i) { el.style.setProperty("--i", i); });
  if (!reduceMotion) setTimeout(function () { $("heroStats").querySelectorAll("[data-count]").forEach(countUp); }, 350);

  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) {
      if (!el.closest(".hero")) io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["top", "about", "journey", "assignment", "hackathon", "business", "achievements", "certificates", "projects", "learnings", "contact"].forEach(function (id) { spy.observe($(id)); });
  }
})();
