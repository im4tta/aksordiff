/* ════════════════════════════════════════════════════════════════════
   annotations.js — Inline notes & comments system
   Notes can be attached to specific diff rows (by index) or be general.
   Stored in localStorage, keyed by session.
   ════════════════════════════════════════════════════════════════════ */

const Annotations = {
  notes: [],
  currentSessionId: null,

  init() {
    document.getElementById('note-add').onclick = () => this.addGeneralNote();
    document.getElementById('note-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); this.addGeneralNote(); }
    });
    this.load();
    this.render();
  },

  setSession(id) {
    this.currentSessionId = id;
    this.load();
    this.render();
    this.refreshRowBadges();
  },

  load() {
    const key = 'ddp_notes_' + (this.currentSessionId || 'default');
    try {
      this.notes = JSON.parse(localStorage.getItem(key) || '[]');
    } catch {
      this.notes = [];
    }
  },

  save() {
    const key = 'ddp_notes_' + (this.currentSessionId || 'default');
    localStorage.setItem(key, JSON.stringify(this.notes));
  },

  /* ── Add a general note (from the Notes tab) ── */
  addGeneralNote() {
    const input = document.getElementById('note-input');
    const text = input.value.trim();
    if (!text) return;
    this.notes.unshift({
      id: Date.now().toString(),
      text,
      date: new Date().toISOString(),
      rowIndex: null,
      rowSnippet: null,
    });
    this.save();
    this.render();
    input.value = '';
    toast(i18n.t('toast_note_added'));
  },

  /* ── Add a note attached to a specific diff row ── */
  addRowNote(rowIndex, snippet) {
    const text = prompt(i18n.t('note_prompt') + ' (Row ' + (rowIndex + 1) + '):');
    if (!text || !text.trim()) return;
    this.notes.unshift({
      id: Date.now().toString(),
      text: text.trim(),
      date: new Date().toISOString(),
      rowIndex,
      rowSnippet: snippet,
    });
    this.save();
    this.render();
    this.refreshRowBadges();
    toast(i18n.t('toast_note_added'));
  },

  deleteNote(id) {
    this.notes = this.notes.filter(n => n.id !== id);
    this.save();
    this.render();
    this.refreshRowBadges();
    toast(i18n.t('toast_note_deleted'));
  },

  /* ── Get notes for a specific row ── */
  getRowNotes(rowIndex) {
    return this.notes.filter(n => n.rowIndex === rowIndex);
  },

  /* ── Refresh the note badges on diff rows ── */
  refreshRowBadges() {
    document.querySelectorAll('.diff-row').forEach(row => {
      const idx = parseInt(row.dataset.rowIndex);
      if (isNaN(idx)) return;
      const rowNotes = this.getRowNotes(idx);
      let badge = row.querySelector('.row-note-badge');
      if (rowNotes.length > 0) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'row-note-badge';
          badge.title = rowNotes.length + ' note(s)';
          badge.onclick = (e) => {
            e.stopPropagation();
            this.showRowNotes(idx);
          };
          row.querySelector('.dc:last-child .v')?.appendChild(badge);
        }
        badge.textContent = '📝 ' + rowNotes.length;
      } else if (badge) {
        badge.remove();
      }
    });
  },

  /* ── Show notes for a specific row ── */
  showRowNotes(rowIndex) {
    const rowNotes = this.getRowNotes(rowIndex);
    const overlay = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');

    let html = `<h2>📝 ${i18n.t('notes_for_row')} ${rowIndex + 1}</h2>`;
    if (rowNotes.length === 0) {
      html += `<div class="empty-state">${i18n.t('no_notes_row')}</div>`;
    } else {
      html += '<div class="session-list">';
      rowNotes.forEach(n => {
        html += `
          <div class="note-card">
            <div class="note-text">
              ${DiffEngine.esc(n.text)}
              <div class="note-meta">${new Date(n.date).toLocaleString()}</div>
            </div>
            <button class="note-del" onclick="Annotations.deleteNote('${n.id}')" title="Delete">✕</button>
          </div>`;
      });
      html += '</div>';
    }
    html += `
      <div class="modal-actions">
        <button class="btn-small" onclick="Annotations.addRowNote(${rowIndex}, '')">${i18n.t('add_note_here')}</button>
        <button class="hdr-btn" onclick="closeModal()">${i18n.t('close')}</button>
      </div>`;
    content.innerHTML = html;
    overlay.style.display = '';
  },

  /* ── Render the notes list in the Notes tab ── */
  render() {
    const list = document.getElementById('notes-list');
    if (!list) return;

    if (this.notes.length === 0) {
      list.innerHTML = `<div class="note-empty">${i18n.t('no_notes_yet')}</div>`;
      return;
    }

    list.innerHTML = this.notes.map(n => {
      const rowTag = n.rowIndex !== null
        ? `<span class="note-row-tag">📍 ${i18n.t('row')} ${n.rowIndex + 1}</span>`
        : `<span class="note-row-tag general">💬 ${i18n.t('general')}</span>`;
      return `
        <div class="note-card">
          <div class="note-text">
            ${rowTag}
            <div class="note-content">${DiffEngine.esc(n.text)}</div>
            ${n.rowSnippet ? `<div class="note-snippet">"${DiffEngine.esc(n.rowSnippet.substring(0, 80))}${n.rowSnippet.length > 80 ? '…' : ''}"</div>` : ''}
            <div class="note-meta">${new Date(n.date).toLocaleString()}</div>
          </div>
          <button class="note-del" onclick="Annotations.deleteNote('${n.id}')" title="Delete">✕</button>
        </div>`;
    }).join('');
  },
};