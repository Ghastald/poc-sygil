const LOCAL_STORAGE_KEY = 'sygil-current-document';
export function loadFromLocalStorage() {
  const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (error) { console.error('Impossible de charger le document local :', error); return null; }
}
export function saveToLocalStorage(doc) { localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(doc)); }
export function exportDocument(doc) {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'sygil-document.json'; a.click();
  URL.revokeObjectURL(url);
}
export function importDocumentFile(file, onLoad) {
  const reader = new FileReader();
  reader.onload = () => { try { onLoad(JSON.parse(reader.result)); } catch (error) { console.error('Import JSON invalide :', error); } };
  reader.readAsText(file);
}
