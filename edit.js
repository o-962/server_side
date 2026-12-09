/* Edit mode + Revision list.
   Edit mode (same tools as the Secure Software Development site): highlight, pen, marker, eraser,
   pinned notes, edit text, undo/redo, clear page.
   - Highlights use the CSS Custom Highlight API: painted over the text, the page DOM is not changed.
   - Highlights, notes and text edits are anchored by their text plus 40 characters around it.
   - Ink is stored in 1/1000 of the page width, so it scales with the window.
   Revision: select any text (or a highlight, a code block, a whole lesson) and press "+ Revision".
   It is saved on the Revision page (#/revision).
   Everything is saved in localStorage. */
(function () {
  var MK = 'ssp-marks-v1', RK = 'ssp-revision-v1';
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v || d; } catch (e) { return d; } }
  var MARKS = load(MK, { pages: {} }); if (!MARKS.pages) MARKS = { pages: {} };
  var REV = load(RK, { items: [] }); if (!REV.items) REV = { items: [] };
  var HAS_HL = !!(window.CSS && CSS.highlights && typeof Highlight !== 'undefined');
  var COLORS = [['yellow', 'Yellow'], ['green', 'Green'], ['pink', 'Pink'], ['blue', 'Blue']];
  var SWATCH = { yellow: '#ffe066', green: '#7ad69b', pink: '#ff9ec0', blue: '#8cb6ff' };
  var TOOLS = [['highlight', 'Highlight'], ['pen', 'Pen'], ['marker', 'Marker'], ['eraser', 'Eraser'], ['note', 'Note'], ['text', 'Edit text']];
  var HINTS = {
    highlight: 'Select any text to highlight it. Click a highlight to recolor it, add a note, add it to Revision, or remove it.',
    pen: 'Draw anywhere on the page.',
    marker: 'Draw a see-through marker anywhere on the page.',
    eraser: 'Drag over a drawing to erase it.',
    note: 'Click any spot in the text to pin a note there.',
    text: 'Select any text and type the new text. Click changed text to change it again or put the old text back.'
  };

  var st = { key: 'home', active: false, tool: 'highlight', color: 'yellow', size: 4, pop: null, sel: null, dialog: null, confirmClear: false };
  var hist = [], redoStack = [], applied = {}, located = {}, drawing = null, current = null, layout = null;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function root() { return document.getElementById('app'); }
  function markId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function pageData(k) {
    var p = MARKS.pages[k];
    if (!p) p = MARKS.pages[k] = { marks: [], ink: [] };
    p.marks = p.marks || []; p.ink = p.ink || [];
    return p;
  }
  function pageObj() { return MARKS.pages[st.key] || { marks: [], ink: [] }; }
  function saveMarks() {
    Object.keys(MARKS.pages).forEach(function (k) { var p = MARKS.pages[k]; if (!p.marks.length && !p.ink.length) delete MARKS.pages[k]; });
    try { localStorage.setItem(MK, JSON.stringify(MARKS)); } catch (e) { toast('Could not save: browser storage is full.'); }
    soon(); renderBar();
  }
  function saveRev() {
    try { localStorage.setItem(RK, JSON.stringify(REV)); } catch (e) { toast('Could not save: browser storage is full.'); }
    var c = document.getElementById('revCount'); if (c) { c.textContent = count(); c.hidden = !count(); }
  }
  function count() { return REV.items.filter(function (i) { return !i.done; }).length; }
  function snapshot() { hist.push(JSON.stringify(pageObj())); if (hist.length > 100) hist.shift(); redoStack = []; }
  function inkColor(k) {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var map = dark ? { yellow: '#ffd84d', green: '#5fd39a', pink: '#ff8fb8', blue: '#7fa8ff', ink: '#f1f3f6', red: '#ff7b72' }
                   : { yellow: '#e0a800', green: '#1f8a5a', pink: '#d6336c', blue: '#2f5bd3', ink: '#1f2933', red: '#d33a2f' };
    return map[k] || map.ink;
  }

  /* ---------- text index and anchoring ---------- */
  function buildIndex(r0) {
    var walker = document.createTreeWalker(r0, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || (p.closest && p.closest('script,style,textarea,select,.no-annot'))) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], text = '', n;
    while ((n = walker.nextNode())) { nodes.push([n, text.length]); text += n.data; }
    return { text: text, nodes: nodes };
  }
  function offsetOf(idx, container, off) {
    if (container.nodeType === 3) {
      for (var i = 0; i < idx.nodes.length; i++) if (idx.nodes[i][0] === container) return idx.nodes[i][1] + Math.min(off, container.data.length);
    }
    var b = document.createRange();
    try { b.setStart(container, off); } catch (e) { return -1; }
    for (var j = 0; j < idx.nodes.length; j++) {
      var nr = document.createRange(); nr.selectNode(idx.nodes[j][0]);
      if (b.compareBoundaryPoints(Range.START_TO_START, nr) <= 0) return idx.nodes[j][1];
    }
    return idx.text.length;
  }
  function rangeFromOffsets(idx, s, e) {
    var r = document.createRange(), started = false;
    for (var i = 0; i < idx.nodes.length; i++) {
      var node = idx.nodes[i][0], st0 = idx.nodes[i][1], len = node.data.length;
      if (!started && s < st0 + len) { r.setStart(node, s - st0); started = true; }
      if (started && e <= st0 + len) { r.setEnd(node, e - st0); return r; }
    }
    return null;
  }
  function anchorFor(idx, s, e) { return { q: idx.text.slice(s, e), pre: idx.text.slice(Math.max(0, s - 40), s), suf: idx.text.slice(e, e + 40) }; }
  function locate(idx, m) {
    if (!m.q) return null;
    var best = -1, bestScore = -1, from = 0, cnt = 0, pos;
    while ((pos = idx.text.indexOf(m.q, from)) >= 0 && cnt < 300) {
      var score = 0, a = idx.text.slice(0, pos), b = idx.text.slice(pos + m.q.length);
      for (var i = 1; i <= m.pre.length && a.charAt(a.length - i) === m.pre.charAt(m.pre.length - i); i++) score++;
      for (var j = 0; j < m.suf.length && b.charAt(j) === m.suf.charAt(j); j++) score++;
      if (score > bestScore) { bestScore = score; best = pos; }
      from = pos + 1; cnt++;
    }
    return best < 0 ? null : [best, best + m.q.length];
  }
  function caretOffset(idx, x, y) {
    var node, off;
    if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); if (!p) return -1; node = p.offsetNode; off = p.offset; }
    else if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); if (!r) return -1; node = r.startContainer; off = r.startOffset; }
    else return -1;
    return offsetOf(idx, node, off);
  }
  function replaceText(idx, s, e, rep) {
    if (s === e) {
      for (var k = 0; k < idx.nodes.length; k++) {
        var n0 = idx.nodes[k][0], s0 = idx.nodes[k][1];
        if (s >= s0 && s <= s0 + n0.data.length) { n0.data = n0.data.slice(0, s - s0) + rep + n0.data.slice(s - s0); return; }
      }
      return;
    }
    var first = true;
    for (var i = 0; i < idx.nodes.length; i++) {
      var node = idx.nodes[i][0], st0 = idx.nodes[i][1], len = node.data.length;
      var ns = Math.max(s, st0), ne = Math.min(e, st0 + len);
      if (ns >= ne) continue;
      var d = node.data;
      node.data = d.slice(0, ns - st0) + (first ? rep : '') + d.slice(ne - st0);
      first = false;
    }
  }
  function editPos(idx, m) {
    var full = idx.text.indexOf(m.pre + m.r + m.suf);
    if (full >= 0) return full + m.pre.length;
    return m.r ? idx.text.indexOf(m.r) : -1;
  }
  function inkPath(p) {
    if (!p.length) return '';
    if (p.length === 1) return 'M' + p[0][0] + ' ' + p[0][1] + 'l0.01 0';
    var d = 'M' + p[0][0] + ' ' + p[0][1];
    for (var i = 1; i < p.length - 1; i++) {
      var mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
      d += 'Q' + p[i][0] + ' ' + p[i][1] + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1);
    }
    var l = p[p.length - 1];
    return d + 'L' + l[0] + ' ' + l[1];
  }
  function strokeHit(s, pt, r) {
    for (var i = 0; i < s.p.length; i++) {
      var dx = s.p[i][0] - pt[0], dy = s.p[i][1] - pt[1];
      if (dx * dx + dy * dy <= (r + s.w / 2) * (r + s.w / 2)) return true;
    }
    return false;
  }
  function closestEl(node, sel) { var el = node && (node.nodeType === 1 ? node : node.parentElement); return el ? el.closest(sel) : null; }

  /* ---------- UI elements ---------- */
  var ui = document.createElement('div'); ui.className = 'edit-ui';
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'ink-layer'); svg.setAttribute('preserveAspectRatio', 'none'); svg.style.display = 'none';
  var pinsBox = document.createElement('div');
  var bar = document.createElement('div'); bar.className = 'edit-toolbar'; bar.hidden = true; bar.setAttribute('role', 'toolbar');
  var popEl = document.createElement('div'); popEl.className = 'hl-toolbar'; popEl.hidden = true;
  var dlgEl = document.createElement('div');
  var toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.hidden = true;
  var fab = document.createElement('button'); fab.type = 'button'; fab.className = 'edit-fab'; fab.title = 'Edit: highlight, draw, take notes'; fab.setAttribute('aria-label', fab.title);
  fab.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z M14 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  ui.appendChild(svg); ui.appendChild(pinsBox); ui.appendChild(bar); ui.appendChild(popEl); ui.appendChild(dlgEl); ui.appendChild(toastEl); ui.appendChild(fab);
  document.body.appendChild(ui);

  var toastT = null;
  function toast(html) { toastEl.innerHTML = html; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 3200); }

  /* ---------- layout: re-anchor and paint ---------- */
  var soonT = null;
  function soon() { clearTimeout(soonT); soonT = setTimeout(relayout, 100); }
  function relayout() {
    var r0 = root(); if (!r0) return;
    var idx = buildIndex(r0);
    var marks = pageObj().marks;
    var edits = marks.filter(function (m) { return m.type === 'edit'; });
    var want = {}; edits.forEach(function (m) { want[m.id] = m.r; });
    Object.keys(applied).forEach(function (id) {
      var a = applied[id];
      if (want[id] === a.r) return;
      var full = idx.text.indexOf(a.pre + a.r + a.suf);
      if (full >= 0) { var s0 = full + a.pre.length; replaceText(idx, s0, s0 + a.r.length, a.q); idx = buildIndex(r0); }
      delete applied[id];
    });
    edits.forEach(function (m) {
      if (idx.text.indexOf(m.pre + m.r + m.suf) >= 0) { applied[m.id] = { q: m.q, r: m.r, pre: m.pre, suf: m.suf }; return; }
      var done = applied[m.id];
      if (done && done.r === m.r && m.r.indexOf(m.q) >= 0 && idx.text.indexOf(m.r) >= 0) return;
      var se = locate(idx, m); if (!se) return;
      replaceText(idx, se[0], se[1], m.r); idx = buildIndex(r0);
      applied[m.id] = { q: m.q, r: m.r, pre: m.pre, suf: m.suf };
    });
    var groups = {}, pins = [], loc = {};
    marks.forEach(function (m) {
      if (m.type === 'edit') { var p0 = editPos(idx, m); if (p0 >= 0) loc[m.id] = { s: p0, e: p0 + Math.max(1, m.r.length) }; return; }
      var se = locate(idx, m); if (!se) return;
      var r = rangeFromOffsets(idx, se[0], se[1]); if (!r) return;
      loc[m.id] = { s: se[0], e: se[1], r: r };
      if (m.type === 'hl') (groups[m.c] = groups[m.c] || []).push(r);
      if (m.type === 'note' || m.note) {
        var rects = r.getClientRects();
        var box = m.type === 'note' ? rects[0] : rects[rects.length - 1];
        if (box) pins.push({ id: m.id, x: (m.type === 'note' ? box.left : box.right) + window.scrollX, y: box.top + window.scrollY, type: m.type, note: m.note });
      }
    });
    if (HAS_HL) COLORS.forEach(function (c) {
      var name = 'mk-' + c[0];
      if (groups[c[0]] && groups[c[0]].length) { var h = new Highlight(); groups[c[0]].forEach(function (r) { h.add(r); }); CSS.highlights.set(name, h); }
      else CSS.highlights.delete(name);
    });
    located = loc;
    var rr = r0.getBoundingClientRect();
    layout = { x: rr.left + window.scrollX, y: rr.top + window.scrollY, w: rr.width, h: rr.height };
    pinsBox.innerHTML = pins.map(function (p) {
      return '<button type="button" class="note-pin ' + (p.type === 'note' ? 'pin-note' : 'pin-hl') + '" data-pin="' + p.id + '" style="left:' + p.x + 'px;top:' + p.y + 'px" title="' + esc(p.note) + '">' +
        '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 4h14v12l-5 4H5z" fill="currentColor"/></svg></button>';
    }).join('');
    renderInk();
  }
  function drawTool() { return st.active && (st.tool === 'pen' || st.tool === 'marker' || st.tool === 'eraser'); }
  function renderInk() {
    var ink = pageObj().ink, dt = drawTool();
    if (!layout || (!ink.length && !current && !dt)) { svg.style.display = 'none'; return; }
    svg.style.display = '';
    svg.setAttribute('class', 'ink-layer' + (dt ? ' drawing tool-' + st.tool : ''));
    svg.setAttribute('viewBox', '0 0 1000 ' + (1000 * layout.h / Math.max(1, layout.w)).toFixed(1));
    svg.style.left = layout.x + 'px'; svg.style.top = layout.y + 'px'; svg.style.width = layout.w + 'px'; svg.style.height = layout.h + 'px';
    svg.innerHTML = ink.concat(current ? [current] : []).map(function (s) {
      return '<path d="' + inkPath(s.p) + '" fill="none" stroke="' + inkColor(s.c) + '" stroke-width="' + s.w + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (s.tool === 'marker' ? 0.35 : 1) + '"/>';
    }).join('');
  }

  /* ---------- toolbar ---------- */
  function renderBar() {
    document.body.classList.toggle('editing', st.active);
    fab.hidden = st.active;
    var eb = document.getElementById('editBtn'); if (eb) { eb.classList.toggle('on', st.active); eb.textContent = st.active ? '✎ Editing' : '✎ Edit'; }
    if (!st.active) { bar.hidden = true; return; }
    bar.hidden = false;
    var t = st.tool, p = pageObj();
    var h = '<p class="edit-hint">' + (HAS_HL || t !== 'highlight' ? HINTS[t] : 'Text highlighting needs a newer browser. Pen, marker and notes still work.') + '</p><div class="edit-row"><div class="edit-group">' +
      TOOLS.map(function (x) { return '<button type="button" class="tool-btn' + (t === x[0] ? ' on' : '') + '" data-tool="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (t !== 'eraser' && t !== 'note' && t !== 'text') {
      var cols = COLORS.concat(t === 'highlight' ? [] : [['ink', 'Black / white'], ['red', 'Red']]);
      h += '<div class="edit-group">' + cols.map(function (c) {
        return '<button type="button" class="ink-dot' + (st.color === c[0] ? ' on' : '') + '" data-color="' + c[0] + '" title="' + c[1] + '" aria-label="' + c[1] + '" style="background:' + (t === 'highlight' ? SWATCH[c[0]] : inkColor(c[0])) + '"></button>';
      }).join('') + '</div>';
    }
    if (t === 'pen' || t === 'marker') {
      h += '<div class="edit-group">' + [[2, 'Thin'], [4, 'Medium'], [8, 'Thick']].map(function (s) {
        return '<button type="button" class="size-btn' + (st.size === s[0] ? ' on' : '') + '" data-size="' + s[0] + '" title="' + s[1] + '" aria-label="' + s[1] + '"><span style="width:' + (s[0] + 4) + 'px;height:' + (s[0] + 4) + 'px"></span></button>';
      }).join('') + '</div>';
    }
    h += '<div class="edit-group"><button type="button" class="tool-btn" data-undo' + (hist.length ? '' : ' disabled') + ' title="Undo (Ctrl+Z)">Undo</button>' +
      '<button type="button" class="tool-btn" data-redo' + (redoStack.length ? '' : ' disabled') + ' title="Redo (Ctrl+Y)">Redo</button>' +
      (st.confirmClear ? '<button type="button" class="tool-btn danger-text" data-clearyes>Clear all on this page?</button>'
                       : '<button type="button" class="tool-btn" data-clear' + (p.marks.length || p.ink.length ? '' : ' disabled') + '>Clear page</button>') + '</div>' +
      '<button type="button" class="btn small" data-done>Done</button></div>';
    bar.innerHTML = h;
  }
  function setActive(v) {
    st.active = !!v; st.confirmClear = false; hidePop();
    if (!st.active) { st.tool = st.tool; }
    renderBar(); renderInk(); soon();
  }

  /* ---------- popups ---------- */
  function showPop(html, x, y) {
    popEl.innerHTML = html; popEl.hidden = false;
    var w = popEl.offsetWidth || 320;
    popEl.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2)) + 'px';
    popEl.style.top = (y + 60 > window.innerHeight ? y - 56 : y + 14) + 'px';
  }
  function hidePop() { popEl.hidden = true; st.pop = null; st.sel = null; }
  function swatches(cur, attr) {
    return COLORS.map(function (c) { return '<button type="button" class="swatch' + (cur === c[0] ? ' on' : '') + '" ' + attr + '="' + c[0] + '" title="' + c[1] + '" style="background:' + SWATCH[c[0]] + '"></button>'; }).join('');
  }
  var REV_BTN = function (attr) { return st.key === 'revision' ? '' : '<button type="button" class="hl-text-btn rev-btn" ' + attr + '>+ Revision</button>'; };
  function hlPop(m, x, y) {
    st.pop = { id: m.id };
    showPop(swatches(m.c, 'data-recolor') + '<span class="hl-sep"></span>' +
      '<button type="button" class="hl-text-btn" data-hlnote>' + (m.note ? 'Edit note' : '+ Note') + '</button>' + REV_BTN('data-hlrev') +
      '<button type="button" class="hl-text-btn danger-text" data-hlremove>Remove</button>', x, y);
  }
  function selPop(x, y) {
    showPop('<span class="hl-label">Highlight</span>' + swatches(null, 'data-selhl') + '<span class="hl-sep"></span>' + REV_BTN('data-selrev') +
      '<button type="button" class="hl-text-btn" data-selnote>+ Note</button>', x, y);
  }
  popEl.addEventListener('mousedown', function (e) { e.preventDefault(); });

  /* ---------- dialog ---------- */
  function openDialog(o) {
    st.dialog = o;
    dlgEl.innerHTML = '<div class="search-backdrop" data-backdrop><div class="note-dialog" role="dialog" aria-modal="true"><h3>' + esc(o.title) + '</h3>' +
      (o.quote ? '<blockquote class="note-quote">' + esc(o.quote) + '</blockquote>' : '') +
      '<textarea rows="5" placeholder="' + (o.title === 'Edit text' ? 'Type the new text...' : 'Write your note...') + '"></textarea>' +
      '<div class="row note-dialog-actions">' + (o.onDelete ? '<button type="button" class="btn ghost danger-text" data-d="del">' + esc(o.deleteLabel || 'Delete') + '</button>' : '<span></span>') +
      '<span class="row"><button type="button" class="btn ghost" data-d="cancel">Cancel</button><button type="button" class="btn" data-d="save">Save</button></span></div></div></div>';
    var ta = dlgEl.querySelector('textarea'); ta.value = o.value || ''; ta.focus();
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDialog();
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { var f = st.dialog; closeDialog(); f.onSave(ta.value); }
    });
  }
  function closeDialog() { st.dialog = null; dlgEl.innerHTML = ''; }

  /* ---------- mark operations ---------- */
  function findMark(id) { return pageObj().marks.filter(function (m) { return m.id === id; })[0]; }
  function patchMark(id, patch) { snapshot(); var m = findMark(id); if (m) Object.keys(patch).forEach(function (k) { m[k] = patch[k]; }); saveMarks(); }
  function removeMark(id) { snapshot(); var p = pageData(st.key); p.marks = p.marks.filter(function (m) { return m.id !== id; }); saveMarks(); hidePop(); }
  function addHighlight(an, c) {
    snapshot();
    var m = { id: markId(), type: 'hl', q: an.q, pre: an.pre, suf: an.suf, c: c, note: '', at: Date.now() };
    pageData(st.key).marks.push(m); saveMarks(); return m;
  }
  function addNote(an) {
    openDialog({ title: 'New note', quote: null, value: '', onSave: function (t) {
      t = t.trim(); if (!t) return;
      snapshot(); pageData(st.key).marks.push({ id: markId(), type: 'note', q: an.q, pre: an.pre, suf: an.suf, c: 'yellow', note: t, at: Date.now() }); saveMarks();
    } });
  }
  function editMarkNote(m) {
    openDialog({ title: m.type === 'hl' ? 'Note on highlight' : 'Note', quote: m.type === 'hl' ? m.q : null, value: m.note,
      onSave: function (t) { t = t.trim(); if (m.type === 'note' && !t) removeMark(m.id); else patchMark(m.id, { note: t }); },
      onDelete: function () { if (m.type === 'hl') patchMark(m.id, { note: '' }); else removeMark(m.id); } });
  }
  function undo() { var prev = hist.pop(); if (!prev) return; redoStack.push(JSON.stringify(pageObj())); MARKS.pages[st.key] = JSON.parse(prev); hidePop(); saveMarks(); }
  function redo() { var nx = redoStack.pop(); if (!nx) return; hist.push(JSON.stringify(pageObj())); MARKS.pages[st.key] = JSON.parse(nx); hidePop(); saveMarks(); }

  /* ---------- revision ---------- */
  function addRevision(item) {
    item.key = item.key || st.key;
    var dup = REV.items.some(function (x) { return x.key === item.key && x.kind === item.kind && (item.kind === 'lesson' || x.text === item.text); });
    if (dup) { toast('Already in your Revision list. <a href="#/revision">Open Revision</a>'); return false; }
    item.id = markId(); item.at = Date.now(); item.done = false;
    REV.items.push(item); saveRev();
    toast('Added to Revision ✓ <a href="#/revision">Open Revision</a>');
    return true;
  }
  function hasLesson(key) { return REV.items.some(function (x) { return x.kind === 'lesson' && x.key === key; }); }
  function revFromText(text, file) {
    text = (text || '').replace(/ /g, ' ').replace(/\s+$/, '').replace(/^\s*\n/, '');
    if (!text.trim()) return;
    addRevision({ kind: file ? 'code' : 'text', text: text, file: file || '' });
  }

  /* ---------- events ---------- */
  ui.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-backdrop],a'); if (!t) return;
    if (t === fab) { setActive(true); return; }
    if (t.hasAttribute('data-backdrop')) { if (e.target === t) closeDialog(); return; }
    if (t.dataset.d) { var o = st.dialog; var v = dlgEl.querySelector('textarea').value; closeDialog(); if (!o) return; if (t.dataset.d === 'save') o.onSave(v); else if (t.dataset.d === 'del' && o.onDelete) o.onDelete(); return; }
    if (t.dataset.tool) { st.tool = t.dataset.tool; st.confirmClear = false; if (!SWATCH[st.color] && st.tool === 'highlight') st.color = 'yellow'; hidePop(); renderBar(); renderInk(); return; }
    if (t.dataset.color) { st.color = t.dataset.color; renderBar(); return; }
    if (t.dataset.size) { st.size = +t.dataset.size; renderBar(); return; }
    if (t.hasAttribute('data-undo')) { undo(); return; }
    if (t.hasAttribute('data-redo')) { redo(); return; }
    if (t.hasAttribute('data-clear')) { st.confirmClear = true; renderBar(); return; }
    if (t.hasAttribute('data-clearyes')) { snapshot(); MARKS.pages[st.key] = { marks: [], ink: [] }; st.confirmClear = false; saveMarks(); return; }
    if (t.hasAttribute('data-done')) { setActive(false); return; }
    if (t.dataset.pin) { var pm = findMark(t.dataset.pin); if (pm) editMarkNote(pm); return; }
    /* highlight popup */
    var m = st.pop ? findMark(st.pop.id) : null;
    if (t.dataset.recolor && m) { patchMark(m.id, { c: t.dataset.recolor }); hlPop(m, parseFloat(popEl.style.left) + popEl.offsetWidth / 2, parseFloat(popEl.style.top) - 14); return; }
    if (t.hasAttribute('data-hlnote') && m) { hidePop(); editMarkNote(m); return; }
    if (t.hasAttribute('data-hlremove') && m) { removeMark(m.id); return; }
    if (t.hasAttribute('data-hlrev') && m) {
      var l = located[m.id], codeEl = l && l.r ? closestEl(l.r.commonAncestorContainer, '.code') : null;
      revFromText(l && l.r ? l.r.toString() : m.q, codeEl ? codeEl.querySelector('.code-h span').textContent : '');
      hidePop(); return;
    }
    /* selection popup */
    var sel = st.sel;
    if (t.dataset.selhl && sel) { var nm = addHighlight(sel.an, t.dataset.selhl); window.getSelection().removeAllRanges(); hlPop(nm, parseFloat(popEl.style.left) + popEl.offsetWidth / 2, parseFloat(popEl.style.top) - 14); return; }
    if (t.hasAttribute('data-selrev') && sel) { revFromText(sel.text, sel.file); window.getSelection().removeAllRanges(); hidePop(); return; }
    if (t.hasAttribute('data-selnote') && sel) { var an = sel.an; window.getSelection().removeAllRanges(); hidePop(); addNote(an); return; }
  });

  function onSelectionEnd(e) {
    var s = window.getSelection(), r0 = root();
    if (!s || !s.rangeCount || s.isCollapsed || !r0) return;
    var ae = document.activeElement; if (ae && /TEXTAREA|INPUT|SELECT/.test(ae.tagName)) return;
    var r = s.getRangeAt(0); if (!r0.contains(r.commonAncestorContainer)) return;
    var idx = buildIndex(r0);
    var a = offsetOf(idx, r.startContainer, r.startOffset), b = offsetOf(idx, r.endContainer, r.endOffset);
    if (a < 0 || b <= a || !idx.text.slice(a, b).trim()) return;
    var an = anchorFor(idx, a, b);
    var codeEl = closestEl(r.commonAncestorContainer, '.code');
    var x = e.clientX, y = e.clientY;
    if (e.changedTouches && e.changedTouches[0]) { x = e.changedTouches[0].clientX; y = e.changedTouches[0].clientY; }
    if (st.active && st.tool === 'highlight') { var m = addHighlight(an, st.color); s.removeAllRanges(); hlPop(m, x, y); return; }
    if (st.active && st.tool === 'text') {
      s.removeAllRanges();
      openDialog({ title: 'Edit text', quote: null, value: an.q, onSave: function (txt) {
        if (txt !== an.q) { snapshot(); pageData(st.key).marks.push({ id: markId(), type: 'edit', q: an.q, pre: an.pre, suf: an.suf, r: txt, at: Date.now() }); saveMarks(); }
      } });
      return;
    }
    if (st.active) return;
    st.pop = null;
    st.sel = { an: an, text: s.toString(), file: codeEl ? codeEl.querySelector('.code-h span').textContent : '' };
    selPop(x, y);
  }
  document.addEventListener('mouseup', function (e) { if (ui.contains(e.target)) return; setTimeout(function () { onSelectionEnd(e); }, 30); });
  document.addEventListener('touchend', function (e) { if (ui.contains(e.target)) return; setTimeout(function () { onSelectionEnd(e); }, 30); });
  document.addEventListener('mousedown', function (e) { if (!popEl.hidden && !ui.contains(e.target)) hidePop(); });
  /* Phones: the selection is usually finished with the drag handles after the finger is lifted, so also react when it settles. */
  var lastTouch = 0, selT = null;
  document.addEventListener('touchstart', function () { lastTouch = Date.now(); }, { passive: true });
  document.addEventListener('selectionchange', function () {
    if (st.active || Date.now() - lastTouch > 15000) return;
    clearTimeout(selT);
    selT = setTimeout(function () {
      var s = window.getSelection(); if (!s || !s.rangeCount || s.isCollapsed) return;
      var rc = s.getRangeAt(0).getBoundingClientRect();
      onSelectionEnd({ clientX: rc.left + rc.width / 2, clientY: rc.bottom });
    }, 500);
  });

  /* In edit mode, buttons/links/inputs on the page do nothing so their text can be selected. */
  var app = root();
  app.addEventListener('click', function (e) {
    if (!st.active) return;
    if (e.target.closest('a,button,input,select,label,textarea,summary')) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  /* Clicks on the page: open a highlight, pin a note, or change an edit. */
  app.addEventListener('click', function (e) {
    var s = window.getSelection(); if (s && !s.isCollapsed) return;
    if (!st.active && e.target.closest('a,button,input,select,label,textarea,summary')) return;
    var idx = buildIndex(app), off = caretOffset(idx, e.clientX, e.clientY); if (off < 0) return;
    var marks = pageObj().marks;
    function hitOf(type) { var hit = null; marks.forEach(function (m) { var l = located[m.id]; if (m.type === type && l && off >= l.s && off < l.e) hit = m; }); return hit; }
    if (!st.active || st.tool === 'highlight') { var h = hitOf('hl'); if (h) hlPop(h, e.clientX, e.clientY); return; }
    if (st.tool === 'text') {
      var ed = hitOf('edit');
      if (ed) openDialog({ title: 'Edit text', quote: 'Old text: ' + ed.q, value: ed.r, deleteLabel: 'Put old text back',
        onSave: function (txt) { if (txt === ed.q) removeMark(ed.id); else patchMark(ed.id, { r: txt }); }, onDelete: function () { removeMark(ed.id); } });
      return;
    }
    if (st.tool === 'note') {
      if (!idx.text.length) return;
      var s0 = Math.min(off, idx.text.length - 1);
      addNote(anchorFor(idx, s0, Math.min(idx.text.length, s0 + 24)));
    }
  });

  /* drawing */
  function toUnits(e) { var rr = app.getBoundingClientRect(), k = 1000 / rr.width; return [Math.round((e.clientX - rr.left) * k * 10) / 10, Math.round((e.clientY - rr.top) * k * 10) / 10]; }
  function unit() { return layout && layout.w ? 1000 / layout.w : 1; }
  function eraseAt(pt) {
    var p = MARKS.pages[st.key]; if (!p || !p.ink.length) return;
    var r = 10 * unit();
    var keep = p.ink.filter(function (s) { return !strokeHit(s, pt, r); });
    if (keep.length !== p.ink.length) { if (!drawing.erased) { snapshot(); drawing.erased = true; } p.ink = keep; saveMarks(); renderInk(); }
  }
  svg.addEventListener('pointerdown', function (e) {
    if (!drawTool()) return;
    e.preventDefault(); svg.setPointerCapture(e.pointerId);
    var pt = toUnits(e);
    if (st.tool === 'eraser') { drawing = { erased: false }; eraseAt(pt); return; }
    var k = unit();
    drawing = { tool: st.tool, c: st.color, w: Math.round((st.tool === 'marker' ? st.size * 4 : st.size) * k * 10) / 10, p: [pt] };
    current = drawing; renderInk();
  });
  svg.addEventListener('pointermove', function (e) {
    if (!drawing) return;
    var pt = toUnits(e);
    if (st.tool === 'eraser') { eraseAt(pt); return; }
    var p = drawing.p, last = p[p.length - 1];
    if (Math.abs(pt[0] - last[0]) + Math.abs(pt[1] - last[1]) < 1.5 * unit()) return;
    p.push(pt); renderInk();
  });
  function up() {
    var d = drawing; drawing = null;
    if (!d || st.tool === 'eraser') return;
    current = null;
    snapshot(); pageData(st.key).ink.push({ tool: d.tool, c: d.c, w: d.w, p: d.p }); saveMarks(); renderInk();
  }
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !popEl.hidden) hidePop();
    if (!(e.ctrlKey || e.metaKey)) return;
    var t = e.target; if (t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable)) return;
    var k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) { if (hist.length) { e.preventDefault(); undo(); } }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { if (redoStack.length) { e.preventDefault(); redo(); } }
  });
  new MutationObserver(soon).observe(app, { childList: true, subtree: true, characterData: true });
  if (window.ResizeObserver) new ResizeObserver(soon).observe(app);
  window.addEventListener('resize', soon);
  new MutationObserver(function () { renderInk(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- Revision page ---------- */
  function lessonInfo(key) {
    var p = key.split('/'), C = window.COURSE.chapters;
    for (var ci = 0; ci < C.length; ci++) if (C[ci].id === p[0]) {
      var ch = C[ci];
      for (var li = 0; li < ch.lessons.length; li++) if (ch.lessons[li].id === p[1])
        return { order: ci * 1000 + li, group: ch.label + ': ' + ch.title, title: 'Lesson ' + (li + 1) + ': ' + ch.lessons[li].t, href: '#/' + key, lesson: ch.lessons[li] };
    }
    if (key === 'mine') return { order: -1, group: 'Written by me', title: 'My own items', href: '#/revision' };
    var names = { home: 'Home', drill: 'Random drill', revision: 'Revision' };
    return { order: 1e6, group: 'Other pages', title: names[key] || key, href: '#/' + (key === 'home' ? '' : key) };
  }
  function itemHtml(it, info) {
    var S = window.SSP, body = '';
    if (it.kind === 'lesson' && info.lesson) {
      var l = info.lesson, codes = l.body.filter(function (b) { return typeof b !== 'string'; });
      body = '<p class="rev-kind">Whole lesson</p>' +
        (l.syntax && l.syntax.length ? '<div class="tbl syn"><table><thead><tr><th>Syntax</th><th>What it does / what you must do</th></tr></thead><tbody>' +
          l.syntax.map(function (r) { return '<tr><td><code>' + esc(r[0]) + '</code></td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
        (codes.length ? '<details class="rev-details"><summary>All code in this lesson (' + codes.length + ' blocks)</summary>' + codes.map(function (c) { return S.codeHtml(c); }).join('') + '</details>' : '') +
        '<p class="small"><a href="' + info.href + '">Open the lesson and practice its ' + (l.write || []).length + ' write-the-code questions →</a></p>';
    } else if (it.kind === 'code') {
      body = '<p class="rev-kind">Code</p>' + S.codeHtml({ code: it.text, file: it.file || 'code' });
    } else if (it.kind === 'custom') {
      body = '<p class="rev-kind">My text</p><blockquote class="rev-quote">' + esc(it.text) + '</blockquote>';
    } else {
      body = '<p class="rev-kind">Text</p><blockquote class="rev-quote">' + esc(it.text) + '</blockquote>';
    }
    return '<div class="rev-item' + (it.done ? ' done' : '') + '">' + body +
      '<div class="row rev-actions"><button type="button" class="btn ghost small' + (it.done ? ' on' : '') + '" data-revdone="' + it.id + '">' + (it.done ? '✓ Reviewed' : 'Mark as reviewed') + '</button>' +
      (it.kind === 'custom' ? '<button type="button" class="btn ghost small" data-revedit="' + it.id + '">Edit</button>' : '') +
      '<button type="button" class="btn ghost small danger-text" data-revdel="' + it.id + '">Remove</button></div></div>';
  }
  function notesTab() {
    var keys = Object.keys(MARKS.pages).filter(function (k) { var p = MARKS.pages[k]; return p.marks.length || p.ink.length; });
    keys.sort(function (a, b) { return lessonInfo(a).order - lessonInfo(b).order; });
    if (!keys.length) return '<p class="empty">Nothing yet. Open any lesson, press <b>✎ Edit</b> (top bar or the round button), then highlight, draw or pin a note. You can also just select text and pick a highlight color.</p>';
    return keys.map(function (k) {
      var p = MARKS.pages[k], lab = lessonInfo(k);
      var hls = p.marks.filter(function (m) { return m.type === 'hl'; }), notes = p.marks.filter(function (m) { return m.type === 'note'; }), edits = p.marks.filter(function (m) { return m.type === 'edit'; });
      return '<section class="panel note-card"><span class="eyebrow">' + esc(lab.group) + '</span><h3><a href="' + lab.href + '">' + esc(lab.title) + '</a></h3>' +
        notes.map(function (m) { return '<p class="note-text">' + esc(m.note) + '</p>'; }).join('') +
        (hls.length ? '<ul class="hl-list">' + hls.map(function (m) { return '<li><span class="hl hl-' + m.c + '">' + esc(m.q.length > 260 ? m.q.slice(0, 260) + '…' : m.q) + '</span>' + (m.note ? '<span class="hl-note">' + esc(m.note) + '</span>' : '') + '</li>'; }).join('') + '</ul>' : '') +
        (edits.length ? '<p class="muted small">' + edits.length + ' text change(s) on this page.</p>' : '') +
        (p.ink.length ? '<p class="muted small">' + p.ink.length + ' drawing stroke(s) on this page.</p>' : '') + '</section>';
    }).join('');
  }
  function renderRevision(appEl) {
    var tab = localStorage.getItem('ssp-rev-tab') || 'list', hideDone = localStorage.getItem('ssp-rev-hide') === '1';
    var items = REV.items.filter(function (i) { return !(hideDone && i.done); });
    var groups = {};
    items.forEach(function (it) { (groups[it.key] = groups[it.key] || []).push(it); });
    var keys = Object.keys(groups).sort(function (a, b) { return lessonInfo(a).order - lessonInfo(b).order; });
    var nDone = REV.items.filter(function (i) { return i.done; }).length;
    var nMarks = Object.keys(MARKS.pages).reduce(function (a, k) { return a + MARKS.pages[k].marks.length; }, 0);
    var h = '<section class="drill rev-page"><span class="eyebrow">Before the exam</span><h1>Revision</h1>' +
      '<p class="lead">Your own list of things to go over again. Add to it from any lesson: select text and press <b>+ Revision</b>, press <b>+ Revision</b> on a code block, or press <b>+ Add lesson to Revision</b> under a lesson title.</p>' +
      '<div class="tabs"><button type="button" class="tab' + (tab === 'list' ? ' on' : '') + '" data-revtab="list">Revision list (' + REV.items.length + ')</button>' +
      '<button type="button" class="tab' + (tab === 'notes' ? ' on' : '') + '" data-revtab="notes">Highlights &amp; notes (' + nMarks + ')</button></div>';
    if (tab === 'notes') h += notesTab();
    else {
      h += '<div class="row rev-tools"><span class="muted small">' + count() + ' to review · ' + nDone + ' reviewed</span>' +
        '<button type="button" class="btn small" data-revadd>+ Write your own</button>' +
        '<button type="button" class="btn ghost small' + (hideDone ? ' on' : '') + '" data-revhide>' + (hideDone ? 'Show reviewed items' : 'Hide reviewed items') + '</button>' +
        (nDone ? (st.confirmClear === 'rev' ? '<button type="button" class="btn ghost small danger-text" data-revclearyes>Remove ' + nDone + ' reviewed item(s)?</button>' : '<button type="button" class="btn ghost small" data-revclear>Remove reviewed items</button>') : '') + '</div>';
      if (!REV.items.length) h += '<p class="empty">Your Revision list is empty. Open a lesson and select any text or code, then press <b>+ Revision</b>, or press <b>+ Write your own</b> above.</p>';
      else if (!items.length) h += '<p class="empty">Everything here is reviewed. Press "Show reviewed items" to see them.</p>';
      h += keys.map(function (k) {
        var info = lessonInfo(k);
        return '<section class="rev-group"><span class="eyebrow">' + esc(info.group) + '</span><h3><a href="' + info.href + '">' + esc(info.title) + '</a></h3>' +
          groups[k].map(function (it) { return itemHtml(it, info); }).join('') + '</section>';
      }).join('');
    }
    appEl.innerHTML = h + (window.SSP && SSP.backupHtml ? SSP.backupHtml() : '') + '</section>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-revtab],[data-revhide],[data-revclear],[data-revclearyes],[data-revdone],[data-revdel],[data-revadd],[data-revedit]'); if (!t || st.active) return;
    var appEl = root();
    if (t.hasAttribute('data-revadd')) {
      openDialog({ title: 'Add your own text to Revision', quote: null, value: '', onSave: function (txt) {
        txt = txt.replace(/\s+$/, ''); if (!txt.trim()) return;
        if (addRevision({ kind: 'custom', text: txt, key: 'mine' })) renderRevision(root());
      } });
      return;
    }
    if (t.dataset.revedit) {
      var ci = REV.items.filter(function (i) { return i.id === t.dataset.revedit; })[0]; if (!ci) return;
      openDialog({ title: 'Edit your text', quote: null, value: ci.text,
        onSave: function (txt) { txt = txt.replace(/\s+$/, ''); if (!txt.trim()) return; ci.text = txt; saveRev(); renderRevision(root()); },
        onDelete: function () { REV.items = REV.items.filter(function (i) { return i.id !== ci.id; }); saveRev(); renderRevision(root()); } });
      return;
    }
    if (t.dataset.revtab) localStorage.setItem('ssp-rev-tab', t.dataset.revtab);
    else if (t.hasAttribute('data-revhide')) localStorage.setItem('ssp-rev-hide', localStorage.getItem('ssp-rev-hide') === '1' ? '0' : '1');
    else if (t.hasAttribute('data-revclear')) { st.confirmClear = 'rev'; renderRevision(appEl); st.confirmClear = false; return; }
    else if (t.hasAttribute('data-revclearyes')) { REV.items = REV.items.filter(function (i) { return !i.done; }); saveRev(); }
    else if (t.dataset.revdone) { REV.items.forEach(function (i) { if (i.id === t.dataset.revdone) i.done = !i.done; }); saveRev(); }
    else if (t.dataset.revdel) { REV.items = REV.items.filter(function (i) { return i.id !== t.dataset.revdel; }); saveRev(); }
    renderRevision(appEl);
  });

  window.EDIT = {
    pageChanged: function (k) {
      st.key = k; hist = []; redoStack = []; applied = {}; located = {}; current = null; drawing = null; st.confirmClear = false;
      hidePop(); closeDialog(); renderBar(); setTimeout(relayout, 40);
    },
    toggle: function () { setActive(!st.active); },
    addRevision: addRevision, hasLesson: hasLesson, count: count, renderRevision: renderRevision
  };
})();
