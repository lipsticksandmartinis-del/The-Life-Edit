export const themes = [
  { id: 'dollhouse', name: 'Dollhouse', note: 'Pink, lilac, blue and ivory', swatch: ['#F4C4E5', '#DCD1F4', '#D2E4F6', '#F8F6F0'] },
  { id: 'matcha', name: 'Matcha Club', note: 'Pistachio, sage, butter and cream', swatch: ['#C9DDB2', '#DDE0C4', '#F7E7A6', '#F6F4E6'] },
  { id: 'sunday', name: 'Sunday Morning', note: 'Dusty pink, muted lavender, warm neutrals', swatch: ['#E9C6CB', '#D9CFDF', '#EBCDBB', '#F4EEE8'] },
  { id: 'main', name: 'Main Character', note: 'Lime, vibrant pink, peach and white', swatch: ['#D5F25A', '#FF9FD0', '#FFC2A1', '#FFFFFF'] },
  { id: 'cloud', name: 'Cloud Nine', note: 'Powder blue, lavender and soft pink', swatch: ['#C6DFF7', '#D8D2F5', '#F6D2E4', '#F6F9FC'] },
  { id: 'mono', name: 'Monochrome Muse', note: 'Black, grey, ivory and white', swatch: ['#1C1B1D', '#A9A7AB', '#F3F0E4', '#FFFFFF'] },
]
/** Records store one of these keys, so every theme can re-colour them. */
export const colors = ['pink', 'green', 'lilac', 'yellow', 'blue', 'peach', 'milk'] as const
export const applyTheme = (id: string) => { document.documentElement.dataset.theme = themes.some((t) => t.id === id) ? id : 'dollhouse'; const m = document.querySelector('meta[name=theme-color]'); m?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()) }
