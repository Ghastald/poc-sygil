export const PAGE_PRESETS = {
  A5: { widthMm: 148, heightMm: 210, marginTopMm: 20, marginRightMm: 20, marginBottomMm: 20, marginLeftMm: 20 },
  A4: { widthMm: 210, heightMm: 297, marginTopMm: 20, marginRightMm: 20, marginBottomMm: 20, marginLeftMm: 20 }
};

export function clonePagePreset(name) { return structuredClone(PAGE_PRESETS[name]); }

export function applyPageSettings(pageSettings) {
  document.documentElement.style.setProperty('--page-width', `${pageSettings.widthMm}mm`);
  document.documentElement.style.setProperty('--page-height', `${pageSettings.heightMm}mm`);
  document.documentElement.style.setProperty('--page-margin-top', `${pageSettings.marginTopMm}mm`);
  document.documentElement.style.setProperty('--page-margin-right', `${pageSettings.marginRightMm}mm`);
  document.documentElement.style.setProperty('--page-margin-bottom', `${pageSettings.marginBottomMm}mm`);
  document.documentElement.style.setProperty('--page-margin-left', `${pageSettings.marginLeftMm}mm`);
}
