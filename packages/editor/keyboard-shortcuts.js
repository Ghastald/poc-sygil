import { applyStyle } from './style-actions.js';

export function bindKeyboardShortcuts(editor) {
  return function handleKeyboardShortcuts(event) {
    const isCtrl = event.ctrlKey || event.metaKey;
    if (!isCtrl) return false;

    if (event.key === 'b' || event.key === 'B') {
      event.preventDefault();
      editor.chain().focus().toggleBold().run();
      return true;
    }

    if (event.key === 'i' || event.key === 'I') {
      event.preventDefault();
      editor.chain().focus().toggleItalic().run();
      return true;
    }

    if (event.key === '0') {
      event.preventDefault();
      applyStyle(editor, 'body');
      return true;
    }

    if (event.key === '1') {
      event.preventDefault();
      applyStyle(editor, 'chapterTitle');
      return true;
    }

    if (event.key === '2') {
      event.preventDefault();
      applyStyle(editor, 'sectionTitle');
      return true;
    }

    if (event.key === '3') {
      event.preventDefault();
      applyStyle(editor, 'sceneBreak');
      return true;
    }

    if (event.key === '4') {
      event.preventDefault();
      applyStyle(editor, 'chapterBreak');
      return true;
    }

    return false;
  };
}
