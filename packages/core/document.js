import { clonePagePreset } from './page-presets.js';
export function createDocument() {
  return {
    id: crypto.randomUUID(),
    title: 'Nouveau projet',
    mode: 'free',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    page: clonePagePreset('A5'),
    content: `<p>Commence ici.</p><p>Le document devient la source de vérité.</p>`
  };
}
