/* global CMS, createClass, h, MathLive */
// Custom admin widgets:
//   • "mathlive" — a visual equation editor (like Word's equation tool) that stores LaTeX
//   • "∑ Equation" — rich-text button that inserts a display equation ($$ … $$)
//   • "Theorem / proof" — rich-text button that inserts a numbered theorem-style block

(function () {
  const style = document.createElement('style');
  style.textContent = `
    .ml-wrap { display: flex; flex-direction: column; gap: 8px; }
    .ml-wrap math-field {
      font-size: 1.5em; padding: 14px 12px; min-height: 64px; width: 100%;
      border: 2px solid #dfdfe3; border-radius: 6px; background: #fff; box-sizing: border-box;
      --caret-color: #c2412b; --selection-background-color: #c2412b22; --contains-highlight-background-color: #c2412b0f;
    }
    .ml-wrap math-field:focus-within { border-color: #3a69c7; outline: none; }
    .ml-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .ml-row button {
      font: 15px/1 "Times New Roman", serif; padding: 7px 10px; min-width: 38px; border: 1px solid #dfdfe3;
      border-radius: 5px; background: #fafafa; cursor: pointer; color: #333;
    }
    .ml-row button:hover { background: #fff; border-color: #c2412b; color: #c2412b; }
    .ml-hint { font: 12px/1.4 system-ui, sans-serif; color: #798291; }
    .ml-src { font: 12px/1.5 ui-monospace, Menlo, monospace; width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #dfdfe3; border-radius: 5px; color: #444; background: #f7f7f9; resize: vertical; }
    .ml-preview { padding: 8px 0; text-align: center; font-size: 1.2em; }
  `;
  document.head.appendChild(style);

  // Quick-insert buttons (# placeholders get focused automatically by MathLive)
  const QUICK = [
    ['a⁄b', '\\frac{#@}{#?}'], ['x²', '#@^{#?}'], ['xₙ', '#@_{#?}'], ['√', '\\sqrt{#0}'],
    ['∑', '\\sum_{#?}^{#?}'], ['∫', '\\int_{#?}^{#?}'], ['∏', '\\prod_{#?}^{#?}'], ['lim', '\\lim_{#?\\to#?}'],
    ['( )', '\\left(#0\\right)'], ['[M]', '\\begin{pmatrix}#0 & #? \\\\ #? & #?\\end{pmatrix}'],
    ['α', '\\alpha'], ['π', '\\pi'], ['θ', '\\theta'], ['∞', '\\infty'], ['≤', '\\le'], ['≠', '\\ne'], ['→', '\\to'], ['ℝ', '\\mathbb{R}'],
  ];

  const MathControl = createClass({
    componentDidMount() {
      const mf = this.mf;
      // Keep keystrokes inside the equation box: the surrounding rich-text editor
      // otherwise intercepts them (it listens for key/input events higher up the page).
      ['keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'compositionstart', 'compositionend', 'paste', 'copy', 'cut', 'mousedown', 'focusin']
        .forEach((t) => this.wrap.addEventListener(t, (e) => e.stopPropagation()));
      mf.mathVirtualKeyboardPolicy = 'manual';
      mf.smartFence = true;
      mf.value = this.props.value || '';
      this.src.value = mf.value;
      mf.addEventListener('input', () => {
        this.src.value = mf.value;
        this.props.onChange(mf.value);
      });
      setTimeout(() => mf.focus(), 50);
    },
    insert(latex) {
      this.mf.executeCommand(['insert', latex, { focus: true, selectionMode: 'placeholder' }]);
      this.mf.focus();
      this.mf.dispatchEvent(new Event('input'));
    },
    onSource(e) {
      this.mf.value = e.target.value;
      this.props.onChange(e.target.value);
    },
    render() {
      return h('div', { className: 'ml-wrap', id: this.props.forID, ref: (el) => (this.wrap = el), contentEditable: false, suppressContentEditableWarning: true },
        h('div', { className: 'ml-row' },
          QUICK.map(([label, latex]) =>
            h('button', { key: label, type: 'button', title: latex, onMouseDown: (e) => { e.preventDefault(); this.insert(latex); } }, label)),
          h('button', { type: 'button', title: 'Show the full symbol keyboard', onMouseDown: (e) => { e.preventDefault(); this.mf.focus(); window.mathVirtualKeyboard.show(); } }, '⌨ More symbols')
        ),
        h('math-field', { ref: (el) => (this.mf = el) }),
        h('div', { className: 'ml-hint' }, 'Type naturally: “x^2” → x², “/” makes a fraction, “sqrt”, “sum”, “alpha”, “pi”, “int” … Tab moves between boxes.'),
        h('details', null,
          h('summary', { className: 'ml-hint', style: { cursor: 'pointer' } }, 'Edit as LaTeX'),
          h('textarea', { className: 'ml-src', rows: 3, ref: (el) => (this.src = el), onChange: (e) => this.onSource(e) })
        )
      );
    },
  });

  const toMarkup = (latex, display = true) => {
    try { return MathLive.convertLatexToMarkup(latex || '', { defaultMode: display ? 'math' : 'inline-math' }); }
    catch { return latex; }
  };

  const MathPreview = createClass({
    render() {
      return h('div', { className: 'ml-preview', dangerouslySetInnerHTML: { __html: toMarkup(this.props.value) } });
    },
  });

  CMS.registerWidget('mathlive', MathControl, MathPreview);

  // ∑ Equation — display maths block
  CMS.registerEditorComponent({
    id: 'equation',
    label: '∑ Equation',
    fields: [{ name: 'latex', label: 'Equation', widget: 'mathlive' }],
    pattern: /^\$\$[ \t]*\n([\s\S]*?)\n[ \t]*\$\$(?=\n|$)/,
    fromBlock: (m) => ({ latex: m[1].trim() }),
    toBlock: (d) => `$$\n${(d.latex || '').trim()}\n$$`,
    toPreview: (d) => `<div style="text-align:center;margin:1em 0">${toMarkup(d.latex)}</div>`,
  });

  // Theorem / Definition / Proof … blocks
  const KINDS = ['theorem', 'lemma', 'corollary', 'proposition', 'definition', 'example', 'remark', 'proof', 'note'];
  CMS.registerEditorComponent({
    id: 'theorem',
    label: 'Theorem / proof',
    fields: [
      { name: 'kind', label: 'Type', widget: 'select', options: KINDS, default: 'theorem' },
      { name: 'title', label: 'Name', widget: 'string', required: false, hint: 'e.g. “Pythagoras”' },
      { name: 'body', label: 'Statement', widget: 'text', hint: 'Write $x^2$ for inline maths and $$ … $$ on their own lines for display maths.' },
    ],
    pattern: new RegExp(`^:::(${KINDS.join('|')})(?:\\[([^\\]]*)\\])?[ \\t]*\\n([\\s\\S]*?)\\n:::(?=\\n|$)`),
    fromBlock: (m) => ({ kind: m[1], title: m[2] || '', body: m[3] }),
    toBlock: (d) => `:::${d.kind || 'theorem'}${d.title ? `[${d.title}]` : ''}\n${(d.body || '').trim()}\n:::`,
    toPreview: (d) =>
      `<div style="border-left:3px solid #c2412b;padding:.6em 1em;background:#f6f3ec;margin:1em 0">
        <strong style="text-transform:uppercase;font-size:.8em;letter-spacing:.06em">${d.kind || 'theorem'}</strong>
        ${d.title ? `<em> (${d.title})</em>` : ''}<div>${(d.body || '').replace(/</g, '&lt;')}</div></div>`,
  });
})();
