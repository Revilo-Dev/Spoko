import site from './content/site.json'

const root = document.documentElement.style
for (const [name, value] of Object.entries(site.colours ?? {})) {
  if (value) root.setProperty(`--color-${name.replace(/_/g, '-')}`, value)
}
