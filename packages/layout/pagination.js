import { STYLES, isSceneBreakText, isChapterBreakText } from '../core/styles.js';

export function createPage() {
  const page = document.createElement('div');
  page.className = 'page';

  const inner = document.createElement('div');
  inner.className = 'page-inner';

  page.appendChild(inner);

  return { page, inner };
}

function applySygilClasses(node) {
  node.classList.remove(
    'sygil-body',
    'sygil-chapter-title',
    'sygil-section-title',
    'sygil-quote',
    'sygil-scene-break',
    'sygil-chapter-break'
  );

  if (node.tagName === 'P') {
    const text = node.textContent?.trim();

    if (isChapterBreakText(text)) {
      node.classList.add(STYLES.chapterBreak.cssClass);
    } else if (isSceneBreakText(text)) {
      node.classList.add(STYLES.sceneBreak.cssClass);
    } else {
      node.classList.add(STYLES.body.cssClass);
    }
  }

  if (node.tagName === 'H1') {
    node.classList.add(STYLES.chapterTitle.cssClass);
  }

  if (node.tagName === 'H2') {
    node.classList.add(STYLES.sectionTitle.cssClass);
  }

  if (node.tagName === 'BLOCKQUOTE') {
    node.classList.add(STYLES.quote.cssClass);
  }

  if (node.classList.contains('sygil-toc')) {
    node.classList.add('sygil-toc-render');
  }

  return node;
}

export function splitHtmlIntoBlocks(html) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;

  return [...wrapper.children].map((node) => {
    const cloned = node.cloneNode(true);
    applySygilClasses(cloned);
    return cloned.outerHTML;
  });
}

export function paginateBlocks(blocks, root) {
  root.innerHTML = '';

  let currentPage = createPage();
  root.appendChild(currentPage.page);

  for (const blockHtml of blocks) {
    const temp = document.createElement('div');
    temp.innerHTML = blockHtml;
    const node = temp.firstElementChild;

    const isChapterBreak = node?.classList?.contains('sygil-chapter-break');

    if (isChapterBreak) {
      currentPage = createPage();
      root.appendChild(currentPage.page);
      currentPage.inner.appendChild(node);
      continue;
    }

    currentPage.inner.appendChild(node);

    if (currentPage.inner.scrollHeight > currentPage.inner.clientHeight) {
      currentPage.inner.removeChild(node);

      currentPage = createPage();
      root.appendChild(currentPage.page);
      currentPage.inner.appendChild(node);
    }
  }
}
