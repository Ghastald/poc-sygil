import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Heading from '@tiptap/extension-heading';
import Paragraph from '@tiptap/extension-paragraph';

import { createDocument } from '../../packages/core/document.js';
import {
  loadFromLocalStorage,
  saveToLocalStorage,
  exportDocument,
  importDocumentFile
} from '../../packages/core/document-storage.js';
import {
  PAGE_PRESETS,
  clonePagePreset,
  applyPageSettings
} from '../../packages/core/page-presets.js';
import {
  splitHtmlIntoBlocks,
  paginateBlocks
} from '../../packages/layout/pagination.js';
import { bindToolbarActions } from '../../packages/editor/toolbar-actions.js';
import { renderDebugInfo } from '../../packages/editor/debug.js';
import { getStyleByNode } from '../../packages/core/styles.js';
import { applyStyle } from '../../packages/editor/style-actions.js';
import { bindKeyboardShortcuts } from '../../packages/editor/keyboard-shortcuts.js';
import {
  ensureHeadingIdsInHtml,
  extractStructureFromHtml,
  renderStructurePanel,
  getCurrentChapterTitleFromCursor,
  findHeadingPositionById
} from '../../packages/editor/structure.js';
import { generateTOCHtml } from '../../packages/editor/toc.js';

const DEBUG_STORAGE_KEY = 'sygil-debug-enabled';
const STRUCTURE_STORAGE_KEY = 'sygil-structure-enabled';

const CustomHeading = Heading.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      id: {
        default: null,
        parseHTML: element => element.getAttribute('id'),
        renderHTML: attributes => {
          if (!attributes.id) {
            return {};
          }

          return { id: attributes.id };
        }
      }
    };
  }
});

const CustomParagraph = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      id: {
        default: null,
        parseHTML: element => element.getAttribute('id'),
        renderHTML: attributes => {
          if (!attributes.id) {
            return {};
          }

          return { id: attributes.id };
        }
      }
    };
  }
});

function createFreshDocument() {
  const doc = createDocument();
  doc.page = clonePagePreset('A5');
  doc.mode = 'free';
  return doc;
}

let doc = loadFromLocalStorage() ?? createFreshDocument();
doc.content = ensureHeadingIdsInHtml(doc.content);

let debugEnabled = localStorage.getItem(DEBUG_STORAGE_KEY) !== 'false';
let structureEnabled = localStorage.getItem(STRUCTURE_STORAGE_KEY) !== 'false';
let isUpdatingTOC = false;

const root = document.querySelector('#pages-root');
const editorElement = document.querySelector('#editor');
const wordCountEl = document.querySelector('#wordcount');
const exportBtn = document.querySelector('#exportBtn');
const importFileInput = document.querySelector('#importFile');
const a5Btn = document.querySelector('#a5Btn');
const a4Btn = document.querySelector('#a4Btn');
const newDocBtn = document.querySelector('#newDocBtn');
const toggleDebugBtn = document.querySelector('#toggleDebugBtn');
const toggleStructureBtn = document.querySelector('#toggleStructureBtn');
const tocBtn = document.querySelector('#tocBtn');

const titleInput = document.querySelector('#titleInput');
const modeSelect = document.querySelector('#modeSelect');
const saveStatusEl = document.querySelector('#saveStatus');

const projectUpdatedAtEl = document.querySelector('#projectUpdatedAt');
const debugPanelEl = document.querySelector('#debugPanel');
const structurePanelEl = document.querySelector('#structurePanel');
const structurePanelWrapperEl = document.querySelector('#structurePanelWrapper');

const statusFormatEl = document.querySelector('#statusFormat');
const statusPagesEl = document.querySelector('#statusPages');
const statusWordsEl = document.querySelector('#statusWords');
const statusChapterEl = document.querySelector('#statusChapter');
const statusSaveEl = document.querySelector('#statusSave');

const toolbarElements = {
  boldBtn: document.querySelector('#boldBtn'),
  italicBtn: document.querySelector('#italicBtn'),
  paragraphBtn: document.querySelector('#paragraphBtn'),
  h1Btn: document.querySelector('#h1Btn'),
  h2Btn: document.querySelector('#h2Btn'),
  sceneBtn: document.querySelector('#sceneBtn'),
  chapterBreakBtn: document.querySelector('#chapterBreakBtn'),
  quoteBtn: document.querySelector('#quoteBtn')
};

const socket = new WebSocket('ws://localhost:3001');
let editor;

function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function sendWordCount(words) {
  if (socket.readyState !== WebSocket.OPEN) return;

  socket.send(JSON.stringify({
    type: 'wordcount:update',
    payload: {
      sessionWordCount: words,
      totalWordCount: words
    }
  }));
}

function setSaveStatus(saved) {
  if (saved) {
    saveStatusEl.textContent = '● sauvegardé';
    saveStatusEl.classList.remove('is-dirty');
    saveStatusEl.classList.add('is-saved');
    statusSaveEl.textContent = 'État : sauvegardé';
  } else {
    saveStatusEl.textContent = '○ modifications non sauvegardées';
    saveStatusEl.classList.remove('is-saved');
    saveStatusEl.classList.add('is-dirty');
    statusSaveEl.textContent = 'État : modifications non sauvegardées';
  }
}

function applyDebugVisibility() {
  if (debugEnabled) {
    debugPanelEl.classList.remove('is-hidden');
    toggleDebugBtn.textContent = 'Debug : ON';
    toggleDebugBtn.classList.add('is-active');
  } else {
    debugPanelEl.classList.add('is-hidden');
    toggleDebugBtn.textContent = 'Debug : OFF';
    toggleDebugBtn.classList.remove('is-active');
  }
}

function persistDebugPreference() {
  localStorage.setItem(DEBUG_STORAGE_KEY, String(debugEnabled));
}

function applyStructureVisibility() {
  const shouldShow = structureEnabled && doc.mode === 'novel';

  if (shouldShow) {
    structurePanelWrapperEl.classList.remove('is-hidden');
    toggleStructureBtn.textContent = 'Structure : ON';
    toggleStructureBtn.classList.add('is-active');
  } else {
    structurePanelWrapperEl.classList.add('is-hidden');
    toggleStructureBtn.textContent = 'Structure : OFF';
    toggleStructureBtn.classList.remove('is-active');
  }
}

function persistStructurePreference() {
  localStorage.setItem(STRUCTURE_STORAGE_KEY, String(structureEnabled));
}

function renderProjectMeta() {
  titleInput.value = doc.title ?? '';
  modeSelect.value = doc.mode ?? 'free';
  projectUpdatedAtEl.textContent = `Modifié : ${new Date(doc.updatedAt).toLocaleString('fr-FR')}`;
}

function renderStatusBar(editor, blocks) {
  const pageCount = root.querySelectorAll('.page').length;
  const words = countWords(editor.getText());
  const currentChapter = getCurrentChapterTitleFromCursor(editor);

  statusFormatEl.textContent = `Format : ${doc.page.widthMm} × ${doc.page.heightMm} mm`;
  statusPagesEl.textContent = `Pages : ${pageCount}`;
  statusWordsEl.textContent = `Mots : ${words}`;
  statusChapterEl.textContent = `Chapitre courant : ${currentChapter}`;
}

function normalizeImportedDocument(data) {
  return {
    ...data,
    title: data.title ?? 'Nouveau projet',
    mode: data.mode ?? 'free',
    createdAt: data.createdAt ?? new Date().toISOString(),
    updatedAt: data.updatedAt ?? new Date().toISOString(),
    page: data.page ?? clonePagePreset('A5'),
    content: ensureHeadingIdsInHtml(data.content ?? '<p></p>')
  };
}

function persistDocument() {
  saveToLocalStorage(doc);
  setSaveStatus(true);
}

function navigateToStructureItem(item) {
  const position = findHeadingPositionById(editor, item.id);
  if (position == null) return;

  editor.chain().focus().setTextSelection(position + 1).run();

  const headingEl = editorElement.querySelector(`#${CSS.escape(item.id)}`);
  if (headingEl) {
    headingEl.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }
}

function renderStructure() {
  const items = extractStructureFromHtml(doc.content);

  renderStructurePanel({
    element: structurePanelEl,
    items,
    onItemClick(item) {
      navigateToStructureItem(item);
    }
  });
}

function updateTOCIfPresent(editor) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = editor.getHTML();

  const toc = wrapper.querySelector('.sygil-toc');
  if (!toc) return false;

  const htmlWithoutTOC = wrapper.innerHTML.replace(toc.outerHTML, '');

  const items = extractStructureFromHtml(
    ensureHeadingIdsInHtml(htmlWithoutTOC)
  );

  const newTOC = generateTOCHtml(items);

  const temp = document.createElement('div');
  temp.innerHTML = newTOC;

  toc.replaceWith(temp.firstElementChild);

  const newHtml = wrapper.innerHTML;

  if (newHtml === editor.getHTML()) return false;

  isUpdatingTOC = true;
  editor.commands.setContent(newHtml, false);
  isUpdatingTOC = false;

  return true;
}

function updateView(editor) {
  if (isUpdatingTOC) return;

  doc.content = ensureHeadingIdsInHtml(editor.getHTML());
  doc.updatedAt = new Date().toISOString();

  const tocUpdated = updateTOCIfPresent(editor);
  if (tocUpdated) {
    doc.content = ensureHeadingIdsInHtml(editor.getHTML());
  }

  const words = countWords(editor.getText());
  wordCountEl.textContent = `${words} mots`;
  sendWordCount(words);

  const blocks = splitHtmlIntoBlocks(doc.content);
  paginateBlocks(blocks, root);

  renderProjectMeta();
  renderStatusBar(editor, blocks);
  renderStructure();
  applyStructureVisibility();

  if (debugEnabled) {
    renderDebugInfo({
      element: debugPanelEl,
      doc,
      editor,
      root,
      blocks
    });
  }

  persistDocument();
}

function resetToNewDocument() {
  doc = createFreshDocument();
  doc.content = ensureHeadingIdsInHtml(doc.content);
  applyPageSettings(doc.page);
  renderProjectMeta();
  editor.commands.setContent(doc.content);
  persistDocument();
}

function applyPreset(name) {
  doc.page = clonePagePreset(name);
  applyPageSettings(doc.page);
  updateView(editor);
}

function markDirty() {
  setSaveStatus(false);
}

function getCurrentSelectionStyle(editor) {
  const { from } = editor.state.selection;
  const resolvedPos = editor.state.doc.resolve(from);

  for (let depth = resolvedPos.depth; depth > 0; depth -= 1) {
    const node = resolvedPos.node(depth);
    const style = getStyleByNode(node);
    if (style) return style;
  }

  return getStyleByNode(editor.state.doc.firstChild);
}

function handleAutoStyleOnEnter({ editor, event }) {
  if (event.key !== 'Enter') return false;

  const style = getCurrentSelectionStyle(editor);
  if (!style?.nextStyle) return false;

  const shouldAutoChain =
    (style.nextStyle === 'body' && (style.node === 'heading' || style.node === 'blockquote')) ||
    style.nextStyle === 'chapterTitle';

  if (!shouldAutoChain) return false;

  requestAnimationFrame(() => {
    applyStyle(editor, style.nextStyle);
  });

  return false;
}

function insertOrUpdateTOC(editor) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = editor.getHTML();

  const existingTOC = wrapper.querySelector('.sygil-toc');

  const htmlWithoutTOC = existingTOC
    ? wrapper.innerHTML.replace(existingTOC.outerHTML, '')
    : wrapper.innerHTML;

  const items = extractStructureFromHtml(
    ensureHeadingIdsInHtml(htmlWithoutTOC)
  );

  const newTOC = generateTOCHtml(items);

  if (existingTOC) {
    const temp = document.createElement('div');
    temp.innerHTML = newTOC;

    existingTOC.replaceWith(temp.firstElementChild);

    const newHtml = wrapper.innerHTML;

    if (newHtml !== editor.getHTML()) {
      isUpdatingTOC = true;
      editor.commands.setContent(newHtml, false);
      isUpdatingTOC = false;
    }

  } else {
    editor.chain().focus().insertContent(newTOC).run();
  }
}

socket.addEventListener('open', () => {
  console.log('WS connecté');
});

socket.addEventListener('error', (e) => {
  console.error('WS error', e);
});

applyPageSettings(doc.page);
setSaveStatus(true);
renderProjectMeta();
applyDebugVisibility();
applyStructureVisibility();

editor = new Editor({
  element: editorElement,
  extensions: [
    StarterKit.configure({
      heading: false,
      paragraph: false
    }),
    CustomHeading.configure({
      levels: [1, 2]
    }),
    CustomParagraph
  ],
  content: doc.content,
  editorProps: {
    handleDOMEvents: {
      click(view, event) {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return false;

        const id = link.getAttribute('href').slice(1);
        const position = findHeadingPositionById(editor, id);
        if (position == null) return false;

        event.preventDefault();
        editor.chain().focus().setTextSelection(position + 1).run();
        return true;
      }
    },
    handleKeyDown(view, event) {
      const shortcutHandler = bindKeyboardShortcuts(editor);
      const handledShortcut = shortcutHandler(event);
      if (handledShortcut) return true;

      return handleAutoStyleOnEnter({ editor, event, view });
    }
  },
  onCreate: ({ editor }) => {
    updateView(editor);
  },
  onUpdate: ({ editor }) => {
    markDirty();
    updateView(editor);
  }
});

bindToolbarActions(editor, toolbarElements);

exportBtn.addEventListener('click', () => {
  exportDocument(doc);
});

importFileInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;

  importDocumentFile(file, (data) => {
    doc = normalizeImportedDocument(data);
    applyPageSettings(doc.page);
    renderProjectMeta();
    editor.commands.setContent(doc.content);
    persistDocument();
  });

  importFileInput.value = '';
});

a5Btn.addEventListener('click', () => {
  applyPreset('A5');
});

a4Btn.addEventListener('click', () => {
  applyPreset('A4');
});

newDocBtn.addEventListener('click', () => {
  resetToNewDocument();
});

toggleDebugBtn.addEventListener('click', () => {
  debugEnabled = !debugEnabled;
  applyDebugVisibility();
  persistDebugPreference();
});

toggleStructureBtn.addEventListener('click', () => {
  structureEnabled = !structureEnabled;
  applyStructureVisibility();
  persistStructurePreference();
});

tocBtn.addEventListener('click', () => {
  insertOrUpdateTOC(editor);
});

titleInput.addEventListener('input', (event) => {
  doc.title = event.target.value || 'Nouveau projet';
  doc.updatedAt = new Date().toISOString();
  markDirty();
  renderProjectMeta();
  persistDocument();
});

modeSelect.addEventListener('change', (event) => {
  doc.mode = event.target.value;
  doc.updatedAt = new Date().toISOString();
  markDirty();
  renderProjectMeta();
  applyStructureVisibility();
  persistDocument();
});

window.exportDocument = () => exportDocument(doc);
window.PAGE_PRESETS = PAGE_PRESETS;
