import { neon, neonConfig } from '@neondatabase/serverless';

neonConfig.disableWarningInBrowsers = true;

const DATABASE_URL = process.env.EXPO_PUBLIC_DATABASE_URL?.trim();

function obterClienteSql() {
  if (
    !DATABASE_URL ||
    DATABASE_URL.includes('USUARIO:SENHA') ||
    DATABASE_URL.includes('SEU-HOST')
  ) {
    throw new Error(
      'Configure a variável EXPO_PUBLIC_DATABASE_URL no arquivo .env com a Connection String do Neon e reinicie o Expo (npx expo start -c).'
    );
  }

  return neon(DATABASE_URL);
}

/**
 * Busca todos os produtos salvos na tabela `produtos`, do mais recente ao mais antigo.
 */
export async function listarProdutos() {
  const sql = obterClienteSql();
  const rows = await sql`
    SELECT id, nome, preco
    FROM produtos
    ORDER BY id DESC
  `;
  return rows;
}

/**
 * Insere um novo produto na tabela `produtos` e retorna o registro criado.
 */
export async function criarProduto(nome, preco) {
  const sql = obterClienteSql();
  const [produtoCriado] = await sql`
    INSERT INTO produtos (nome, preco)
    VALUES (${nome}, ${preco})
    RETURNING id, nome, preco
  `;
  return produtoCriado;
}

/**
 * Remove um produto da tabela `produtos` pelo seu ID.
 */
export async function excluirProduto(id) {
  const sql = obterClienteSql();
  await sql`
    DELETE FROM produtos
    WHERE id = ${id}
  `;
}
