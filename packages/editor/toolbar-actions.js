import { applyStyle } from './style-actions.js';

export function bindToolbarActions(editor, elements) {
  const {
    boldBtn,
    italicBtn,
    paragraphBtn,
    h1Btn,
    h2Btn,
    sceneBtn,
    chapterBreakBtn,
    quoteBtn
  } = elements;

  boldBtn.addEventListener('click', () => {
    editor.chain().focus().toggleBold().run();
  });

  italicBtn.addEventListener('click', () => {
    editor.chain().focus().toggleItalic().run();
  });

  paragraphBtn.addEventListener('click', () => {
    applyStyle(editor, 'body');
  });

  h1Btn.addEventListener('click', () => {
    applyStyle(editor, 'chapterTitle');
  });

  h2Btn.addEventListener('click', () => {
    applyStyle(editor, 'sectionTitle');
  });

  sceneBtn.addEventListener('click', () => {
    applyStyle(editor, 'sceneBreak');
  });

  chapterBreakBtn.addEventListener('click', () => {
    applyStyle(editor, 'chapterBreak');
  });

  quoteBtn.addEventListener('click', () => {
    applyStyle(editor, 'quote');
  });
}
