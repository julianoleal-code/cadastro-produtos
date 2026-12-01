# Cadastro de Produtos — React Native (Expo) + Neon (PostgreSQL)

Aplicativo mobile desenvolvido em **React Native com Expo** conectado a um banco de dados **PostgreSQL na nuvem (Neon)** para cadastro, listagem e exclusão de produtos.

## Funcionalidades

- **Cadastro de produtos:** formulário com campos **Nome** e **Preço** e botão **Salvar**, gravando os dados no banco Neon.
- **Listagem com `FlatList`:** exibe todos os produtos cadastrados (nome e preço formatado em `R$`) com suporte a atualização por arrasto (*pull-to-refresh*).
- **Exclusão de produtos:** botão **Excluir** em cada item com confirmação, apagando o registro no banco e atualizando a lista automaticamente.

## Estrutura do Banco de Dados (Neon)

Execute o SQL abaixo no **SQL Editor** do Neon (também disponível em `database/schema.sql`):

```sql
CREATE TABLE produtos (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  preco NUMERIC(10,2) NOT NULL
);
```

## Tecnologias Utilizadas

- [React Native](https://reactnative.dev/) + [Expo](https://expo.dev/)
- [@neondatabase/serverless](https://neon.tech/docs/serverless/serverless-driver) (conexão PostgreSQL via HTTP)
- [Neon](https://neon.tech/) (PostgreSQL Serverless)
- `react-native-url-polyfill` e `react-native-safe-area-context`

## Como executar o projeto

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure a variável de ambiente:**
   Copie o arquivo `.env.example` para `.env` e preencha com a sua Connection String do Neon:
   ```env
   EXPO_PUBLIC_DATABASE_URL="postgresql://USUARIO:SENHA@SEU-HOST.neon.tech/neondb?sslmode=require"
   ```

3. **Inicie o aplicativo:**
   - **Celular (Expo Go):**
     ```bash
     npx expo start -c
     ```
   - **Navegador (Web):**
     ```bash
     npx expo start --web -c
     ```

## Observação de Segurança

Este projeto foi desenvolvido com fins acadêmicos utilizando conexão direta do app Expo ao Neon via `@neondatabase/serverless`. Em ambientes de produção, recomenda-se utilizar uma API backend intermediária para manter a string de conexão exclusivamente no servidor.

> **Por que o arquivo `.env` não foi enviado ao GitHub?**  
> O arquivo `.env` contém a *Connection String* com as credenciais reais (usuário e senha) do banco de dados Neon. Por boas práticas de segurança, ele foi mantido no `.gitignore` e **não foi versionado** para evitar o vazamento da senha do banco em repositório público. Para executar o projeto localmente, basta copiar o arquivo modelo `.env.example` para `.env` e preencher com a sua própria URL do Neon.
