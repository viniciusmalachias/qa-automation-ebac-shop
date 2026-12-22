// Transforma "R$1.252,00" em 1252 para o teste conseguir fazer conta.
function emNumero(texto) {
  const limpo = texto.replace(/[^\d,]/g, '').replace(',', '.');
  return Number(limpo);
}

module.exports = { emNumero };
