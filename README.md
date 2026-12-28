# Diário de Classe Digital — Colégio Maria Mãe do Verbo Encarnado

Sistema web (React + Vite) para registro pedagógico escolar, com identidade visual do Instituto do Verbo Encarnado (bordô, cinza e brasão oficial).

**Link público (versão atual):** https://diario-classe-eta.vercel.app

---

## ⚠️ Como os dados funcionam nesta fase

Nesta versão de testes, os dados são salvos no **navegador de cada pessoa** (`localStorage`), separados por computador/celular. Isso permite validar visual e fluxo sem precisar de internet ou cadastro. Na próxima fase (Firebase), os dados serão compartilhados na nuvem e cada professora terá seu próprio login.

---

## 📘 Guia das Abas (linguagem simples)

### 1. Capa / Identificação
Cabeçalho oficial do diário.
- Preencha Escola, Professor(a), Nível de Ensino, Disciplina, Classe, Ano, Turno, Ano/Série e Turma.
- Clique em **SALVAR IDENTIFICAÇÃO**.
- As sugestões de professor vêm da aba **Professores**.
- Alimenta os cabeçalhos do **Boletim** e da **Tarjeta**.

### 2. Chamada / Alunos
Lista oficial da turma (base para todas as outras abas).
- Edite, exclua ou adicione alunos livremente.
- A numeração é reorganizada automaticamente.
- **Restaurar exemplo** volta para a lista fictícia de 30 alunos.
- Se um aluno for excluído aqui, ele desaparece também de Frequência, Tarjeta, Ocorrências, Avaliações e Boletim.

### 3. Professores
Cadastro das Irmãs professoras.
- Adicione, edite ou exclua nomes.
- Alimenta as sugestões do campo Professor(a) na Capa.

### 4. Frequência
Controle diário de presença por aluno.
- Escolha Bimestre, Mês e Ano.
- Ajuste a quantidade de alunos no campo no canto superior direito.
- Clique nas células:
  - **Clique esquerdo** → **C** (compareceu, verde)
  - **Clique direito** → **F** (falta, vermelho)
  - **Shift + clique esquerdo** → **FJ** (falta justificada, laranja)
  - Clicar no mesmo status **apaga**.
- Sábados e domingos ficam em cinza.
- Totais **P / F / FJ** são calculados automaticamente.
- Salvamento automático por bimestre/mês/ano.

### 5. Tarjeta
Ficha-resumo bimestral, conforme o modelo oficial numerado 1–10 do colégio.
- **1** Ano vigente
- **2** Bimestre
- **3** Turno (M / T / N)
- **4** Tipo de Ensino (F = Fundamental / I = Infantil)
- **5** Ano escolar (1º, 2º, 3º...)
- **6** Turma (no colégio, sempre "A")
- **7** Complemento Curricular / Matéria (seletor com as 11 disciplinas)
- **8** Média
- **9** Faltas
- **10** Ausências Compensadas (prova de 2ª chamada / atestado)
- O botão **Puxar Média e Faltas das Avaliações** importa os dados da aba Avaliações para o bimestre e matéria escolhidos.

### 6. Conteúdo Programático
Registro do que foi desenvolvido em cada dia letivo.
- Escolha Bimestre e Ano.
- Clique em **+ Adicionar registro do dia**.
- Em cada bloco: escolha o Mês, digite o Dia e escreva o conteúdo/atividades.
- Botão **✕** exclui o registro.
- Visual em duas colunas, semelhante ao caderno físico.
- Salvamento automático.

### 7. Avaliações
Lançamento de notas, faltas e ausências justificadas, por disciplina e bimestre.
- Escolha Bimestre, Ano e Disciplina (são 11 — aparece "Disciplina X de 11" no topo).
- Edite o Título de cada uma das 10 avaliações no cabeçalho (ex.: "Prova 1", "Trabalho", "Seminário").
- Preencha as notas por aluno (Aval. 1 a 10), Faltas e Aus. Just.
- A Média é calculada automaticamente por aluno.
- Alimenta a Tarjeta e o Boletim.

### 8. Ocorrências
Registro de imprevistos, questões disciplinares, pedagógicas, de saúde ou elogios.
- Escolha o aluno.
- Preencha Data, Tipo (Disciplinar, Pedagógica, Saúde, Elogio, Outro) e Descrição.
- Histórico por aluno, com botões Editar e Excluir.

### 9. Boletim
Visão final do aluno, no modelo oficial com brasão de marca d'água.
- Escolha o aluno.
- Clique em **Puxar dados das Avaliações** para trazer notas e faltas das 11 disciplinas nos 4 bimestres.
- Também é possível editar qualquer célula manualmente.
- Cálculo automático:
  - **NF** = média dos bimestres preenchidos;
  - **SIT** = **A** (Aprovado, NF ≥ 6) ou **R** (Reprovado, NF < 6).
- Preencha Observações e a Data da assinatura do responsável.

---

## 🔄 Mapa de ligação entre as abas

- **Professores** → sugestões do campo Professor(a) na Capa
- **Chamada / Alunos** → alimenta Frequência, Tarjeta, Avaliações, Ocorrências e Boletim
- **Capa / Identificação** → Série/Turma/Período do Boletim e cabeçalho da Tarjeta
- **Avaliações** → fornece médias e faltas para Tarjeta e Boletim
- **Ocorrências** → vinculada ao aluno escolhido, independente das demais

### Fluxo recomendado no início do ano
1. Cadastrar professores (aba **Professores**).
2. Cadastrar alunos reais (aba **Chamada / Alunos**).
3. Identificar turma e professor (aba **Capa**).
4. Durante o bimestre: usar **Frequência**, **Conteúdo Programático**, **Avaliações** e **Ocorrências**.
5. No fechamento do bimestre: usar **Tarjeta** e **Boletim**.

---

## 🛠️ Tecnologias e comandos úteis (para manutenção)

- React + Vite
- Armazenamento atual: `localStorage`
- Deploy: Vercel
- Código: GitHub

### Rodar localmente
```bash
cd C:\Users\EvanildoLeal\diario-classe
npm run dev