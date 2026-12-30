/** Each preview in public/projects has a 960px `-sm.webp` beside it, for phones. */
export function previewSrcSet(preview: string, width = 1920) {
  return `${preview.replace(/\.webp$/, '-sm.webp')} 960w, ${preview} ${width}w`
}

/** How wide a project cover is drawn, for choosing between the two. */
export const coverSizes = '(max-width: 767px) 90vw, 60vw'
