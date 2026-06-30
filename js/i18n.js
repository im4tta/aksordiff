/* ════════════════════════════════════════════════════════════════════
   i18n.js — Internationalization (English + Khmer)
   ════════════════════════════════════════════════════════════════════ */
const I18N = {
  en: {
    tagline:        'Compare · Edit · Annotate · Export',
    export:         'Export',
    exp_html:       'HTML Report',
    exp_json:       'JSON Data',
    exp_txt:        'Plain Text',
    exp_csv:        'CSV Summary',
    exp_md:         'Markdown',
    exp_copy:       'Copy to Clipboard',
    tab_editor:     '✏️ Live Editor',
    tab_upload:     '📁 File Upload',
    version1:       'Version 1',
    version2:       'Version 2',
    drop_click:     'Drop or click to upload',
    editor_ph1:     'Paste or type original text…\n\nTip: Drag a .txt file onto this box.',
    editor_ph2:     'Paste or type modified text…\n\nTip: Drag a .txt file onto this box.',
    clear:          'Clear',
    paste:          'Paste',
    opt_ws:         'Ignore whitespace',
    opt_case:       'Ignore case',
    opt_trim:       'Trim lines',
    granularity:    'Granularity:',
    gran_auto:      'Auto',
    gran_line:      'Line',
    gran_word:      'Word',
    gran_char:      'Character',
    gran_sentence:  'Sentence',
    view_mode:      'View:',
    view_split:     'Split',
    view_inline:    'Inline',
    compare:        'Compare Documents',
    swap:           'Swap',
    clear_all:      'Clear All',
    save:           'Save',
    search_ph:      'Search within diff…',
    rtab_diff:      '📊 Diff View',
    rtab_edit:      '✏️ Editable Result',
    rtab_notes:     '📝 Notes & Comments',
    edit_info:      'Edit the merged result below (Markdown supported). Changes are saved automatically.',
    copy_result:    'Copy Result',
    download_result:'Download .md',
    edit_ph:        'Merged editable result will appear here after comparison…',
    note_ph:        'Add a comment or note about this comparison…',
    add_note:       'Add Note',
    // Mode toggle in edit pane
    mode_split:     'Split',
    mode_edit:      'Edit',
    mode_preview:   'Preview',
    // Messages
    toast_pasted:       'Pasted from clipboard',
    toast_clipboard_err:'Clipboard access denied — paste manually with Ctrl+V',
    toast_swapped:      'Swapped left ↔ right',
    toast_cleared:      'Cleared all',
    toast_saved:        'Saved',
    toast_loaded:       'Loaded',
    toast_deleted:      'Session deleted',
    toast_downloaded:   'Downloaded',
    toast_copied:       'Diff copied to clipboard',
    toast_copied_result:'Result copied to clipboard',
    toast_note_added:   'Note added',
    toast_note_deleted: 'Note deleted',
    toast_run_first:    'Run a comparison first',
    // Errors
    err_files:          'Please load both files first.',
    err_empty:          'Both editors are empty. Paste or type some text to compare.',
    err_unsupported:    'Only .docx, .pdf, .txt, .html, and .md files are supported.',
    err_generic:        'Error',
    // Processing
    proc_extracting:    'Extracting text from documents…',
    proc_computing:     'Computing differences…',
    proc_processing:    'Processing…',
    // Diff Output
    identical:          'Documents are identical',
    identical_sub:      'No differences found between the two versions.',
    khmer_mode:         '⚡ Khmer mode — comparing sentence by sentence (splits on ។)',
    para_mode:          '⚡ Comparing paragraph by paragraph',
    sentence_mode:      '⚡ Comparing sentence by sentence',
    additions:          'additions',
    removals:           'removals',
    changed:            'changed',
    similarity:         'similarity',
    // Modal
    load_title:         '📂 Load Session',
    no_sessions:        'No saved sessions yet. Use Save to store your work.',
    close:              'Close',
    chars:              'chars',
    // Notes system
    no_notes_yet:       'No notes yet. Click any diff row to add an inline note, or use the box above for a general comment.',
    no_notes_row:       'No notes attached to this row yet.',
    notes_for_row:      'Notes for Row',
    add_note_here:      'Add Note Here',
    note_prompt:        'Enter your note',
    row:                'Row',
    general:            'General',
  },

  km: {
    tagline:        'ប្រៀបធៀប · កែសម្រួល · ចំណាំ · នាំចេញ',
    export:         'នាំចេញ',
    exp_html:       'របាយការណ៍ HTML',
    exp_json:       'ទិន្នន័យ JSON',
    exp_txt:        'អត្ថបទធម្មតា',
    exp_csv:        'សេចក្តីសង្ខេប CSV',
    exp_md:         'Markdown',
    exp_copy:       'ចម្លងទៅ Clipboard',
    tab_editor:     '✏️ កែសម្រួលផ្ទាល់',
    tab_upload:     '📁 បង្ហោះឯកសារ',
    version1:       'កំណែ ១',
    version2:       'កំណែ ២',
    drop_click:     'ទម្លាក់ ឬចុចដើម្បីបង្ហោះ',
    editor_ph1:     'បិទភ្ជាប់ ឬវាយអត្ថបទដើម…\n\n\u200bគន្លឹះ: អូសឯកសារ .txt មកលើប្រអប់នេះ។',
    editor_ph2:     'បិទភ្ជាប់ ឬវាយអត្ថបទកែតម្រង…\n\n\u200bគន្លឹះ: អូសឯកសារ .txt មកលើប្រអប់នេះ។',
    clear:          'សម្អាត',
    paste:          'បិទភ្ជាប់',
    opt_ws:         'មិនអើពើនឹងដកឃ្លា',
    opt_case:       'មិនអើពើនឹងអក្សរធំតូច',
    opt_trim:       'កាត់បន្ថយចន្លោះ',
    granularity:    'កម្រិតប្រៀបធៀប:',
    gran_auto:      'ស្វ័យប្រវត្តិ',
    gran_line:      'តាមបន្ទាត់',
    gran_word:      'តាមពាក្យ',
    gran_char:      'តាមតួអក្សរ',
    gran_sentence:  'តាមប្រយោគ',
    view_mode:      'ទិដ្ឋភាព:',
    view_split:     'ផ្នែកផ្សេង',
    view_inline:    'តាមបណ្តោយ',
    compare:        'ប្រៀបធៀបឯកសារ',
    swap:           'ប្តូរ',
    clear_all:      'សម្អាតទាំងអស់',
    save:           'រក្សាទុក',
    search_ph:      'ស្វែងរកក្នុងលទ្ធផល…',
    rtab_diff:      '📊 ទិដ្ឋភាពប្រៀបធៀប',
    rtab_edit:      '✏️ កែសម្រួលលទ្ធផល',
    rtab_notes:     '📝 ចំណាំ & មតិ',
    edit_info:      'កែសម្រួលលទ្ធផលខាងក្រោម (គាំទ្រ Markdown)។ ការផ្លាស់ប្តូរត្រូវរក្សាទុកដោយស្វ័យប្រវត្តិ។',
    copy_result:    'ចម្លងលទ្ធផល',
    download_result:'ទាញយក .md',
    edit_ph:        'លទ្ធផលដែលអាចកែសម្រួលបាននឹងបង្ហាញនៅទីនេះ…',
    note_ph:        'បន្ថែមមតិ ឬចំណាំអំពីការប្រៀបធៀបនេះ…',
    add_note:       'បន្ថែមចំណាំ',
    // Mode toggle in edit pane
    mode_split:     'ចែក',
    mode_edit:      'កែ',
    mode_preview:   'មើល',
    // Messages
    toast_pasted:       'បានបិទភ្ជាប់ពី Clipboard',
    toast_clipboard_err:'មិនអាចចូលប្រើ Clipboard បាន — បិទភ្ជាប់ដោយដៃដោយ Ctrl+V',
    toast_swapped:      'បានប្តូរឆ្វេង ↔ ស្តាំ',
    toast_cleared:      'បានសម្អាតទាំងអស់',
    toast_saved:        'បានរក្សាទុក',
    toast_loaded:       'បានផ្ទុក',
    toast_deleted:      'បានលុបសម័យកាលណ៍',
    toast_downloaded:   'បានទាញយក',
    toast_copied:       'បានចម្លងលទ្ធផលប្រៀបធៀប',
    toast_copied_result:'បានចម្លងលទ្ធផល',
    toast_note_added:   'បានបន្ថែមចំណាំ',
    toast_note_deleted: 'បានលុបចំណាំ',
    toast_run_first:    'សូមប្រៀបធៀបជាមុនសិន',
    // Errors
    err_files:          'សូមផ្ទុកឯកសារទាំងពីរជាមុន។',
    err_empty:          'កែសម្រួលទាំងពីរទទេ។ សូមវាយ ឬបិទភ្ជាប់អត្ថបទ។',
    err_unsupported:    'គាំទ្រតែ .docx, .pdf, .txt, .html និង .md ។',
    err_generic:        'កំហុស',
    // Processing
    proc_extracting:    'កំពុងស្រង់អត្ថបទពីឯកសារ…',
    proc_computing:     'កំពុងគណនាភាពខុសគ្នា…',
    proc_processing:    'កំពុងដំណើរការ…',
    // Diff Output
    identical:          'ឯកសារដូចគ្នាទាំងស្រុង',
    identical_sub:      'មិនមានភាពខុសគ្នារវាងកំណែទាំងពីរ។',
    khmer_mode:         '⚡ របៀបខ្មែរ — ប្រៀបធៀបតាមប្រយោគ (បំបែកលើ ។)',
    para_mode:          '⚡ ប្រៀបធៀបតាមកថាខណ្ឌ',
    sentence_mode:      '⚡ ប្រៀបធៀបតាមប្រយោគ',
    additions:          'ការបន្ថែម',
    removals:           'ការយកចេញ',
    changed:            'បានផ្លាស់ប្តូរ',
    similarity:         'ភាពស្រដៀងគ្នា',
    // Modal
    load_title:         '📂 ផ្ទុកសម័យកាលណ៍',
    no_sessions:        'មិនទាន់មានសម័យកាលណ៍ទេ។ ប្រើរក្សាទុកដើម្បីអាប់រក្សាទុក។',
    close:              'បិទ',
    chars:              'តួអក្សរ',
    // Notes system
    no_notes_yet:       'មិនទាន់មានចំណាំទេ។ ចុចលើបន្ទាត់ប្រៀបធៀបណាមួយដើម្បីបន្ថែមចំណាំ ឬប្រើប្រអប់ខាងលើសម្រាប់មតិទូទៅ។',
    no_notes_row:       'មិនទាន់មានចំណាំនៅបន្ទាត់នេះទេ។',
    notes_for_row:      'ចំណាំសម្រាប់បន្ទាត់',
    add_note_here:      'បន្ថែមចំណាំនៅទីនេះ',
    note_prompt:        'បញ្ចូលចំណាំរបស់អ្នក',
    row:                'បន្ទាត់',
    general:            'ទូទៅ',
  },
};

/* ── i18n controller ── */
const i18n = {
  current: 'en',

  init() {
    const saved = localStorage.getItem('ddp_lang') || 'en';
    this.setLang(saved);
    document.getElementById('lang-btn').onclick = () => {
      this.setLang(this.current === 'en' ? 'km' : 'en');
    };
  },

  setLang(lang) {
    this.current = lang;
    localStorage.setItem('ddp_lang', lang);
    document.documentElement.lang = lang;
    document.getElementById('lang-label').textContent = lang === 'en' ? '🇬🇧 EN' : '🇰🇭 ខ្មែរ';
    this.apply();
  },

  t(key) {
    return (I18N[this.current] && I18N[this.current][key]) || I18N.en[key] || key;
  },

  apply() {
    // Update all data-i18n elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      el.textContent = this.t(key);
    });
    // Update all placeholders
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const key = el.dataset.i18nPh;
      el.placeholder = this.t(key);
    });
  },
};