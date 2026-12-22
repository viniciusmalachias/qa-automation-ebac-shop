function emNumero(texto) {
  // "R$1.252,00" vira 1252
  const limpo = texto.replace(/[^\d,]/g, '').replace(',', '.');
  return Number(limpo);
}

module.exports = { emNumero };
