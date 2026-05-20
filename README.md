# Tech Challenge Fase 4 — Mobile

Aplicativo mobile desenvolvido em **React Native com Expo** para a aplicação de blogging do Tech Challenge.

O objetivo do projeto é fornecer uma interface mobile para consumo dos endpoints REST do backend, permitindo que alunos visualizem postagens e professores autenticados gerenciem posts, professores e alunos.

---

## 1. Tecnologias utilizadas

- React Native
- Expo
- TypeScript
- React Navigation
- Axios
- AsyncStorage
- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- Bcrypt
- Docker

---

## 2. Funcionalidades implementadas

### 2.1. Área pública

- Listagem pública de posts.
- Busca de posts por palavra-chave.
- Leitura completa de um post selecionado.

### 2.2. Área administrativa

A área administrativa exige login de professor.

Funcionalidades disponíveis:

- Login de professor via API.
- Listagem administrativa de posts.
- Criação de posts.
- Edição de posts.
- Exclusão de posts.
- Listagem paginada de professores.
- Criação de professores.
- Edição de professores.
- Exclusão de professores.
- Listagem paginada de alunos.
- Criação de alunos.
- Edição de alunos.
- Exclusão de alunos.
- Logout.

---

## 3. Credenciais de teste

```txt
E-mail: professor@fiap.com
Senha: 123456
```

Essas credenciais são criadas automaticamente pelo backend ao iniciar a aplicação, caso o professor padrão ainda não exista no banco de dados.

---

## 4. Setup inicial

### 4.1. Pré-requisitos

Antes de executar o projeto, é necessário ter instalado:

- Node.js
- npm
- Docker
- Docker Compose
- Expo CLI ou uso via `npx expo`

---

### 4.2. Subir backend, frontend web e MongoDB

Na raiz do projeto, execute:

```powershell
docker compose up -d --build
```

Esse comando sobe os serviços principais da aplicação:

```txt
Backend:  http://localhost:3000
Frontend: http://localhost:5173
MongoDB:  localhost:27018
```

---

### 4.3. Validar backend

Após subir os containers, acesse no navegador:

```txt
http://localhost:3000/posts
```

Também é possível acessar a documentação Swagger:

```txt
http://localhost:3000/docs
```

---

### 4.4. Instalar dependências do mobile

Entre na pasta `mobile`:

```powershell
cd mobile
```

Instale as dependências:

```powershell
npm install
```

---

### 4.5. Executar o aplicativo mobile

Ainda dentro da pasta `mobile`, execute:

```powershell
npx expo start -c
```

Para abrir no navegador:

```txt
Pressione w
```

Para abrir em um celular físico, utilize o aplicativo **Expo Go** e leia o QR Code exibido no terminal ou navegador.

---

## 5. Configuração da API

O mobile consome o backend configurado no arquivo:

```txt
mobile/src/api/http.ts
```

Configuração usada em ambiente local web:

```ts
baseURL: 'http://localhost:3000'
```

Caso o app seja testado em um celular físico com Expo Go, pode ser necessário trocar `localhost` pelo IP local da máquina.

Exemplo:

```ts
baseURL: 'http://192.168.0.10:3000'
```

---

## 6. Arquitetura da aplicação

A aplicação mobile foi organizada em camadas simples para facilitar manutenção, leitura e evolução do projeto.

```txt
mobile/
  App.tsx
  index.ts
  package.json
  tsconfig.json

  src/
    api/
      http.ts

    contexts/
      AuthContext.tsx

    navigation/
      AppRoutes.tsx

    screens/
      AdminPostsScreen.tsx
      CreatePostScreen.tsx
      EditPostScreen.tsx
      LoginScreen.tsx
      PostDetailsScreen.tsx
      PostsListScreen.tsx
      TeachersListScreen.tsx
      CreateTeacherScreen.tsx
      EditTeacherScreen.tsx
      StudentsListScreen.tsx
      CreateStudentScreen.tsx
      EditStudentScreen.tsx

    services/
      auth.service.ts
      posts.service.ts
      teachers.service.ts
      students.service.ts

    storage/
      auth.storage.ts

    types/
      auth.ts
      post.ts
      teacher.ts
      student.ts
```

---

## 7. Responsabilidade das pastas

### 7.1. `api/`

Contém a configuração central do Axios.

O arquivo `http.ts` define a URL base da API e também adiciona automaticamente o token JWT nas requisições protegidas.

---

### 7.2. `services/`

Contém as funções responsáveis por consumir os endpoints REST do backend.

Arquivos principais:

```txt
auth.service.ts
posts.service.ts
teachers.service.ts
students.service.ts
```

Essa separação evita que as telas tenham chamadas HTTP diretamente espalhadas pelo código.

---

### 7.3. `types/`

Contém as tipagens TypeScript das principais entidades da aplicação.

Arquivos principais:

```txt
auth.ts
post.ts
teacher.ts
student.ts
```

Esses arquivos ajudam a manter padronização nos dados utilizados pelo app.

---

### 7.4. `screens/`

Contém as telas da aplicação.

Cada arquivo representa uma página funcional do aplicativo, como listagem de posts, login, área administrativa, criação e edição de registros.

Principais telas:

```txt
PostsListScreen.tsx
PostDetailsScreen.tsx
LoginScreen.tsx
AdminPostsScreen.tsx
CreatePostScreen.tsx
EditPostScreen.tsx
TeachersListScreen.tsx
CreateTeacherScreen.tsx
EditTeacherScreen.tsx
StudentsListScreen.tsx
CreateStudentScreen.tsx
EditStudentScreen.tsx
```

---

### 7.5. `contexts/`

Contém o contexto global de autenticação.

O `AuthContext` armazena:

- usuário logado;
- token JWT;
- estado de autenticação;
- função de login;
- função de logout.

---

### 7.6. `storage/`

Contém a lógica de persistência local dos dados de autenticação usando AsyncStorage.

O app salva localmente:

- token;
- dados do usuário autenticado.

---

### 7.7. `navigation/`

Contém a configuração das rotas da aplicação.

O arquivo `AppRoutes.tsx` define as telas públicas e administrativas do app.

As telas administrativas são exibidas apenas quando existe usuário autenticado.

---

## 8. Fluxo de autenticação

O fluxo de autenticação funciona da seguinte forma:

1. O usuário acessa a tela de login.
2. O usuário informa e-mail e senha.
3. O app chama o endpoint:

```txt
POST /auth/login
```

4. O backend valida as credenciais do professor.
5. O backend retorna um token JWT e os dados do usuário.
6. O app salva o token e o usuário no AsyncStorage.
7. O token passa a ser enviado automaticamente nas rotas protegidas.
8. O professor autenticado acessa a área administrativa.
9. Ao clicar em sair, os dados são removidos do AsyncStorage.

---

## 9. Controle de autorização

A aplicação diferencia a área pública da área administrativa.

### 9.1. Usuários não autenticados

Podem:

- visualizar lista de posts;
- buscar posts;
- ler o conteúdo completo dos posts.

Não podem:

- criar posts;
- editar posts;
- excluir posts;
- gerenciar professores;
- gerenciar alunos.

### 9.2. Professores autenticados

Podem:

- acessar a página administrativa;
- criar posts;
- editar posts;
- excluir posts;
- listar professores;
- criar professores;
- editar professores;
- excluir professores;
- listar alunos;
- criar alunos;
- editar alunos;
- excluir alunos.

As rotas protegidas exigem o header:

```txt
Authorization: Bearer <token>
```

---

## 10. Endpoints consumidos pelo mobile

### 10.1. Autenticação

```txt
POST /auth/login
```

---

### 10.2. Posts

```txt
GET    /posts
GET    /posts/search?q=termo
GET    /posts/:id
POST   /posts
PUT    /posts/:id
DELETE /posts/:id
```

---

### 10.3. Professores

```txt
GET    /teachers?page=1&limit=10
GET    /teachers/:id
POST   /teachers
PUT    /teachers/:id
DELETE /teachers/:id
```

---

### 10.4. Alunos

```txt
GET    /students?page=1&limit=10
GET    /students/:id
POST   /students
PUT    /students/:id
DELETE /students/:id
```

---

## 11. Guia de uso

### 11.1. Área pública

1. Abrir o aplicativo.
2. Visualizar a lista pública de posts.
3. Usar o campo de busca para filtrar posts.
4. Clicar em um post para visualizar o conteúdo completo.
5. Voltar para a lista pública.

---

### 11.2. Login

1. Clicar em `Área administrativa`.
2. Informar as credenciais de professor:

```txt
E-mail: professor@fiap.com
Senha: 123456
```

3. Clicar em `Entrar`.
4. Após autenticação, o app redireciona para a página administrativa.

---

### 11.3. Administração de posts

Na página administrativa, o professor pode:

1. Visualizar a lista de posts.
2. Criar um novo post.
3. Editar um post existente.
4. Excluir um post.
5. Voltar para a área pública.

---

### 11.4. Administração de professores

Na página administrativa, clicar em `Gerenciar professores`.

Funcionalidades disponíveis:

1. Listar professores cadastrados.
2. Visualizar total de professores.
3. Navegar pela paginação.
4. Criar novo professor.
5. Editar professor existente.
6. Excluir professor.

---

### 11.5. Administração de alunos

Na página administrativa, clicar em `Gerenciar alunos`.

Funcionalidades disponíveis:

1. Listar alunos cadastrados.
2. Visualizar total de alunos.
3. Navegar pela paginação.
4. Criar novo aluno.
5. Editar aluno existente.
6. Excluir aluno.

---

### 11.6. Logout

1. Na página administrativa, clicar em `Sair`.
2. O token e os dados do usuário são removidos do armazenamento local.
3. O usuário retorna para a área pública.
4. Para acessar novamente a área administrativa, será necessário fazer login.

---

## 12. Fluxo sugerido

1. Abrir o aplicativo mobile.
2. Mostrar a lista pública de posts.
3. Buscar um post por palavra-chave.
4. Abrir o detalhe de um post.
5. Voltar para a lista.
6. Acessar a área administrativa.
7. Fazer login com professor.
8. Criar um post.
9. Editar o post criado.
10. Excluir o post criado.
11. Acessar gerenciamento de professores.
12. Criar professor.
13. Editar professor.
14. Excluir professor.
15. Acessar gerenciamento de alunos.
16. Criar aluno.
17. Editar aluno.
18. Excluir aluno.
19. Fazer logout.
20. Confirmar que a área administrativa exige login novamente.

---

## 13. Observações importantes

- O frontend web original continua disponível e funcionando.
- O mobile foi criado como uma nova interface consumindo o mesmo backend REST.
- As rotas públicas de leitura de posts continuam abertas.
- As rotas administrativas exigem autenticação via token JWT.
- O app foi desenvolvido com componentes funcionais e hooks, seguindo o requisito técnico do desafio.