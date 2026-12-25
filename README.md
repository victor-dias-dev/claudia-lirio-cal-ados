# Claudia Lírio Calçados

Loja e CRM da marca Claudia Lírio Calçados.

- A vitrine pública fica em `/`, `/loja` e `/checkout`.
- O painel da consultora fica em `/consultor` e permite cadastrar clientes, montar encomendas, acompanhar pedidos e ver o estoque.

## Desenvolvimento

```bash
npm install
npm run dev
```

Sem `DATABASE_URL`, o app usa PGlite local. No painel local, a senha de amostra é `lirio-consultora`.

## Publicação

O app declara Postgres em `cursor-app.json`. A senha do painel publicado vem da variável `ADMIN_PASSWORD`.
