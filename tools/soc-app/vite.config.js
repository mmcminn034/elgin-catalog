import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

// Collects the notice files of every runtime dependency (package.json "dependencies", walked recursively)
// plus the build tools whose output ends up in the bundle (tailwindcss, vite, rolldown), into one unlinked text file in the bundle: dist/assets/third-party-notices.txt. Notices are therefore
// kept out of the JS/CSS and out of the visible UI, but still ship with the redistributed code and fonts.
function thirdPartyNotices() {
  const root = process.cwd()
  const pkgDir = (name, from) => {
    let dir = from
    for (;;) {
      const p = path.join(dir, 'node_modules', name)
      if (fs.existsSync(path.join(p, 'package.json'))) return p
      const up = path.dirname(dir); if (up === dir) return null; dir = up
    }
  }
  return {
    name: 'third-party-notices',
    apply: 'build',
    generateBundle() {
      const seen = new Map()
      const walk = (name, from, recurse = true) => {
        const dir = pkgDir(name, from); if (!dir) return
        const pj = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
        const key = pj.name + '@' + pj.version; if (seen.has(key)) return
        const file = fs.readdirSync(dir).find((f) => /^(licen[sc]e|notice|copying)(\.|$)/i.test(f))
        const text = file ? fs.readFileSync(path.join(dir, file), 'utf8').trim() : ''
        const lic = typeof pj.license === 'string' ? pj.license : JSON.stringify(pj.license || 'see package')
        seen.set(key, { name: pj.name, version: pj.version, lic, text })
        if (recurse) for (const d of Object.keys(pj.dependencies || {})) walk(d, dir)
      }
      const top = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
      for (const d of Object.keys(top.dependencies || {})) walk(d, root)
      // Build-time tools whose output (CSS utilities, bundler runtime helpers) is part of the shipped bundle.
      for (const d of ['tailwindcss', 'vite', 'rolldown']) walk(d, root, false)
      const body = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name))
        .map((p) => '================================================================\n' + p.name + ' ' + p.version + ' (' + p.lic + ')\n================================================================\n' + (p.text || '(no separate notice file in package)') + '\n').join('\n')
      this.emitFile({ type: 'asset', fileName: 'assets/third-party-notices.txt', source: 'Third-party notices for components included in this application.\n\n' + body })
    },
  }
}

// Static build served from https://unearthedfinds.com/soc/ (hash routing, so no server rewrites are needed)
export default defineConfig({
  base: '/soc/',
  plugins: [react(), tailwindcss(), thirdPartyNotices()],
  build: {
    outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 800, sourcemap: false,
    rolldownOptions: { output: { comments: { legal: false } } },
  },
})
