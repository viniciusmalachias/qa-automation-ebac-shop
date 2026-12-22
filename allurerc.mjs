import { defineConfig } from 'allure';

export default defineConfig({
  name: 'EBAC Shop: relatório de automação',
  output: './allure-report',
  plugins: {
    awesome: {
      options: {
        // um index.html só, abre com duplo clique
        singleFile: true,
        reportLanguage: 'pt',
      },
    },
  },
});
