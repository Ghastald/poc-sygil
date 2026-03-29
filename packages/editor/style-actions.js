import { getStyleByKey } from '../core/styles.js';

export function applyStyle(editor, styleKey) {
  const style = getStyleByKey(styleKey);
  if (!style) return;

  if (styleKey === 'sceneBreak') {
    editor
      .chain()
      .focus()
      .setParagraph()
      .insertContent('***')
      .run();
    return;
  }

  if (styleKey === 'chapterBreak') {
    editor
      .chain()
      .focus()
      .setParagraph()
      .insertContent('[[CHAPTER_BREAK]]')
      .run();
    return;
  }

  switch (style.node) {
    case 'paragraph':
      editor.chain().focus().setParagraph().run();
      break;

    case 'heading':
      editor.chain().focus().toggleHeading({ level: style.level }).run();
      break;

    case 'blockquote':
      editor.chain().focus().toggleBlockquote().run();
      break;
  }
}
