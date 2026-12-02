// Converts Markdown footnotes ([^1]) into Tufte-style margin sidenotes.
// Desktop: sit in the right margin. Mobile: tap the number to expand inline.

const walk = (node, fn, parent) => {
  fn(node, parent);
  if (node.children) for (const c of [...node.children]) walk(c, fn, node);
};

export function rehypeSidenotes() {
  return (tree) => {
    // 1. Collect footnote definitions.
    const notes = new Map();
    let section, sectionParent;
    walk(tree, (node, parent) => {
      if (node.type === 'element' && node.tagName === 'section' && node.properties?.dataFootnotes) {
        section = node; sectionParent = parent;
      }
    });
    if (!section) return;
    walk(section, (node) => {
      if (node.type === 'element' && node.tagName === 'li' && node.properties?.id) {
        const inline = [];
        for (const child of node.children) {
          if (child.type === 'element' && child.tagName === 'p') {
            if (inline.length) inline.push({ type: 'element', tagName: 'br', properties: {}, children: [] });
            inline.push(...child.children);
          }
        }
        const clean = inline.filter(
          (c) => !(c.type === 'element' && c.tagName === 'a' && c.properties?.dataFootnoteBackref !== undefined)
        );
        notes.set(String(node.properties.id), clean);
      }
    });

    // 2. Replace each reference with label + toggle + sidenote.
    let n = 0;
    walk(tree, (node, parent) => {
      if (!(node.type === 'element' && node.tagName === 'sup' && parent)) return;
      const a = node.children?.[0];
      if (!(a?.type === 'element' && a.properties?.dataFootnoteRef !== undefined)) return;
      const target = String(a.properties.href || '').replace(/^#/, '');
      const content = notes.get(target);
      if (!content) return;
      n++;
      const id = `sn-${n}`;
      const replacement = [
        { type: 'element', tagName: 'label', properties: { htmlFor: id, className: ['sn-ref'] }, children: [{ type: 'text', value: String(n) }] },
        { type: 'element', tagName: 'input', properties: { type: 'checkbox', id, className: ['sn-toggle'] }, children: [] },
        { type: 'element', tagName: 'span', properties: { className: ['sidenote'], dataN: String(n) }, children: content },
      ];
      const i = parent.children.indexOf(node);
      parent.children.splice(i, 1, ...replacement);
    });

    // 3. Remove the footnotes section.
    if (sectionParent) sectionParent.children = sectionParent.children.filter((c) => c !== section);
  };
}
