import { useState, useEffect } from "react";

const ALUNOS_INICIAIS = [
  "Ana Clara Souza", "Arthur Oliveira", "Beatriz Lima", "Bernardo Costa",
  "Camila Ferreira", "Daniel Santos", "Eduarda Almeida", "Enzo Martins",
  "Fernanda Rodrigues", "Gabriel Pereira", "Helena Carvalho", "Ícaro Nunes",
  "Isabela Gomes", "João Pedro Rocha", "Júlia Mendes", "Kevin Moreira",
  "Larissa Teixeira", "Lucas Barbosa", "Maria Eduarda Dias", "Matheus Silva",
  "Nathália Ribeiro", "Pedro Henrique Alves", "Rafaela Castro", "Samuel Cardoso",
  "Sophia Correia", "Thiago Pires", "Valentina Nogueira", "Vinícius Ramos",
  "Yasmin Duarte", "Zoe Marques",
];

export default function Chamada() {
  const [alunos, setAlunos] = useState(() => {
    const salvo = localStorage.getItem("chamada_alunos");
    if (salvo) return JSON.parse(salvo);
    return ALUNOS_INICIAIS.map((nome, i) => ({
      id: Date.now() + i,
      numero: i + 1,
      nome,
    }));
  });

  const [novoNome, setNovoNome] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [editandoTexto, setEditandoTexto] = useState("");

  useEffect(() => {
    localStorage.setItem("chamada_alunos", JSON.stringify(alunos));
  }, [alunos]);

  function adicionar() {
    const nome = novoNome.trim();
    if (!nome) return;
    const proximoNumero = alunos.length > 0
      ? Math.max(...alunos.map(a => a.numero)) + 1
      : 1;
    setAlunos([...alunos, { id: Date.now(), numero: proximoNumero, nome }]);
    setNovoNome("");
  }

  function excluir(id) {
    if (!window.confirm("Excluir este aluno?")) return;
    const restantes = alunos.filter(a => a.id !== id);
    // renumera automaticamente
    const renumerados = restantes.map((a, i) => ({ ...a, numero: i + 1 }));
    setAlunos(renumerados);
  }

  function iniciarEdicao(aluno) {
    setEditandoId(aluno.id);
    setEditandoTexto(aluno.nome);
  }

  function salvarEdicao(id) {
    const texto = editandoTexto.trim();
    if (!texto) return;
    setAlunos(alunos.map(a => (a.id === id ? { ...a, nome: texto } : a)));
    setEditandoId(null);
    setEditandoTexto("");
  }

  function restaurarExemplo() {
    if (!window.confirm("Restaurar a lista de exemplo? Os dados atuais serão substituídos.")) return;
    setAlunos(ALUNOS_INICIAIS.map((nome, i) => ({
      id: Date.now() + i,
      numero: i + 1,
      nome,
    })));
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>RELAÇÃO DE ALUNOS / CHAMADA</h2>
        <span style={styles.contador}>{alunos.length} aluno(s)</span>
      </div>

      {/* Barra de adicionar */}
      <div style={styles.barra}>
        <input
          style={styles.input}
          placeholder="Digite o nome do novo aluno..."
          value={novoNome}
          onChange={e => setNovoNome(e.target.value)}
          onKeyDown={e => e.key === "Enter" && adicionar()}
        />
        <button style={styles.botaoAdd} onClick={adicionar}>+ Adicionar</button>
        <button style={styles.botaoRestaurar} onClick={restaurarExemplo}>
          Restaurar exemplo
        </button>
      </div>

      {/* Tabela */}
      <table style={styles.tabela}>
        <thead>
          <tr>
            <th style={styles.thNum}>Nº</th>
            <th style={styles.thNome}>Nome do Aluno</th>
            <th style={styles.thAcoes}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {alunos.map(aluno => (
            <tr key={aluno.id} style={styles.tr}>
              <td style={styles.tdNum}>{aluno.numero}</td>
              <td style={styles.tdNome}>
                {editandoId === aluno.id ? (
                  <input
                    style={styles.inputEdit}
                    value={editandoTexto}
                    onChange={e => setEditandoTexto(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && salvarEdicao(aluno.id)}
                    autoFocus
                  />
                ) : (
                  aluno.nome
                )}
              </td>
              <td style={styles.tdAcoes}>
                {editandoId === aluno.id ? (
                  <>
                    <button style={styles.btnSalvar} onClick={() => salvarEdicao(aluno.id)}>Salvar</button>
                    <button style={styles.btnCancelar} onClick={() => setEditandoId(null)}>Cancelar</button>
                  </>
                ) : (
                  <>
                    <button style={styles.btnEditar} onClick={() => iniciarEdicao(aluno)}>Editar</button>
                    <button style={styles.btnExcluir} onClick={() => excluir(aluno.id)}>Excluir</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: 720, margin: "24px auto 0", background: "#fff",
    border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden",
    fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)",
  },
  header: {
    background: "#5a1826", color: "#fff", padding: "14px 20px",
    display: "flex", justifyContent: "space-between", alignItems: "center",
  },
  titulo: { margin: 0, fontSize: 16, letterSpacing: 1, color: "#ffffff" },
  contador: { fontSize: 13, background: "#3d0f19", padding: "4px 10px", borderRadius: 12 },
  barra: {
    display: "flex", gap: 8, padding: "14px 20px",
    background: "#fafafa", borderBottom: "1px solid #e5e7eb", flexWrap: "wrap",
  },
  input: {
    flex: 1, minWidth: 220, padding: "9px 12px", fontSize: 14,
    border: "1px solid #d1d5db", borderRadius: 6,
  },
  botaoAdd: {
    padding: "9px 16px", background: "#5a1826", color: "#fff",
    border: "none", borderRadius: 6, fontWeight: "bold", cursor: "pointer",
  },
  botaoRestaurar: {
    padding: "9px 14px", background: "#e5e7eb", color: "#374151",
    border: "none", borderRadius: 6, cursor: "pointer",
  },
  tabela: { width: "100%", borderCollapse: "collapse" },
  thNum: { width: 50, padding: "10px 8px", background: "#f3f4f6", color: "#374151", fontSize: 13, borderBottom: "2px solid #d1d5db" },
  thNome: { textAlign: "left", padding: "10px 8px", background: "#f3f4f6", color: "#374151", fontSize: 13, borderBottom: "2px solid #d1d5db" },
  thAcoes: { width: 170, padding: "10px 8px", background: "#f3f4f6", color: "#374151", fontSize: 13, borderBottom: "2px solid #d1d5db" },
  tr: { borderBottom: "1px solid #e5e7eb" },
  tdNum: { textAlign: "center", padding: "8px", fontSize: 14, fontWeight: "bold", color: "#5a1826" },
  tdNome: { padding: "8px", fontSize: 14, color: "#111827" },
  tdAcoes: { padding: "8px", textAlign: "center", whiteSpace: "nowrap" },
  inputEdit: {
    width: "100%", padding: "6px 8px", fontSize: 14,
    border: "1px solid #5a1826", borderRadius: 4, boxSizing: "border-box",
  },
  btnEditar: {
    padding: "5px 10px", marginRight: 6, background: "#e5e7eb", color: "#374151",
    border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer",
  },
  btnExcluir: {
    padding: "5px 10px", background: "#fee2e2", color: "#b91c1c",
    border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer",
  },
  btnSalvar: {
    padding: "5px 10px", marginRight: 6, background: "#15803d", color: "#fff",
    border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer",
  },
  btnCancelar: {
    padding: "5px 10px", background: "#e5e7eb", color: "#374151",
    border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer",
  },
};