require('dotenv').config({ quiet: true });

const baseUrl = (process.env.BASE_URL || 'https://lojaebac.ebaconline.art.br').replace(/\/$/, '');

module.exports = {
  baseUrl,
  headless: process.env.HEADLESS !== 'false',
  usuario: {
    email: process.env.USUARIO_EMAIL || '',
    senha: process.env.USUARIO_SENHA || '',
  },
  temUsuario() {
    return Boolean(this.usuario.email && this.usuario.senha);
  },
};
