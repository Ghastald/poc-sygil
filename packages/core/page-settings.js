export const PAGE_PRESETS = {
  A5: {
    widthMm: 148,
    heightMm: 210,
    marginTopMm: 20,
    marginRightMm: 20,
    marginBottomMm: 20,
    marginLeftMm: 20
  },
  A4: {
    widthMm: 210,
    heightMm: 297,
    marginTopMm: 20,
    marginRightMm: 20,
    marginBottomMm: 20,
    marginLeftMm: 20
  }
};

export function clonePageSettings(settings) {
  return structuredClone(settings);
}