// Remark plugins: theorem-style blocks and math clean-up.

const walk = (node, fn) => {
  fn(node);
  if (node.children) for (const c of node.children) walk(c, fn);
};

const KINDS = {
  theorem: 'Theorem', lemma: 'Lemma', corollary: 'Corollary', proposition: 'Proposition',
  definition: 'Definition', example: 'Example', remark: 'Remark', proof: 'Proof', note: 'Note',
};
const NUMBERED = new Set(['theorem', 'lemma', 'corollary', 'proposition', 'definition', 'example']);

/**
 * Turns
 *   :::theorem[Pythagoras]
 *   body
 *   :::
 * into a styled, auto-numbered block.
 */
export function remarkTheorems() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type !== 'containerDirective' || !KINDS[node.name]) return;
      const kind = node.name;
      let title = [];
      if (node.children[0]?.data?.directiveLabel) title = node.children.shift().children;

      const head = {
        type: 'paragraph',
        data: { hName: 'p', hProperties: { className: ['thm-head'] } },
        children: [
          { type: 'strong', data: { hProperties: { className: ['thm-kind'] } }, children: [{ type: 'text', value: KINDS[kind] }] },
          ...(title.length
            ? [{ type: 'emphasis', data: { hProperties: { className: ['thm-name'] } }, children: title }]
            : []),
        ],
      };
      node.children.unshift(head);
      node.data = {
        hName: kind === 'proof' ? 'div' : 'aside',
        hProperties: { className: ['thm', `thm-${kind}`, NUMBERED.has(kind) ? 'thm-numbered' : ''].filter(Boolean) },
      };
    });
  };
}

/** The CMS rich-text editor escapes _ and * — undo that inside $...$ math. */
export function remarkMathUnescape() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type === 'inlineMath' || node.type === 'math') {
        node.value = node.value.replace(/\\([_*])/g, '$1');
        if (node.data?.hChildren?.[0]) node.data.hChildren[0].value = node.value;
      }
    });
  };
}
