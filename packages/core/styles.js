export const STYLES = {
  body: {
    label: 'Corps de texte',
    node: 'paragraph',
    cssClass: 'sygil-body',
    nextStyle: 'body'
  },
  chapterTitle: {
    label: 'Titre de chapitre',
    node: 'heading',
    level: 1,
    cssClass: 'sygil-chapter-title',
    nextStyle: 'body'
  },
  sectionTitle: {
    label: 'Titre de section',
    node: 'heading',
    level: 2,
    cssClass: 'sygil-section-title',
    nextStyle: 'body'
  },
  quote: {
    label: 'Citation',
    node: 'blockquote',
    cssClass: 'sygil-quote',
    nextStyle: 'body'
  },
  sceneBreak: {
    label: 'Séparateur de scène',
    node: 'paragraph',
    cssClass: 'sygil-scene-break',
    nextStyle: 'body'
  },
  chapterBreak: {
    label: 'Saut de chapitre',
    node: 'paragraph',
    cssClass: 'sygil-chapter-break',
    nextStyle: 'chapterTitle'
  }
};

export function isSceneBreakText(text) {
  return text?.trim() === '***';
}

export function isChapterBreakText(text) {
  return text?.trim() === '[[CHAPTER_BREAK]]';
}

export function getStyleByNode(node) {
  if (!node) return STYLES.body;

  if (node.type?.name === 'paragraph') {
    const text = node.textContent?.trim();

    if (isChapterBreakText(text)) {
      return STYLES.chapterBreak;
    }

    if (isSceneBreakText(text)) {
      return STYLES.sceneBreak;
    }

    return STYLES.body;
  }

  if (node.type?.name === 'heading' && node.attrs?.level === 1) {
    return STYLES.chapterTitle;
  }

  if (node.type?.name === 'heading' && node.attrs?.level === 2) {
    return STYLES.sectionTitle;
  }

  if (node.type?.name === 'blockquote') {
    return STYLES.quote;
  }

  return STYLES.body;
}

export function getStyleByKey(styleKey) {
  return STYLES[styleKey] ?? STYLES.body;
}
