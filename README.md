# Diário de Classe Digital — Colégio Maria Mãe do Verbo Encarnado

Sistema web (React + Vite + Firebase) para registro pedagógico escolar, com identidade visual do Instituto do Verbo Encarnado (bordô, cinza e brasão oficial).

**Link público:** https://diario-classe-eta.vercel.app
**Código:** https://github.com/EvanildoLeal/diario-classe

---

## 🔐 Acesso ao Sistema

O sistema usa **Firebase Authentication (e-mail/senha)** e **Firestore** como banco de dados na nuvem.

### Perfis de acesso
- **Coordenação**: vê e edita tudo, incluindo as abas **Professores** e **Boletim**.
- **Professor(a)**: vê e edita apenas as próprias turmas/disciplinas, nas abas **Capa, Chamada/Alunos, Frequência, Conteúdo Programático, Avaliações, Ocorrências e Tarjeta**.

### Como criar o login de uma professora
O Firebase Authentication exige que a conta seja criada no Console antes de a professora acessar o sistema.

1. Acesse o **Firebase Console** → **Authentication** → **Usuários** → **Adicionar usuário**.
2. Informe o **e-mail** e uma **senha** inicial (mínimo 6 caracteres).
3. Entre no sistema como **coordenação** e vá na aba **Professores**.
4. Cadastre o **nome** (ex.: `Ir. Passionis`) e o **e-mail** (exatamente igual ao criado no Authentication).
5. Pronto! A professora já pode fazer login e o nome dela aparecerá automaticamente na Capa.

> ⚠️ Importante: o e-mail cadastrado na aba **Professores** precisa ser idêntico ao do Authentication.

---

## 📘 Guia das 9 Abas

### 1. Capa / Identificação
Cabeçalho oficial do diário.
- Preencha Escola, Professor(a), Nível de Ensino, Disciplina, Ano, Turno, Ano/Série e Turma.
- O nome da professora logada é sugerido automaticamente a partir do cadastro do Firestore.
- O Nível de Ensino define as séries disponíveis:
  - **I (Infantil)**: Maternal, Pré I, Pré II
  - **F I (Fundamental I)**: 1º ao 5º ano
  - **F II (Fundamental II)**: 6º ao 9º ano
- Ao clicar em **SALVAR IDENTIFICAÇÃO**, a turma é criada no Firestore e selecionada automaticamente como **Turma ativa** no topo da tela.

### 2. Chamada / Alunos
Lista de alunos da **turma ativa**.
- Adicione, edite ou exclua alunos livremente.
- A numeração é reorganizada automaticamente.
- Cada combinação de **Ano + Nível + Série + Turma + Disciplina** tem sua própria lista de alunos.

### 3. Professores (apenas coordenação)
Cadastro das Irmãs professoras.
- Lista os usuários com `perfil: "professor"` no Firestore.
- Adicione, edite ou exclua professoras (nome e e-mail).
- Alimenta as sugestões do campo Professor(a) na Capa.

### 4. Frequência
Controle diário de presença por aluno.
- Escolha Bimestre, Mês e Ano.
- **Clique esquerdo** → **C** (compareceu, verde)
- **Clique direito** → **F** (falta, vermelho)
- **Shift + clique esquerdo** → **FJ** (falta justificada, laranja)
- Clique no mesmo status **apaga**.
- Sábados e domingos ficam em cinza.
- Totais **P / F / FJ** calculados automaticamente.
- Salvamento automático no Firestore por bimestre/mês/ano.

### 5. Conteúdo Programático
Registro cronológico do que foi desenvolvido em cada dia letivo.
- Escolha Bimestre e Ano.
- Clique em **+ Adicionar registro do dia**.
- Cada linha tem: Nº Aula (automático), Data (Mês/Dia), Dia da semana, Texto do conteúdo, CH (Carga Horária) e Ações (Duplicar / Remover).
- O mês sugerido segue o bimestre:
  - 1º Bim: Jan–Mar
  - 2º Bim: Abr–Jun
  - 3º Bim: Jul–Set
  - 4º Bim: Out–Dez
- Botão **🖨️ Imprimir** para gerar em A4.

### 6. Avaliações
Lançamento de notas, faltas e ausências justificadas por disciplina e bimestre.
- Escolha Bimestre, Ano e Disciplina (são 11).
- Edite o Título de cada uma das 10 avaliações no cabeçalho.
- Digite a nota e aperte **Enter** para pular para o próximo aluno da mesma coluna.
- Botão **Puxar Faltas da Frequência** traz automaticamente as faltas (F) e justificadas (FJ) do bimestre.
- Média calculada automaticamente por aluno.

### 7. Ocorrências
Registro de imprevistos, questões disciplinares, pedagógicas, de saúde ou elogios.
- Escolha o aluno.
- Preencha Data, Tipo e Descrição.
- Histórico por aluno, com Editar e Excluir.

### 8. Tarjeta
Ficha-resumo bimestral no modelo oficial numerado 1–10.
- **1** Ano vigente | **2** Bimestre
- **3** Turno (M/T/N) | **4** Tipo de Ensino (I / F I / F II) | **5** Ano escolar | **6** Turma
- **7** Complemento Curricular / Matéria
- **8** Média | **9** Faltas | **10** Ausências Compensadas (AC)
- Botão **Puxar Média e Faltas** importa os dados da aba Avaliações.
- Botão **🖨️ Imprimir Tarjeta**.

### 9. Boletim (apenas coordenação)
Visão final do aluno no layout oficial com brasão em marca d'água e cabeçalho em `#FABF8F`.
- Escolha o aluno no seletor.
- Botão **Puxar dados das Avaliações**: busca notas e faltas (F + FJ) das 11 disciplinas nos 4 bimestres (em paralelo, com `Promise.all`).
- Cálculo automático de NF (média dos bimestres) e SIT (A = Aprovado se NF ≥ 6; R = Reprovado).
- Preencha Observações e Data da assinatura.
- Botão **🖨️ Imprimir Boletim**.

---

## 🔄 Organização das Turmas e Turma Ativa

- Cada turma é identificada por **Ano + Nível + Série + Turma + Disciplina** e vinculada ao UID da professora que a criou.
- No topo da tela, o seletor **Turma ativa** mostra todas as turmas que o usuário logado pode acessar:
  - Professoras veem apenas as próprias turmas.
  - Coordenação vê todas as turmas, com o nome da professora responsável no seletor e numa etiqueta ao lado.
- Ao trocar a **Turma ativa**, todas as abas passam a exibir os dados daquela turma específica.

---

## 🔄 Mapa de ligação entre as abas

- **Professores** → sugestões do campo Professor(a) na Capa
- **Chamada / Alunos** → alimenta Frequência, Avaliações, Ocorrências, Tarjeta e Boletim
- **Capa / Identificação** → define a turma ativa, série/turma/período do Boletim e cabeçalho da Tarjeta
- **Frequência** → fonte das faltas (F) e faltas justificadas (FJ) puxadas na aba Avaliações
- **Avaliações** → fornece médias e faltas para Tarjeta e Boletim

### Fluxo recomendado no início do ano
1. Coordenação cria as contas das professoras no Firebase Authentication.
2. Coordenação cadastra as professoras na aba **Professores** (nome + e-mail).
3. Cada professora faz login, preenche a **Capa** e salva a turma.
4. Cadastra os alunos na **Chamada**.
5. Durante o bimestre: usa **Frequência**, **Conteúdo Programático**, **Avaliações** e **Ocorrências**.
6. No fechamento do bimestre: usa **Tarjeta**; a coordenação usa o **Boletim**.

---

## 🛠️ Tecnologias e comandos úteis

- **React + Vite**
- **Firebase Authentication** (e-mail/senha)
- **Firestore Database** (região `southamerica-east1` — São Paulo)
- **Deploy:** Vercel
- **Código:** GitHub

### Rodar localmente
```bash
cd C:\Users\EvanildoLeal\diario-classe
npm run dev