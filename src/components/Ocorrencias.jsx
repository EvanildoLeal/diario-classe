import { useState, useEffect } from "react";
import { carregarAlunos, salvarDocTurma, carregarDocTurma } from "../firestore";

export default function Ocorrencias({ turma }) {
  const [alunos, setAlunos] = useState([]);
  const [alunoId, setAlunoId] = useState("");
  const [ocorrencias, setOcorrencias] = useState([]);
  const [data, setData] = useState("");
  const [tipo, setTipo] = useState("Disciplinar");
  const [descricao, setDescricao] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const turmaId = turma?.id;

  useEffect(() => {
    if (!turmaId) return;
    carregarAlunos(turmaId).then(lista => {
      setAlunos(lista);
      if (lista.length > 0) setAlunoId(lista[0].id);
    });
  }, [turmaId]);

  useEffect(() => {
    if (!turmaId) return;
    setCarregando(true);
    carregarDocTurma(turmaId, "ocorrencias", "todas").then(doc => {
      setOcorrencias(doc?.lista || []);
      setCarregando(false);
    });
  }, [turmaId]);

  async function persistir(lista) {
    if (!turmaId) return;
    await salvarDocTurma(turmaId, "ocorrencias", "todas", { lista });
  }

  const alunoAtual = alunos.find(a => String(a.id) === String(alunoId));

  function adicionarOuEditar() {
    if (!descricao.trim() || !data) {
      alert("Preencha a data e a descrição da ocorrência.");
      return;
    }

    let lista;
    if (editandoId) {
      lista = ocorrencias.map(item =>
        item.id === editandoId ? { ...item, data, tipo, descricao } : item
      );
      setEditandoId(null);
    } else {
      const nova = {
        id: Date.now(),
        alunoId: alunoAtual?.id,
        alunoNome: alunoAtual?.nome || "",
        numero: alunoAtual?.numero || "",
        data,
        tipo,
        descricao,
        criadoEm: new Date().toLocaleString("pt-BR"),
      };
      lista = [nova, ...ocorrencias];
    }

    setOcorrencias(lista);
    persistir(lista);
    setData("");
    setTipo("Disciplinar");
    setDescricao("");
  }

  function editar(item) {
    setAlunoId(item.alunoId);
    setData(item.data);
    setTipo(item.tipo);
    setDescricao(item.descricao);
    setEditandoId(item.id);
  }

  function excluir(id) {
    if (!window.confirm("Excluir esta ocorrência?")) return;
    const lista = ocorrencias.filter(o => o.id !== id);
    setOcorrencias(lista);
    persistir(lista);
  }

  if (!turmaId) {
    return (
      <div style={styles.aviso}>
        Nenhuma turma selecionada. Vá na aba <b>Capa</b> e salve a identificação primeiro.
      </div>
    );
  }

  const filtradas = ocorrencias.filter(o => String(o.alunoId) === String(alunoId));

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>OCORRÊNCIAS DO ALUNO</h2>
        <span style={styles.contador}>{filtradas.length} registro(s)</span>
      </div>

      <div style={styles.filtros}>
        <label style={styles.filtroLabel}>
          Aluno:
          <select value={alunoId} onChange={e => setAlunoId(e.target.value)} style={styles.selectAluno}>
            {alunos.map(a => (
              <option key={a.id} value={a.id}>
                {String(a.numero).padStart(2, "0")} — {a.nome}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div style={styles.form}>
        <div style={styles.formLinha}>
          <label style={styles.label}>Data:</label>
          <input type="date" value={data} onChange={e => setData(e.target.value)} style={styles.inputData} />
          <label style={styles.label}>Tipo:</label>
          <select value={tipo} onChange={e => setTipo(e.target.value)} style={styles.selectTipo}>
            <option>Disciplinar</option>
            <option>Pedagógica</option>
            <option>Saúde / Imprevisto</option>
            <option>Elogio / Destaque</option>
            <option>Outro</option>
          </select>
        </div>

        <textarea
          rows={4}
          placeholder="Descreva o ocorrido com o aluno(a)..."
          value={descricao}
          onChange={e => setDescricao(e.target.value)}
          style={styles.textarea}
        />

        <button style={styles.btnSalvar} onClick={adicionarOuEditar}>
          {editandoId ? "SALVAR ALTERAÇÃO" : "REGISTRAR OCORRÊNCIA"}
        </button>

        {editandoId && (
          <button
            style={styles.btnCancelar}
            onClick={() => {
              setEditandoId(null);
              setData("");
              setTipo("Disciplinar");
              setDescricao("");
            }}
          >
            CANCELAR EDIÇÃO
          </button>
        )}
      </div>

      {carregando ? (
        <div style={{ padding: 24, textAlign: "center", color: "#6b7280" }}>Carregando...</div>
      ) : (
        <div style={styles.lista}>
          {filtradas.length === 0 && (
            <p style={styles.vazio}>Nenhuma ocorrência registrada para este aluno.</p>
          )}
          {filtradas.map(o => (
            <div key={o.id} style={styles.card}>
              <div style={styles.cardTopo}>
                <strong>{new Date(o.data + "T12:00:00").toLocaleDateString("pt-BR")}</strong>
                <span style={styles.tag}>{o.tipo}</span>
                <div style={styles.acoes}>
                  <button style={styles.btnEditar} onClick={() => editar(o)}>Editar</button>
                  <button style={styles.btnExcluir} onClick={() => excluir(o.id)}>Excluir</button>
                </div>
              </div>
              <p style={styles.cardTexto}>{o.descricao}</p>
              <small style={styles.cardRodape}>Registrado em: {o.criadoEm}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 900, margin: "24px auto 0", background: "#fff", border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden", fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)" },
  aviso: { maxWidth: 720, margin: "24px auto 0", padding: 24, background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 10, color: "#78350f", textAlign: "center", fontFamily: "Arial, sans-serif", fontSize: 14 },
  header: { background: "#5a1826", color: "#fff", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  titulo: { margin: 0, fontSize: 16, letterSpacing: 1, color: "#fff" },
  contador: { fontSize: 13, background: "#3d0f19", padding: "4px 10px", borderRadius: 12 },
  filtros: { padding: "12px 20px", background: "#fafafa", borderBottom: "1px solid #e5e7eb" },
  filtroLabel: { display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#374151" },
  selectAluno: { flex: 1, padding: "8px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#fff", fontSize: 14 },
  form: { padding: "16px 20px", background: "#fff", borderBottom: "1px solid #e5e7eb" },
  formLinha: { display: "flex", gap: 10, alignItems: "center", marginBottom: 10, flexWrap: "wrap" },
  label: { fontSize: 13, color: "#374151", fontWeight: "bold" },
  inputData: { padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db" },
  selectTipo: { padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#fff" },
  textarea: { width: "100%", padding: "10px", borderRadius: 6, border: "1px solid #d1d5db", fontSize: 14, boxSizing: "border-box", resize: "vertical", fontFamily: "Arial, sans-serif" },
  btnSalvar: { marginTop: 10, padding: "10px 16px", background: "#5a1826", color: "#fff", border: "none", borderRadius: 6, fontWeight: "bold", cursor: "pointer" },
  btnCancelar: { marginTop: 10, marginLeft: 10, padding: "10px 16px", background: "#e5e7eb", color: "#374151", border: "none", borderRadius: 6, cursor: "pointer" },
  lista: { padding: "16px 20px", background: "#f9fafb", minHeight: 120 },
  vazio: { color: "#6b7280", fontSize: 14, textAlign: "center" },
  card: { background: "#fff", border: "1px solid #d1d5db", borderRadius: 8, padding: 12, marginBottom: 12, boxShadow: "0 1px 3px rgba(0,0,0,.05)" },
  cardTopo: { display: "flex", alignItems: "center", gap: 10, marginBottom: 6 },
  tag: { background: "#fde68a", color: "#78350f", fontSize: 11, padding: "2px 8px", borderRadius: 10, fontWeight: "bold" },
  acoes: { marginLeft: "auto", display: "flex", gap: 6 },
  btnEditar: { padding: "4px 8px", background: "#e5e7eb", color: "#374151", border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer" },
  btnExcluir: { padding: "4px 8px", background: "#fee2e2", color: "#b91c1c", border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer" },
  cardTexto: { margin: "6px 0", fontSize: 14, color: "#111827", whiteSpace: "pre-wrap" },
  cardRodape: { color: "#6b7280", fontSize: 11 },
};