import { defineConfig } from 'allure';

// singleFile deixa o relatório em um único index.html, que abre com duplo clique.
export default defineConfig({
  name: 'EBAC Shop: relatório de automação',
  output: './allure-report',
  plugins: {
    awesome: {
      options: {
        singleFile: true,
        reportLanguage: 'pt',
      },
    },
  },
});
