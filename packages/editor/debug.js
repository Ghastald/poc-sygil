export function renderDebugInfo({ element, doc, editor, root, blocks }) {
  const pageCount = root.querySelectorAll('.page').length;
  const htmlSize = doc.content.length;
  const words = countWords(editor.getText());
  element.innerHTML = `<strong>Debug</strong><br>
    Format : ${doc.page.widthMm} × ${doc.page.heightMm} mm<br>
    Marges : ${doc.page.marginTopMm}/${doc.page.marginRightMm}/${doc.page.marginBottomMm}/${doc.page.marginLeftMm} mm<br>
    Blocs : ${blocks.length}<br>
    Pages : ${pageCount}<br>
    Mots : ${words}<br>
    Taille HTML : ${htmlSize} caractères<br>
    Sauvegarde locale : active`;
}
function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
