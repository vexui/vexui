import { defineConfig } from 'tsup'
import { cp } from 'fs/promises'

export default defineConfig({
  entry: {
    'vex-ui-kit': 'src/index.ts',
    'adapters/react': 'src/adapters/react.ts',
    'adapters/vue': 'src/adapters/vue.ts',
    'adapters/svelte': 'src/adapters/svelte.ts',
  },
  format: ['cjs', 'esm', 'iife'],
  globalName: 'VexUI',
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  minify: true,
  target: 'es2020',
  injectStyle: false,
  external: ['react', 'vue', 'svelte'],
  outExtension({ format }: { format: 'cjs' | 'esm' | 'iife' }) {
    return {
      js: format === 'cjs' ? '.cjs.js' : format === 'esm' ? '.esm.js' : '.umd.js',
    }
  },
  onSuccess: async () => {
    await cp('src/themes', 'dist/themes', { recursive: true })
    await cp('src/themes/tokens.css', 'dist/vex-ui-kit.css')
  },
})
