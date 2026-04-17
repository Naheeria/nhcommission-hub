export function escapeHtml(s) {
  return (s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function inlineMd(t) {
  t = escapeHtml(t);
  t = t.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/\*(.+?)\*/g, '<em>$1</em>');
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  return t;
}

export function parseDirectives(src) {
  if (!src) return { body: '', indent: null };
  const lines = src.split('\n');
  let indent = null;
  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (trimmed === '') { i++; continue; }
    const m = trimmed.match(/^:indent(?:\s+(.+))?$/i);
    if (m) {
      indent = m[1] ? m[1].trim() : '1em';
      i++;
      continue;
    }
    break;
  }
  return { body: lines.slice(i).join('\n'), indent };
}

export function renderMarkdown(src) {
  if (!src) return '';
  const lines = src.split('\n');
  let html = '', inList = false, listTag = '', blankCount = 0;
  const closeList = () => { if (inList) { html += `</${listTag}>`; inList = false; } };
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed === '') { closeList(); html += '<p class="md-line">&nbsp;</p>'; continue; }
    blankCount = 0;
    if (trimmed === '---') { closeList(); html += '<hr>'; continue; }
    const dq = trimmed.match(/^>\s*>\s*(.*)$/);
    if (dq) { closeList(); html += `<blockquote><blockquote>${inlineMd(dq[1])}</blockquote></blockquote>`; continue; }
    const sq = trimmed.match(/^>\s*(.*)$/);
    if (sq) { closeList(); html += `<blockquote>${inlineMd(sq[1])}</blockquote>`; continue; }
    const ul = trimmed.match(/^-\s+(.*)$/);
    if (ul) { if (!inList || listTag !== 'ul') { closeList(); html += '<ul>'; inList = true; listTag = 'ul'; } html += `<li>${inlineMd(ul[1])}</li>`; continue; }
    const ol = trimmed.match(/^\d+\.\s+(.*)$/);
    if (ol) { if (!inList || listTag !== 'ol') { closeList(); html += '<ol>'; inList = true; listTag = 'ol'; } html += `<li>${inlineMd(ol[1])}</li>`; continue; }
    closeList();
    html += '<p class="md-line">' + inlineMd(trimmed) + '</p>';
  }
  closeList();
  return html;
}


export function renderBody(src) {
  const { body, indent } = parseDirectives(src);
  const html = renderMarkdown(body);
  if (indent) {
    return {
      html,
      className: 'prose prose-indent',
      style: `--indent-size: ${indent};`
    };
  }
  return { html, className: 'prose', style: '' };
}
