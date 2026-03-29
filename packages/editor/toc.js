export function generateTOCHtml(items) {
  if (!items.length) {
    return `<div class="sygil-toc"><h1>Table des matières</h1><p class="sygil-toc-empty">Table des matières vide</p></div>`;
  }
  let html = `<div class="sygil-toc"><h1>Table des matières</h1><ul>`;
  for (const item of items) {
    const indentClass = item.level === 1 ? 'toc-level-1' : item.level === 2 ? 'toc-level-2' : 'toc-level-3';
    html += `<li class="${indentClass}"><a href="#${item.id}">${item.title}</a></li>`;
  }
  html += `</ul></div>`;
  return html;
}
