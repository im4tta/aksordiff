/* ════════════════════════════════════════════════════════════════════
   app.js — Main application controller
   Wires UI, state, sessions, export, keyboard shortcuts
   ════════════════════════════════════════════════════════════════════ */

/* ── State ── */
const FILES = { 1: null, 2: null };
let currentMode = 'text';
let currentResult = null;   // { diffs, khmer, stats, names, mergedText }
let autoSaveTimer;

/* ════════════════════════════════════════════════════════════════════
   INIT
   ════════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  i18n.init();
  initTabs();
  initFileZones();
  initEditors();
  initOptions();
  initActions();
  initSearch();
  initExport();
  initTheme();
  initKeyboard();
  initResultsPanel();
  Annotations.init();
  restoreAutoSave();
});

/* ════════════════════════════════════════════════════════════════════
   MODE TABS
   ════════════════════════════════════════════════════════════════════ */
function initTabs() {
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentMode = tab.dataset.mode;
      document.getElementById('text-mode').style.display = currentMode === 'text' ? '' : 'none';
      document.getElementById('file-mode').style.display = currentMode === 'file' ? '' : 'none';
    };
  });
}

/* ════════════════════════════════════════════════════════════════════
   FILE ZONES
   ════════════════════════════════════════════════════════════════════ */
function initFileZones() {
  [1, 2].forEach(n => {
    const zone  = document.getElementById('z' + n);
    const input = document.getElementById('f' + n);
    zone.onclick = () => input.click();
    input.onchange = e => { if (e.target.files[0]) loadFile(n, e.target.files[0]); };
    zone.addEventListener('dragover',  e => { e.preventDefault(); zone.classList.add('over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('over'));
    zone.addEventListener('drop', e => {
      e.preventDefault(); zone.classList.remove('over');
      const f = e.dataTransfer.files[0];
      if (f) loadFile(n, f);
    });
  });
}

function loadFile(n, file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['docx', 'pdf', 'txt', 'html', 'md'].includes(ext)) {
    showErr(i18n.t('err_unsupported'));
    return;
  }
  FILES[n] = file;
  document.getElementById('n' + n).textContent = file.name;
  document.getElementById('i' + n).textContent =
    ext === 'pdf' ? '📕' : ext === 'txt' ? '📄' : ext === 'docx' ? '📘' : '📄';
  document.getElementById('z' + n).classList.add('loaded');
  document.getElementById('s' + n).textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
  document.getElementById('err-box').innerHTML = '';
}

/* ════════════════════════════════════════════════════════════════════
   EDITERS
   ════════════════════════════════════════════════════════════════════ */
function initEditors() {
  [1, 2].forEach(n => {
    const ta = document.getElementById('e' + n);
    ta.addEventListener('input', () => {
      updateCharCount(n);
      scheduleAutoSave();
    });
    ta.addEventListener('dragover',  e => { e.preventDefault(); ta.style.borderColor = 'var(--blue)'; });
    ta.addEventListener('dragleave', () => { ta.style.borderColor = ''; });
    ta.addEventListener('drop', async e => {
      e.preventDefault(); ta.style.borderColor = '';
      const f = e.dataTransfer.files[0];
      if (f && f.name.endsWith('.txt')) {
        ta.value = await f.text();
        updateCharCount(n);
        toast(`Loaded ${f.name}`);
      }
    });
  });

  document.querySelectorAll('[data-clear]').forEach(btn => {
    btn.onclick = () => {
      const n = btn.dataset.clear;
      document.getElementById('e' + n).value = '';
      updateCharCount(n);
    };
  });

  document.querySelectorAll('[data-paste]').forEach(btn => {
    btn.onclick = async () => {
      const n = btn.dataset.paste;
      try {
        const text = await navigator.clipboard.readText();
        document.getElementById('e' + n).value = text;
        updateCharCount(n);
        toast(i18n.t('toast_pasted'));
      } catch {
        toast(i18n.t('toast_clipboard_err'));
      }
    };
  });
}

function updateCharCount(n) {
  const ta = document.getElementById('e' + n);
  const chars = ta.value.length;
  const lines = ta.value.split('\n').length;
  document.getElementById('c' + n).textContent = `${chars} ${i18n.t('chars')} · ${lines} ${i18n.t('gran_line').toLowerCase()}`;
}

/* ════════════════════════════════════════════════════════════════════
   OPTIONS
   ════════════════════════════════════════════════════════════════════ */
function initOptions() {
  const saved = JSON.parse(localStorage.getItem('ddp_options') || '{}');
  if (saved.ws)   document.getElementById('opt-ws').checked = true;
  if (saved.case) document.getElementById('opt-case').checked = true;
  if (saved.trim) document.getElementById('opt-trim').checked = true;
  if (saved.gran) document.getElementById('opt-gran').value = saved.gran;
  if (saved.view) document.getElementById('opt-view').value = saved.view;

  ['opt-ws', 'opt-case', 'opt-trim'].forEach(id => {
    document.getElementById(id).onchange = saveOptions;
  });
  document.getElementById('opt-gran').onchange = saveOptions;
  document.getElementById('opt-view').onchange = saveOptions;
}

function saveOptions() {
  localStorage.setItem('ddp_options', JSON.stringify({
    ws:   document.getElementById('opt-ws').checked,
    case: document.getElementById('opt-case').checked,
    trim: document.getElementById('opt-trim').checked,
    gran: document.getElementById('opt-gran').value,
    view: document.getElementById('opt-view').value,
  }));
}

function getOptions() {
  return {
    ws:   document.getElementById('opt-ws').checked,
    case: document.getElementById('opt-case').checked,
    trim: document.getElementById('opt-trim').checked,
    gran: document.getElementById('opt-gran').value,
    view: document.getElementById('opt-view').value,
  };
}

/* ════════════════════════════════════════════════════════════════════
   ACTIONS
   ════════════════════════════════════════════════════════════════════ */
function initActions() {
  document.getElementById('btn-compare').onclick = run;
  document.getElementById('btn-swap').onclick = swap;
  document.getElementById('btn-clear-all').onclick = clearAll;
}

function swap() {
  if (currentMode === 'text') {
    const e1 = document.getElementById('e1');
    const e2 = document.getElementById('e2');
    [e1.value, e2.value] = [e2.value, e1.value];
    updateCharCount(1);
    updateCharCount(2);
  } else {
    [FILES[1], FILES[2]] = [FILES[2], FILES[1]];
    [1, 2].forEach(n => {
      const f = FILES[n];
      if (f) {
        document.getElementById('n' + n).textContent = f.name;
        const ext = f.name.split('.').pop().toLowerCase();
        document.getElementById('i' + n).textContent = ext === 'pdf' ? '📕' : '📄';
        document.getElementById('z' + n).classList.add('loaded');
      } else {
        document.getElementById('n' + n).textContent = '';
        document.getElementById('i' + n).textContent = '📄';
        document.getElementById('z' + n).classList.remove('loaded');
      }
    });
  }
  toast(i18n.t('toast_swapped'));
}

function clearAll() {
  document.getElementById('e1').value = '';
  document.getElementById('e2').value = '';
  updateCharCount(1);
  updateCharCount(2);
  FILES[1] = null; FILES[2] = null;
  [1, 2].forEach(n => {
    document.getElementById('n' + n).textContent = '';
    document.getElementById('s' + n).textContent = '';
    document.getElementById('i' + n).textContent = '📄';
    document.getElementById('z' + n).classList.remove('loaded');
    document.getElementById('f' + n).value = '';
  });
  document.getElementById('out').innerHTML = '';
  document.getElementById('diff-output').innerHTML = '';
  document.getElementById('err-box').innerHTML = '';
  document.getElementById('search-bar').style.display = 'none';
  document.getElementById('results-panel').style.display = 'none';
  document.getElementById('result-editor').value = '';
  currentResult = null;
  toast(i18n.t('toast_cleared'));
}

/* ════════════════════════════════════════════════════════════════════
   SEARCH
   ════════════════════════════════════════════════════════════════════ */
function initSearch() {
  const input = document.getElementById('search-input');
  input.addEventListener('input', () => filterDiff(input.value));
  document.getElementById('search-clear').onclick = () => {
    input.value = '';
    filterDiff('');
  };
}

function filterDiff(query) {
  const rows = document.querySelectorAll('.diff-row');
  const count = document.getElementById('search-count');
  if (!query) {
    rows.forEach(r => r.classList.remove('filtered'));
    count.textContent = '';
    return;
  }
  let visible = 0;
  const q = query.toLowerCase();
  rows.forEach(r => {
    if (r.textContent.toLowerCase().includes(q)) {
      r.classList.remove('filtered');
      visible++;
    } else {
      r.classList.add('filtered');
    }
  });
  count.textContent = `${visible} / ${rows.length}`;
}

/* ════════════════════════════════════════════════════════════════════
   RESULTS PANEL — tabs: diff, edit, notes
   ════════════════════════════════════════════════════════════════════ */
function initResultsPanel() {
  document.querySelectorAll('.results-tab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('.results-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.results-pane').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('pane-' + tab.dataset.rtab).classList.add('active');
      // Refresh preview when switching to edit tab
      if (tab.dataset.rtab === 'edit') updateMarkdownPreview();
    };
  });

  // ── Markdown editor + preview ──
  const editor = document.getElementById('result-editor');
  const preview = document.getElementById('md-preview');
  const grid = document.getElementById('md-editor-grid');

  editor.addEventListener('input', () => {
    const chars = editor.value.length;
    const lines = editor.value.split('\n').length;
    document.getElementById('result-count').textContent = `${chars} ${i18n.t('chars')} · ${lines} ${i18n.t('gran_line').toLowerCase()}`;
    if (currentResult) {
      currentResult.mergedText = editor.value;
      localStorage.setItem('ddp_last_result', editor.value);
    }
    updateMarkdownPreview();
  });

  function updateMarkdownPreview() {
    preview.innerHTML = Markdown.render(editor.value);
  }

  // Edit mode toggles
  const btnSplit = document.getElementById('edit-mode-split');
  const btnEdit = document.getElementById('edit-mode-edit');
  const btnPreview = document.getElementById('edit-mode-preview');

  btnSplit.onclick = () => {
    grid.classList.remove('edit-only', 'preview-only');
    [btnSplit, btnEdit, btnPreview].forEach(b => b.classList.remove('active'));
    btnSplit.classList.add('active');
    updateMarkdownPreview();
  };
  btnEdit.onclick = () => {
    grid.classList.remove('preview-only');
    grid.classList.add('edit-only');
    [btnSplit, btnEdit, btnPreview].forEach(b => b.classList.remove('active'));
    btnEdit.classList.add('active');
  };
  btnPreview.onclick = () => {
    grid.classList.remove('edit-only');
    grid.classList.add('preview-only');
    [btnSplit, btnEdit, btnPreview].forEach(b => b.classList.remove('active'));
    btnPreview.classList.add('active');
    updateMarkdownPreview();
  };

  // Copy / download
  document.getElementById('edit-copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(editor.value);
      toast(i18n.t('toast_copied_result'));
    } catch { toast(i18n.t('toast_clipboard_err')); }
  };

  document.getElementById('edit-download').onclick = () => {
    downloadFile('merged-result.md', editor.value, 'text/markdown');
  };
}

/* ════════════════════════════════════════════════════════════════════
   EXPORT
   ════════════════════════════════════════════════════════════════════ */
function initExport() {
  const btn = document.getElementById('export-btn');
  const menu = document.getElementById('export-menu');
  btn.onclick = (e) => {
    e.stopPropagation();
    if (!currentResult) { toast(i18n.t('toast_run_first')); return; }
    menu.classList.toggle('open');
  };
  document.addEventListener('click', () => menu.classList.remove('open'));
  document.querySelectorAll('.export-item').forEach(item => {
    item.onclick = (e) => {
      e.stopPropagation();
      menu.classList.remove('open');
      const type = item.dataset.export;
      if (type === 'html')  exportHTML();
      if (type === 'json')  exportJSON();
      if (type === 'txt')   exportTXT();
      if (type === 'csv')   exportCSV();
      if (type === 'md')    exportMD();
      if (type === 'copy')  copyToClipboard();
    };
  });
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
  toast(`${i18n.t('toast_downloaded')}: ${filename}`);
}

function exportHTML() {
  const r = currentResult;
  const s = r.stats;
  const diffBody = document.querySelector('.diff-body');
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Diff Report — ${DiffEngine.esc(r.names.n1)} vs ${DiffEngine.esc(r.names.n2)}</title>
<style>
body{font-family:Inter,system-ui,sans-serif;background:#0d1117;color:#e6edf3;margin:0;padding:20px}
.diff-wrap{background:#161b22;border:1px solid #30363d;border-radius:10px;overflow:hidden}
.diff-hdr{display:grid;grid-template-columns:1fr 1fr;background:#21262d;border-bottom:1px solid #30363d}
.diff-hdr>div{padding:9px 14px;font-size:.73rem;font-weight:600;color:#7d8590;font-family:monospace}
.diff-hdr>div:first-child{border-right:1px solid #30363d}
.diff-row{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid rgba(48,54,61,.4)}
.dc{padding:4px 14px 4px 10px;min-height:30px;font-size:.8rem;line-height:1.8;white-space:pre-wrap;word-break:break-word;display:flex;gap:8px}
.dc:first-child{border-right:1px solid #30363d}
.dc .g{width:14px;text-align:center;font-weight:700;font-size:.7rem;color:#7d8590;font-family:monospace}
.diff-row.del .dc.L{background:rgba(248,81,73,.15);color:#f85149}
.diff-row.ins .dc.R{background:rgba(46,160,67,.15);color:#56d364}
.diff-row.chg .dc.L{background:rgba(248,81,73,.07)} .diff-row.chg .dc.R{background:rgba(46,160,67,.07)}
.wd{background:rgba(248,81,73,.38);border-radius:2px} .wi{background:rgba(56,211,100,.38);border-radius:2px}
.stats{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap}
.stat{background:#161b22;border:1px solid #30363d;border-radius:8px;padding:8px 14px;font-size:.75rem;color:#7d8590}
.stat strong{font-size:1.05rem;display:block}
.stat.a strong{color:#56d364}.stat.r strong{color:#f85149}.stat.c strong{color:#e3b341}.stat.s strong{color:#58a6ff}
h1{font-size:1.3rem;margin-bottom:8px} .meta{color:#7d8590;font-size:.8rem;margin-bottom:16px}
</style></head><body>
<h1>Diff Report</h1>
<div class="meta">Comparing <strong>${DiffEngine.esc(r.names.n1)}</strong> vs <strong>${DiffEngine.esc(r.names.n2)}</strong><br>
Generated: ${new Date().toLocaleString()}</div>
<div class="stats">
<div class="stat a"><strong>+${s.added + s.changed}</strong>additions</div>
<div class="stat r"><strong>−${s.removed + s.changed}</strong>removals</div>
<div class="stat c"><strong>${s.changed}</strong>changed</div>
<div class="stat s"><strong>${s.similarity}%</strong>similarity</div>
</div>
<div class="diff-wrap">
<div class="diff-hdr"><div>− ${DiffEngine.esc(r.names.n1)}</div><div>+ ${DiffEngine.esc(r.names.n2)}</div></div>
<div class="diff-body">${diffBody ? diffBody.innerHTML : ''}</div>
</div>
</body></html>`;
  downloadFile('diff-report.html', html, 'text/html');
}

function exportJSON() {
  const r = currentResult;
  const data = {
    generated: new Date().toISOString(),
    file1: r.names.n1,
    file2: r.names.n2,
    khmer: r.khmer,
    stats: r.stats,
    mergedResult: document.getElementById('result-editor').value,
    notes: Annotations.notes,
    diffs: r.diffs.map(d => ({ type: d.t, left: d.l || '', right: d.r || '' })),
  };
  downloadFile('diff-data.json', JSON.stringify(data, null, 2), 'application/json');
}

function exportTXT() {
  const r = currentResult;
  let txt = `Diff Report — ${r.names.n1} vs ${r.names.n2}\n`;
  txt += `Generated: ${new Date().toLocaleString()}\n`;
  txt += `${'─'.repeat(60)}\n\n`;
  r.diffs.forEach(d => {
    if (d.t === 'eq')  txt += `  ${d.l}\n`;
    if (d.t === 'del') txt += `- ${d.l}\n`;
    if (d.t === 'ins') txt += `+ ${d.r}\n`;
    if (d.t === 'chg') txt += `~ ${d.l}\n  → ${d.r}\n`;
  });
  downloadFile('diff-report.txt', txt, 'text/plain');
}

function exportCSV() {
  const r = currentResult;
  let csv = 'type,left,right\n';
  r.diffs.forEach(d => {
    const l = (d.l || '').replace(/"/g, '""');
    const rv = (d.r || '').replace(/"/g, '""');
    csv += `${d.t},"${l}","${rv}"\n`;
  });
  downloadFile('diff-summary.csv', csv, 'text/csv');
}

function exportMD() {
  const r = currentResult;
  const s = r.stats;
  let md = `# Diff Report\n\n`;
  md += `**Comparing:** ${r.names.n1} vs ${r.names.n2}\n\n`;
  md += `**Generated:** ${new Date().toLocaleString()}\n\n`;
  md += `| Metric | Value |\n|--------|-------|\n`;
  md += `| Additions | +${s.added + s.changed} |\n`;
  md += `| Removals | −${s.removed + s.changed} |\n`;
  md += `| Changed | ${s.changed} |\n`;
  md += `| Similarity | ${s.similarity}% |\n\n`;
  md += `## Differences\n\n`;
  r.diffs.forEach((d, idx) => {
    const rowNotes = Annotations.getRowNotes(idx);
    let noteTag = '';
    if (rowNotes.length > 0) {
      noteTag = ' <!-- 📝 ' + rowNotes.map(n => n.text.replace(/-->/g, '')).join(' | ') + ' -->';
    }
    if (d.t === 'eq')  md += `${d.l}\n\n`;
    if (d.t === 'del') md += `~~${d.l}~~${noteTag}\n\n`;
    if (d.t === 'ins') md += `**${d.r}**${noteTag}\n\n`;
    if (d.t === 'chg') md += `~~${d.l}~~ → **${d.r}**${noteTag}\n\n`;
  });
  // Include editable result
  const editedResult = document.getElementById('result-editor').value;
  if (editedResult && editedResult.trim()) {
    md += `## Edited Result\n\n${editedResult}\n\n`;
  }
  // Include notes
  if (Annotations.notes.length > 0) {
    md += `## Notes & Comments\n\n`;
    Annotations.notes.forEach(n => {
      const rowTag = n.rowIndex !== null ? ` *(Row ${n.rowIndex + 1})*` : ' *(General)*';
      md += `- ${n.text}${rowTag} _(${new Date(n.date).toLocaleString()})_\n`;
    });
  }
  downloadFile('diff-report.md', md, 'text/markdown');
}

async function copyToClipboard() {
  const r = currentResult;
  let txt = '';
  r.diffs.forEach(d => {
    if (d.t === 'eq')  txt += `  ${d.l}\n`;
    if (d.t === 'del') txt += `- ${d.l}\n`;
    if (d.t === 'ins') txt += `+ ${d.r}\n`;
    if (d.t === 'chg') txt += `~ ${d.l} → ${d.r}\n`;
  });
  try {
    await navigator.clipboard.writeText(txt);
    toast(i18n.t('toast_copied'));
  } catch { toast(i18n.t('toast_clipboard_err')); }
}

/* ════════════════════════════════════════════════════════════════════
   THEME
   ════════════════════════════════════════════════════════════════════ */
function initTheme() {
  const saved = localStorage.getItem('ddp_theme') || 'dark';
  setTheme(saved);
  document.getElementById('theme-btn').onclick = () => {
    const cur = document.documentElement.dataset.theme;
    setTheme(cur === 'dark' ? 'light' : 'dark');
  };
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('ddp_theme', theme);
  document.getElementById('theme-label').textContent = theme === 'dark' ? '🌙' : '☀️';
}

/* ════════════════════════════════════════════════════════════════════
   KEYBOARD SHORTCUTS
   ════════════════════════════════════════════════════════════════════ */
function initKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); run(); }
    if (e.ctrlKey && e.key === 's')     { e.preventDefault(); saveSession(); }
    if (e.ctrlKey && e.key === 't')     { e.preventDefault(); document.getElementById('theme-btn').click(); }
    if (e.key === 'Escape') closeModal();
  });
}

/* ════════════════════════════════════════════════════════════════════
   SAVE / LOAD SESSIONS
   ════════════════════════════════════════════════════════════════════ */
document.getElementById('save-btn').onclick = saveSession;
document.getElementById('load-btn').onclick = showLoadModal;

function saveSession() {
  const name = prompt(i18n.t('save') + ':', `Session ${new Date().toLocaleDateString()}`);
  if (!name) return;
  const sessions = JSON.parse(localStorage.getItem('ddp_sessions') || '[]');
  const id = Date.now().toString();
  sessions.push({
    id,
    name,
    date: new Date().toISOString(),
    text1: document.getElementById('e1').value,
    text2: document.getElementById('e2').value,
    options: getOptions(),
    result: document.getElementById('result-editor').value,
    notes: Annotations.notes,
  });
  localStorage.setItem('ddp_sessions', JSON.stringify(sessions));
  Annotations.setSession(id);
  toast(i18n.t('toast_saved') + ' "' + name + '"');
}

function showLoadModal() {
  const sessions = JSON.parse(localStorage.getItem('ddp_sessions') || '[]');
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');

  let listHtml = '';
  if (sessions.length === 0) {
    listHtml = `<div class="empty-state">${i18n.t('no_sessions')}</div>`;
  } else {
    listHtml = '<div class="session-list">' + sessions.slice().reverse().map(s => `
      <div class="session-item" data-id="${s.id}">
        <div class="session-info">
          <div class="session-name">${DiffEngine.esc(s.name)}</div>
          <div class="session-meta">${new Date(s.date).toLocaleString()} · ${(s.text1.length + s.text2.length)} ${i18n.t('chars')}</div>
        </div>
        <button class="session-delete" data-del="${s.id}">✕</button>
      </div>`).join('') + '</div>';
  }

  content.innerHTML = `
    <h2>${i18n.t('load_title')}</h2>
    ${listHtml}
    <div class="modal-actions">
      <button class="hdr-btn" onclick="closeModal()">${i18n.t('close')}</button>
    </div>`;

  content.querySelectorAll('.session-item').forEach(item => {
    item.onclick = (e) => { if (e.target.dataset.del) return; loadSession(item.dataset.id); };
  });
  content.querySelectorAll('[data-del]').forEach(btn => {
    btn.onclick = (e) => { e.stopPropagation(); deleteSession(btn.dataset.del); };
  });
  overlay.style.display = '';
}

function loadSession(id) {
  const sessions = JSON.parse(localStorage.getItem('ddp_sessions') || '[]');
  const s = sessions.find(x => x.id === id);
  if (!s) return;

  document.querySelector('.mode-tab[data-mode="text"]').click();
  document.getElementById('e1').value = s.text1;
  document.getElementById('e2').value = s.text2;
  updateCharCount(1);
  updateCharCount(2);

  if (s.options) {
    document.getElementById('opt-ws').checked = s.options.ws || false;
    document.getElementById('opt-case').checked = s.options.case || false;
    document.getElementById('opt-trim').checked = s.options.trim || false;
    if (s.options.gran) document.getElementById('opt-gran').value = s.options.gran;
    if (s.options.view) document.getElementById('opt-view').value = s.options.view;
  }

  if (s.result) {
    document.getElementById('result-editor').value = s.result;
    const chars = s.result.length;
    const lines = s.result.split('\n').length;
    document.getElementById('result-count').textContent = `${chars} ${i18n.t('chars')} · ${lines}`;
    const preview = document.getElementById('md-preview');
    if (preview) preview.innerHTML = Markdown.render(s.result);
  }

  Annotations.setSession(id);
  if (s.notes) {
    Annotations.notes = s.notes;
    Annotations.save();
    Annotations.render();
  }

  closeModal();
  toast(i18n.t('toast_loaded') + ' "' + s.name + '"');
}

function deleteSession(id) {
  let sessions = JSON.parse(localStorage.getItem('ddp_sessions') || '[]');
  sessions = sessions.filter(s => s.id !== id);
  localStorage.setItem('ddp_sessions', JSON.stringify(sessions));
  localStorage.removeItem('ddp_notes_' + id);
  showLoadModal();
  toast(i18n.t('toast_deleted'));
}

function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
}
document.getElementById('modal-overlay').onclick = (e) => {
  if (e.target.id === 'modal-overlay') closeModal();
};

/* ════════════════════════════════════════════════════════════════════
   AUTO-SAVE
   ════════════════════════════════════════════════════════════════════ */
function scheduleAutoSave() {
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => {
    localStorage.setItem('ddp_autosave', JSON.stringify({
      text1: document.getElementById('e1').value,
      text2: document.getElementById('e2').value,
    }));
  }, 1000);
}

function restoreAutoSave() {
  const last = localStorage.getItem('ddp_autosave');
  if (last) {
    try {
      const data = JSON.parse(last);
      if (data.text1) document.getElementById('e1').value = data.text1;
      if (data.text2) document.getElementById('e2').value = data.text2;
      updateCharCount(1);
      updateCharCount(2);
    } catch {}
  }
  // Restore last result
  const lastResult = localStorage.getItem('ddp_last_result');
  if (lastResult) {
    document.getElementById('result-editor').value = lastResult;
    const chars = lastResult.length;
    const lines = lastResult.split('\n').length;
    document.getElementById('result-count').textContent = `${chars} ${i18n.t('chars')} · ${lines}`;
    const preview = document.getElementById('md-preview');
    if (preview) preview.innerHTML = Markdown.render(lastResult);
  }
}

/* ════════════════════════════════════════════════════════════════════
   MAIN — run comparison
   ════════════════════════════════════════════════════════════════════ */
async function run() {
  const btn = document.getElementById('btn-compare');
  btn.disabled = true;
  document.getElementById('err-box').innerHTML = '';
  document.getElementById('search-bar').style.display = 'none';
  document.getElementById('results-panel').style.display = 'none';
  setOut(`<div class="loading"><div class="spin"></div><div class="loading-txt">${i18n.t('proc_processing')}</div></div>`);

  try {
    let t1, t2, n1, n2;

    if (currentMode === 'file') {
      if (!FILES[1] || !FILES[2]) {
        setOut('');
        showErr(i18n.t('err_files'));
        btn.disabled = false;
        return;
      }
      n1 = FILES[1].name; n2 = FILES[2].name;

      setOut(`<div class="loading"><div class="spin"></div><div class="loading-txt">${i18n.t('proc_extracting')}</div></div>`);
      await tick();

      [t1, t2] = await Promise.all([
        TextExtractor.extractText(FILES[1]),
        TextExtractor.extractText(FILES[2]),
      ]);

      if (!t1.trim() && !t2.trim()) {
        setOut('');
        showErr('No text could be extracted from these files. Make sure they contain selectable text layers.');
        btn.disabled = false;
        return;
      }
    } else {
      t1 = document.getElementById('e1').value;
      t2 = document.getElementById('e2').value;
      n1 = 'Version 1'; n2 = 'Version 2';
      if (!t1.trim() && !t2.trim()) {
        setOut('');
        showErr(i18n.t('err_empty'));
        btn.disabled = false;
        return;
      }
    }

    setOut(`<div class="loading"><div class="spin"></div><div class="loading-txt">${i18n.t('proc_computing')}</div></div>`);
    await tick();

    const opts = getOptions();
    const result = DiffEngine.compute(t1, t2, opts);

    currentResult = {
      diffs: result.diffs,
      khmer: result.khmer,
      stats: result.stats,
      names: { n1, n2 },
      mergedText: DiffEngine.buildMergedResult(result.diffs),
    };

    // Render diff
    const diffHtml = DiffEngine.render(result.diffs, n1, n2, result.khmer, opts.view, opts.gran);
    document.getElementById('diff-output').innerHTML = diffHtml;
    setOut('');

    // Show results panel
    document.getElementById('results-panel').style.display = '';
    document.getElementById('search-bar').style.display = '';

    // Populate editable result with Markdown formatting
    const mdText = DiffEngine.buildMergedResult(result.diffs);
    currentResult.mergedText = mdText;
    document.getElementById('result-editor').value = mdText;
    const chars = mdText.length;
    const lines = mdText.split('\n').length;
    document.getElementById('result-count').textContent = `${chars} ${i18n.t('chars')} · ${lines} ${i18n.t('gran_line').toLowerCase()}`;
    localStorage.setItem('ddp_last_result', mdText);
    document.getElementById('md-preview').innerHTML = Markdown.render(mdText);

    // Set annotation session and refresh row badges
    Annotations.setSession('latest');

  } catch (e) {
    setOut('');
    showErr(i18n.t('err_generic') + ': ' + e.message);
    console.error(e);
  }
  btn.disabled = false;
}

/* ════════════════════════════════════════════════════════════════════
   UTILITIES
   ════════════════════════════════════════════════════════════════════ */
function setOut(html) { document.getElementById('out').innerHTML = html; }
function showErr(msg) { document.getElementById('err-box').innerHTML = `<div class="err">⚠️ ${DiffEngine.esc(msg)}</div>`; }
function tick()       { return new Promise(r => setTimeout(r, 20)); }

let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.style.display = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2500);
}