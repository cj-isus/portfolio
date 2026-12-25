import { defineConfig } from 'vite';
import { readFile } from 'node:fs/promises';

// A web build loads art and product examples on demand. Only the standalone
// build overrides the inline threshold to embed everything in a single HTML.
export default defineConfig({
  base:'./',
  // The retired case videos remain in the local archive, outside both deliverables.
  publicDir:false,
  build:{
    assetsInlineLimit:4096,
    cssCodeSplit:false,
    rolldownOptions:{output:{codeSplitting:{
      groups:[{name:'react',test:/[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/}],
    }}},
  },
  plugins:[{
    name:'technology-mark-notices',
    async transformIndexHtml(html) {
      const notices = await Promise.all(['devicon','devicons'].map(name =>
        readFile(new URL('./assets/logos/' + name + '-license.txt', import.meta.url), 'utf8')));
      return html.replace('</head>', () =>
        '<!-- Technology marks from Devicon, Devicons (Theodore Vorillas) and Simple Icons (Wails, WXT, React Hook Form, CC0).\n' +
        notices.join('\n') + '\n-->\n</head>');
    },
  }],
});
