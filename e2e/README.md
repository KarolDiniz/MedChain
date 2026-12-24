# Testes de acesso médico

## Cliente JavaScript e FastAPI

Na raiz de Projetos/MedChain (backend), com Node 22+ e o Python dos testes ativo, execute:

    node ../front/MedChain/e2e/contract.mjs

O adaptador substitui o transporte HTTP por mensagens entre processos e usa
o banco SQLite temporário da suíte Python. Não renderiza React.

## Navegador

Use uma API local na porta 8000 com banco de teste vazio e descartável.
Os testes criam contas persistentes. Não aponte o proxy para produção.
Na raiz do frontend, execute:

    npm ci
    npm run dev -- --strictPort

Em outro terminal na mesma raiz:

    cd cypress
    npm install
    npm test

O Cypress usa localhost:5173 e o proxy /api do Vite. Os interceptadores
observam as respostas reais. Descarte a base de teste após a execução.

As especificações ficam em cypress/integration/Login e cypress/integration/SignUp.
O arquivo cypress/support/index.js carrega os comandos compartilhados.
Os dados sintéticos de cypress/fixtures/doctor.json recebem e-mail e CRM novos
a cada cenário. O Cypress é instalado separadamente para manter o lockfile do
frontend. Para abrir a interface, use npx cypress open --project .. em cypress/.
