/* ════════════════════════════════════════════════════════════════════
   diff-engine.js — LCS-based diff with multi-granularity support
   Handles: auto, line, word, char, sentence modes
   Khmer-aware: detects Khmer Unicode and splits on ។
   ════════════════════════════════════════════════════════════════════ */

const DiffEngine = {

  isKhmer(text) {
    return /[\u1780-\u17FF]/.test(text);
  },

  /* ── Split text into comparison units ── */
  splitIntoUnits(text, opts) {
    const MAX = 5000;
    let normalized = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n');

    if (opts.trim) normalized = normalized.split('\n').map(l => l.trim()).join('\n');
    if (opts.ws)   normalized = normalized.replace(/[ \t]+/g, ' ').replace(/ +$/gm, '');

    const gran = opts.gran;
    const khmer = this.isKhmer(normalized);

    // Character mode
    if (gran === 'char') {
      return [...normalized].slice(0, MAX);
    }

    // Word mode
    if (gran === 'word') {
      if (khmer) {
        // Khmer: split on spaces and Khmer punctuation
        return normalized.split(/[\s\u17d4\u17d5\u17d6]+/).filter(s => s.length > 0).slice(0, MAX);
      }
      return normalized.split(/\s+/).filter(s => s.length > 0).slice(0, MAX);
    }

    // Line mode
    if (gran === 'line') {
      return normalized.split(/\n/).map(l => l.trim()).filter(l => l.length > 0).slice(0, MAX);
    }

    // Sentence mode
    if (gran === 'sentence') {
      if (khmer) {
        return normalized
          .replace(/\u17d4\s*/g, '\u17d4\n')
          .replace(/\n{2,}/g, '\n')
          .split('\n').map(l => l.trim()).filter(l => l.length > 1).slice(0, MAX);
      }
      // Latin: split on . ! ? followed by space/newline
      return normalized
        .split(/(?<=[.!?])\s+/)
        .map(s => s.trim()).filter(s => s.length > 0).slice(0, MAX);
    }

    // Auto mode: Khmer → sentence, else paragraph
    if (khmer) {
      return normalized
        .replace(/\u17d4\s*/g, '\u17d4\n')
        .replace(/\n{2,}/g, '\n')
        .split('\n').map(l => l.trim()).filter(l => l.length > 1).slice(0, MAX);
    }

    return normalized.split(/\n+/).map(l => l.trim()).filter(l => l.length > 0).slice(0, MAX);
  },

  /* ── LCS table ── */
  buildLCS(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    return dp;
  },

  /* ── Backtrack LCS into diff ops ── */
  backtrack(dp, a, b) {
    const res = [];
    let i = a.length, j = b.length;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
        res.unshift({ t: 'eq', l: a[i - 1], r: b[j - 1] }); i--; j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        res.unshift({ t: 'ins', l: '', r: b[j - 1] }); j--;
      } else {
        res.unshift({ t: 'del', l: a[i - 1], r: '' }); i--;
      }
    }
    return res;
  },

  /* ── Pair adjacent del+ins into change ── */
  pairChanges(diffs) {
    const out = [];
    for (let i = 0; i < diffs.length; i++) {
      if (diffs[i].t === 'del' && i + 1 < diffs.length && diffs[i + 1].t === 'ins') {
        out.push({ t: 'chg', l: diffs[i].l, r: diffs[i + 1].r }); i++;
      } else {
        out.push(diffs[i]);
      }
    }
    return out;
  },

  /* ── Inline word/char diff for changed lines ── */
  inlineDiff(a, b) {
    let tokA, tokB;
    if (this.isKhmer(a) || this.isKhmer(b)) {
      tokA = [...a]; tokB = [...b];
    } else {
      tokA = a.match(/\S+|\s+/g) || [''];
      tokB = b.match(/\S+|\s+/g) || [''];
    }
    if (tokA.length * tokB.length > 60000) return { lH: this.esc(a), rH: this.esc(b) };
    const dp = this.buildLCS(tokA, tokB);
    const d  = this.backtrack(dp, tokA, tokB);
    let lH = '', rH = '';
    d.forEach(x => {
      if (x.t === 'eq')  { lH += this.esc(x.l); rH += this.esc(x.r); }
      else if (x.t === 'del') lH += `<span class="wd">${this.esc(x.l)}</span>`;
      else                    rH += `<span class="wi">${this.esc(x.r)}</span>`;
    });
    return { lH, rH };
  },

  /* ── HTML escape ── */
  esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  },

  /* ── Compute full diff ── */
  compute(text1, text2, opts) {
    let cmpT1 = text1, cmpT2 = text2;
    if (opts.case) { cmpT1 = cmpT1.toLowerCase(); cmpT2 = cmpT2.toLowerCase(); }

    const khmer = this.isKhmer(text1) || this.isKhmer(text2);
    const a = this.splitIntoUnits(cmpT1, opts);
    const b = this.splitIntoUnits(cmpT2, opts);

    // For display, use original text units (not lowercased)
    const aDisp = opts.case ? this.splitIntoUnits(text1, opts) : a;
    const bDisp = opts.case ? this.splitIntoUnits(text2, opts) : b;

    const dp  = this.buildLCS(a, b);
    const raw = this.backtrack(dp, a, b);

    // Replace display values
    let ai = 0, bi = 0;
    raw.forEach(d => {
      if (d.t === 'eq')  { d.l = aDisp[ai]; d.r = bDisp[bi]; ai++; bi++; }
      if (d.t === 'del') { d.l = aDisp[ai]; ai++; }
      if (d.t === 'ins') { d.r = bDisp[bi]; bi++; }
    });

    const diffs = this.pairChanges(raw);

    // Compute stats
    let added = 0, removed = 0, changed = 0, equal = 0;
    diffs.forEach(d => {
      if (d.t === 'ins') added++;
      else if (d.t === 'del') removed++;
      else if (d.t === 'chg') changed++;
      else equal++;
    });
    const total = added + removed + changed * 2 + equal;
    const similarity = total ? Math.round((equal * 2 / total) * 100) : 100;

    return { diffs, khmer, stats: { added, removed, changed, equal, similarity } };
  },

  /* ── Build merged result text as Markdown (for editable panel) ── */
  buildMergedResult(diffs) {
    const lines = [];
    diffs.forEach(d => {
      if (d.t === 'eq') {
        lines.push(d.l || '');
      } else if (d.t === 'ins') {
        // New content — show as bold (addition)
        lines.push(`**${d.r || ''}**`);
      } else if (d.t === 'del') {
        // Removed content — show as strikethrough
        lines.push(`~~${d.l || ''}~~`);
      } else if (d.t === 'chg') {
        // Changed — show old as strikethrough, new as bold
        lines.push(`~~${d.l || ''}~~ → **${d.r || ''}**`);
      }
    });
    return lines.join('\n');
  },

  /* ── Render diff as HTML ── */
  render(diffs, n1, n2, khmer, viewMode, gran) {
    const { added, removed, changed, equal, similarity } = this.computeStats(diffs);

    if (added === 0 && removed === 0 && changed === 0) {
      return `<div class="no-diff">
        <div style="font-size:2.6rem;margin-bottom:12px">✅</div>
        <strong>${i18n.t('identical')}</strong>
        <small>${i18n.t('identical_sub')}</small>
      </div>`;
    }

    // Mode tag
    let modeTag = '';
    if (khmer) {
      modeTag = `<div class="mode-tag">${i18n.t('khmer_mode')}</div>`;
    } else if (gran === 'sentence') {
      modeTag = `<div class="mode-tag blue">${i18n.t('sentence_mode')}</div>`;
    } else {
      modeTag = `<div class="mode-tag blue">${i18n.t('para_mode')}</div>`;
    }

    const statsHtml = `${modeTag}<div class="stats">
      <div class="stat a"><strong>+${added + changed}</strong>${i18n.t('additions')}</div>
      <div class="stat r"><strong>−${removed + changed}</strong>${i18n.t('removals')}</div>
      <div class="stat c"><strong>${changed}</strong>${i18n.t('changed')}</div>
      <div class="stat s"><strong>${similarity}%</strong>${i18n.t('similarity')}</div>
    </div>`;

    const rows = viewMode === 'inline' ? this.renderInline(diffs) : this.renderSplit(diffs);

    return `${statsHtml}
      <div class="diff-wrap">
        <div class="diff-hdr">
          <div>− ${this.esc(n1)}</div>
          <div>+ ${this.esc(n2)}</div>
        </div>
        <div class="diff-body">${rows}</div>
      </div>`;
  },

  computeStats(diffs) {
    let added = 0, removed = 0, changed = 0, equal = 0;
    diffs.forEach(d => {
      if (d.t === 'ins') added++;
      else if (d.t === 'del') removed++;
      else if (d.t === 'chg') changed++;
      else equal++;
    });
    const total = added + removed + changed * 2 + equal;
    const similarity = total ? Math.round((equal * 2 / total) * 100) : 100;
    return { added, removed, changed, equal, similarity };
  },

  renderSplit(diffs) {
    let rows = '';
    diffs.forEach((d, idx) => {
      const noteBtn = `<button class="row-add-note" onclick="Annotations.addRowNote(${idx}, '${this.esc((d.l || d.r || '').substring(0, 60)).replace(/'/g, '\\\'')}')">📝 Add note</button>`;
      if (d.t === 'eq') {
        const v = this.esc(d.l) || '&nbsp;';
        rows += `<div class="diff-row eq" data-row-index="${idx}">
          <div class="dc L"><span class="g">&nbsp;</span><span class="v">${v}</span></div>
          <div class="dc R"><span class="g">&nbsp;</span><span class="v">${v}</span></div>
          ${noteBtn}
        </div>`;
      } else if (d.t === 'del') {
        rows += `<div class="diff-row del" data-row-index="${idx}">
          <div class="dc L"><span class="g">−</span><span class="v">${this.esc(d.l) || '&nbsp;'}</span></div>
          <div class="dc R"><span class="g"></span><span class="v"></span></div>
          ${noteBtn}
        </div>`;
      } else if (d.t === 'ins') {
        rows += `<div class="diff-row ins" data-row-index="${idx}">
          <div class="dc L"><span class="g"></span><span class="v"></span></div>
          <div class="dc R"><span class="g">+</span><span class="v">${this.esc(d.r) || '&nbsp;'}</span></div>
          ${noteBtn}
        </div>`;
      } else if (d.t === 'chg') {
        const { lH, rH } = this.inlineDiff(d.l, d.r);
        rows += `<div class="diff-row chg" data-row-index="${idx}">
          <div class="dc L"><span class="g">~</span><span class="v">${lH || '&nbsp;'}</span></div>
          <div class="dc R"><span class="g">~</span><span class="v">${rH || '&nbsp;'}</span></div>
          ${noteBtn}
        </div>`;
      }
    });
    return rows;
  },

  renderInline(diffs) {
    let rows = '';
    diffs.forEach((d, idx) => {
      const noteBtn = `<button class="row-add-note" onclick="Annotations.addRowNote(${idx}, '${this.esc((d.l || d.r || '').substring(0, 60)).replace(/'/g, '\\\'')}')">📝 Add note</button>`;
      if (d.t === 'eq') {
        rows += `<div class="diff-row eq" data-row-index="${idx}">
          <div class="dc L" style="grid-column:1/-1"><span class="g">&nbsp;</span><span class="v">${this.esc(d.l) || '&nbsp;'}</span></div>
          ${noteBtn}
        </div>`;
      } else if (d.t === 'del') {
        rows += `<div class="diff-row del" data-row-index="${idx}">
          <div class="dc L" style="grid-column:1/-1"><span class="g">−</span><span class="v">${this.esc(d.l) || '&nbsp;'}</span></div>
          ${noteBtn}
        </div>`;
      } else if (d.t === 'ins') {
        rows += `<div class="diff-row ins" data-row-index="${idx}">
          <div class="dc R" style="grid-column:1/-1"><span class="g">+</span><span class="v">${this.esc(d.r) || '&nbsp;'}</span></div>
          ${noteBtn}
        </div>`;
      } else if (d.t === 'chg') {
        const { lH, rH } = this.inlineDiff(d.l, d.r);
        rows += `<div class="diff-row chg" data-row-index="${idx}">
          <div class="dc L" style="grid-column:1/-1"><span class="g">~</span><span class="v">${lH || '&nbsp;'}</span></div>
          <div class="dc R" style="grid-column:1/-1"><span class="g">→</span><span class="v">${rH || '&nbsp;'}</span></div>
          ${noteBtn}
        </div>`;
      }
    });
    return rows;
  },
};