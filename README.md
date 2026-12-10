[README.md](https://github.com/user-attachments/files/36167491/README.md)
# DECLÍNIO: RPG — Aplicativo de Sobreviventes (ALFA 0.1)

Aplicativo web / PWA modular para criação, gerenciamento e uso em mesa de sobreviventes do sistema **Declínio: RPG (ALFA 0.1)**.

## Estrutura de Arquivos

- `index.html` — Estrutura da biblioteca, ficha de 3 abas, rolador oficial e modais.
- `style.css` — Tema claro/escuro de dossiê tático, barras de PV/PC, Modo Jogo/Edição e impressão.
- `data.js` — Banco de dados completo do livro ALFA 0.1 (Tipos, Estilos, 20 Arquétipos, Habilidades Gerais, 26 Perícias, Condições, Tabelas 1d10 de Estresse, Catálogo de Equipamentos e Subsistemas).
- `firebase.js` — Autenticação Google e sincronização com Firestore (debounce de escrita, tempo real via `onSnapshot` e exclusão segura).
- `app.js` — Estado da aplicação, regras derivadas, rolador oficial com Dado de Medo, combate/Morrendo e subsistemas de cena.
- `sw.js` & `manifest.json` — Suporte PWA offline (Network-First para arquivos locais).
