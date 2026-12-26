import { useState, useEffect } from "react";

const PROFESSORES_INICIAIS = [
  "Ir. Passionis",
  "Ir. Piedade",
  "Ir. Family",
];

export default function Professores() {
  const [professores, setProfessores] = useState(() => {
    const salvo = localStorage.getItem("lista_professores");
    if (salvo) return JSON.parse(salvo);
    return PROFESSORES_INICIAIS.map((nome, i) => ({ id: Date.now() + i, nome }));
  });

  const [novoNome, setNovoNome] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [editandoTexto, setEditandoTexto] = useState("");

  useEffect(() => {
    localStorage.setItem("lista_professores", JSON.stringify(professores));
  }, [professores]);

  function adicionar() {
    const nome = novoNome.trim();
    if (!nome) return;
    setProfessores([...professores, { id: Date.now(), nome }]);
    setNovoNome("");
  }

  function excluir(id) {
    if (!window.confirm("Excluir este professor(a)?")) return;
    setProfessores(professores.filter(p => p.id !== id));
  }

  function iniciarEdicao(p) {
    setEditandoId(p.id);
    setEditandoTexto(p.nome);
  }

  function salvarEdicao(id) {
    const texto = editandoTexto.trim();
    if (!texto) return;
    setProfessores(professores.map(p => (p.id === id ? { ...p, nome: texto } : p)));
    setEditandoId(null);
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>CADASTRO DE PROFESSORES(AS)</h2>
        <span style={styles.contador}>{professores.length} professor(a)(s)</span>
      </div>

      <div style={styles.barra}>
        <input
          style={styles.input}
          placeholder="Digite o nome da Irmã / professor(a)..."
          value={novoNome}
          onChange={e => setNovoNome(e.target.value)}
          onKeyDown={e => e.key === "Enter" && adicionar()}
        />
        <button style={styles.botaoAdd} onClick={adicionar}>+ Adicionar</button>
      </div>

      <table style={styles.tabela}>
        <thead>
          <tr>
            <th style={styles.thNum}>Nº</th>
            <th style={styles.thNome}>Nome do(a) Professor(a)</th>
            <th style={styles.thAcoes}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {professores.map((p, i) => (
            <tr key={p.id} style={styles.tr}>
              <td style={styles.tdNum}>{i + 1}</td>
              <td style={styles.tdNome}>
                {editandoId === p.id ? (
                  <input
                    style={styles.inputEdit}
                    value={editandoTexto}
                    onChange={e => setEditandoTexto(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && salvarEdicao(p.id)}
                    autoFocus
                  />
                ) : (
                  p.nome
                )}
              </td>
              <td style={styles.tdAcoes}>
                {editandoId === p.id ? (
                  <>
                    <button style={styles.btnSalvar} onClick={() => salvarEdicao(p.id)}>Salvar</button>
                    <button style={styles.btnCancelar} onClick={() => setEditandoId(null)}>Cancelar</button>
                  </>
                ) : (
                  <>
                    <button style={styles.btnEditar} onClick={() => iniciarEdicao(p)}>Editar</button>
                    <button style={styles.btnExcluir} onClick={() => excluir(p.id)}>Excluir</button>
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
    background: "#fafafa", borderBottom: "1px solid #e5e7eb",
  },
  input: {
    flex: 1, padding: "9px 12px", fontSize: 14,
    border: "1px solid #d1d5db", borderRadius: 6,
  },
  botaoAdd: {
    padding: "9px 16px", background: "#5a1826", color: "#fff",
    border: "none", borderRadius: 6, fontWeight: "bold", cursor: "pointer",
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