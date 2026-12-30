import { orderedProjects } from './site'

/**
 * Where the projects section should reopen when a visitor comes back from a project page.
 * Only ever set in the browser, after the home page's first render, so it cannot break hydration.
 */
const place: { project: string | null; view: 'wheel' | 'grid' } = { project: null, view: 'wheel' }

export function rememberProject(id: string) {
  place.project = id
}

export function forgetProject() {
  place.project = null
}

/** Position of the remembered project in the wheel, or null if the visitor is not coming back from one. */
export function rememberedIndex() {
  const index = orderedProjects.findIndex((p) => p.id === place.project)
  return index < 0 ? null : index
}

export function rememberView(view: typeof place.view) {
  place.view = view
}

export function rememberedView() {
  return place.view
}
