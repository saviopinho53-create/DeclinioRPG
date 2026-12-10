[README.md](https://github.com/user-attachments/files/36180080/README.md)
# DECLÍNIO: RPG — Dossiê de Sobreviventes & Mesa (BETA 1.1+ PARANORMALSUP)

Aplicativo web / PWA modular para criação, gerenciamento e uso em mesa de sobreviventes, campanhas, assentamentos e ferramentas do Mestre do sistema **Declínio: RPG (BETA 1.1+ PARANORMALSUP)**.

## Estrutura de Arquivos

- `index.html` — Biblioteca de sobreviventes, ficha de 4 abas (Registro, Habilidades/Inventário, Ferramentas de Cena Solo, Campanha & Mesa), rolador oficial e modais.
- `style.css` — Tema claro/escuro de dossiê tático, barras de PV/PC, Modo Jogo/Edição e impressão.
- `data.js` — Banco de dados completo do livro **BETA 1.1+ PARANORMALSUP** (Tipos, Estilos, 25 Arquétipos (+4 Paranormais), Habilidades Gerais, 26 Perícias (+Ocultismo no Modo Paranormal), Condições, Tabelas 1d10 de Estresse, Catálogo expandido com +17 itens, Assentamentos, Veículos, Ameaças Modulares, 11 Presets de Bestiário, Saque e Regras Opcionais).
- `firebase.js` — Autenticação Google e sincronização em tempo real com Cloud Firestore para sobreviventes (`users/{uid}/survivors/{id}`) e campanhas compartilhadas (`campaigns/{code}` e `users/{uid}/campaigns/{code}`).
- `app.js` — Estado da aplicação, regras derivadas, rolador oficial com Dado de Medo, combate/Morrendo, subsistemas de cena solo, gerenciamento de Campanha, Ferramentas de Cena controladas pelo Mestre (com ocultação de senha para jogadores), Assentamento, Veículo e Painel do Mestre.
- `sw.js` & `manifest.json` — Suporte PWA offline (Network-First para arquivos locais).

## Regras de Segurança do Firestore (Firebase)

Para habilitar o sincronismo em tempo real das **Campanhas Compartilhadas** (`campaigns/{code}`) junto com as fichas pessoais, publique as seguintes regras no Console do Firebase -> Firestore Database -> Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Fichas e lista de campanhas privadas de cada usuário
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Campanhas compartilhadas (Mestre e Jogadores com código de convite)
    match /campaigns/{campaignCode} {
      allow read, create, update: if request.auth != null;
      allow delete: if request.auth != null && resource.data.gmUid == request.auth.uid;
    }
  }
}
```
