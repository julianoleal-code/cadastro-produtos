/**
 * Formata um valor numérico (ou string vinda do PostgreSQL NUMERIC) em moeda BRL.
 * Ex: "29.90" -> "R$ 29,90"
 */
export function formatarPreco(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    return 'R$ 0,00';
  }

  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

/**
 * Converte o texto digitado pelo usuário no campo "Preço" para número válido
 * compatível com NUMERIC(10,2) no PostgreSQL.
 * Aceita formatos como "29,90", "29.90" ou "1.250,50".
 * Retorna null se o valor for inválido ou <= 0.
 */
export function parsePreco(texto) {
  if (!texto || typeof texto !== 'string') {
    return null;
  }

  let limpo = texto.replace(/R\$/gi, '').replace(/\s+/g, '').trim();
  if (!limpo) {
    return null;
  }

  const temVirgula = limpo.includes(',');
  const temPonto = limpo.includes('.');

  if (temVirgula && temPonto) {
    if (limpo.lastIndexOf(',') > limpo.lastIndexOf('.')) {
      // Formato brasileiro: 1.250,50
      limpo = limpo.replace(/\./g, '').replace(',', '.');
    } else {
      // Formato americano: 1,250.50
      limpo = limpo.replace(/,/g, '');
    }
  } else if (temVirgula) {
    limpo = limpo.replace(',', '.');
  }

  if (!/^\d+(\.\d+)?$/.test(limpo)) {
    return null;
  }

  const numero = Number(limpo);
  if (!Number.isFinite(numero) || numero <= 0 || numero > 99999999.99) {
    return null;
  }

  return Number(numero.toFixed(2));
}
