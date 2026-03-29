import { isSceneBreakText, isChapterBreakText } from '../core/styles.js';

export function ensureHeadingIdsInHtml(html) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;

  let headingIndex = 0;
  let sceneIndex = 0;
  let chapterBreakIndex = 0;

  for (const node of wrapper.children) {
    if (node.tagName === 'H1' || node.tagName === 'H2') {
      headingIndex += 1;

      if (!node.id) {
        node.id = `heading-${headingIndex}`;
      }
    }

    if (node.tagName === 'P' && isSceneBreakText(node.textContent)) {
      sceneIndex += 1;

      if (!node.id) {
        node.id = `scene-${sceneIndex}`;
      }
    }

    if (node.tagName === 'P' && isChapterBreakText(node.textContent)) {
      chapterBreakIndex += 1;

      if (!node.id) {
        node.id = `chapter-break-${chapterBreakIndex}`;
      }
    }
  }

  return wrapper.innerHTML;
}

export function extractStructureFromHtml(html) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;

  const items = [];
  let currentChapterId = null;

  for (const node of wrapper.children) {
    if (node.tagName === 'P' && isChapterBreakText(node.textContent)) {
      items.push({
        id: node.id || '',
        level: 0,
        title: '— Saut de chapitre —',
        kind: 'chapter-break'
      });
    }

    if (node.tagName === 'H1') {
      currentChapterId = node.id || '';

      items.push({
        id: node.id || '',
        level: 1,
        title: node.textContent?.trim() || '(Chapitre sans titre)',
        kind: 'chapter'
      });
    }

    if (node.tagName === 'H2') {
      items.push({
        id: node.id || '',
        level: 2,
        title: node.textContent?.trim() || '(Section sans titre)',
        kind: 'section',
        parentChapterId: currentChapterId
      });
    }

    if (node.tagName === 'P' && isSceneBreakText(node.textContent)) {
      items.push({
        id: node.id || '',
        level: 3,
        title: 'Scène',
        kind: 'scene',
        parentChapterId: currentChapterId
      });
    }
  }

  return items;
}

export function renderStructurePanel({ element, items, onItemClick }) {
  if (!items.length) {
    element.innerHTML = `<div class="structure-empty">Aucune structure détectée</div>`;
    return;
  }

  element.innerHTML = '';

  for (const item of items) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `structure-item level-${item.level} kind-${item.kind}`;
    button.textContent = item.title;

    button.addEventListener('click', () => {
      onItemClick(item);
    });

    element.appendChild(button);
  }
}

export function getCurrentChapterTitleFromCursor(editor) {
  const { from } = editor.state.selection;
  let currentChapter = 'Aucun chapitre';

  editor.state.doc.descendants((node, pos) => {
    if (pos > from) {
      return false;
    }

    if (node.type.name === 'heading' && node.attrs?.level === 1) {
      const text = node.textContent?.trim();
      currentChapter = text || 'Chapitre sans titre';
    }

    return true;
  });

  return currentChapter;
}

export function findHeadingPositionById(editor, targetId) {
  let foundPos = null;

  editor.state.doc.descendants((node, pos) => {
    const isHeading =
      node.type.name === 'heading' &&
      node.attrs?.id === targetId;

    const isSceneBreak =
      node.type.name === 'paragraph' &&
      node.attrs?.id === targetId &&
      isSceneBreakText(node.textContent);

    const isChapterBreak =
      node.type.name === 'paragraph' &&
      node.attrs?.id === targetId &&
      isChapterBreakText(node.textContent);

    if (isHeading || isSceneBreak || isChapterBreak) {
      foundPos = pos;
      return false;
    }

    return true;
  });

  return foundPos;
}
