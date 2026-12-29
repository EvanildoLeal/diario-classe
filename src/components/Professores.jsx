import { useState, useEffect } from "react";
import { collection, getDocs, doc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function Professores({ usuario }) {
  const [professores, setProfessores] = useState([]);
  const [novoNome, setNovoNome] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [editandoNome, setEditandoNome] = useState("");
  const [editandoEmail, setEditandoEmail] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    const snap = await getDocs(collection(db, "usuarios"));
    const lista = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(u => u.perfil === "professor");
    lista.sort((a, b) => (a.nome || "").localeCompare(b.nome || ""));
    setProfessores(lista);
    setCarregando(false);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function adicionar() {
    const nome = novoNome.trim();
    const email = novoEmail.trim().toLowerCase();
    if (!nome || !email) {
      alert("Preencha nome e e-mail da professora.");
      return;
    }

    const id = email.replace(/[^a-z0-9]/g, "_");

    await setDoc(doc(db, "usuarios", id), {
      nome,
      email,
      perfil: "professor",
    });

    setNovoNome("");
    setNovoEmail("");
    await carregar();
  }

  function iniciarEdicao(p) {
    setEditandoId(p.id);
    setEditandoNome(p.nome || "");
    setEditandoEmail(p.email || "");
  }

  async function salvarEdicao(id) {
    const nome = editandoNome.trim();
    const email = editandoEmail.trim().toLowerCase();
    if (!nome || !email) return;

    await setDoc(
      doc(db, "usuarios", id),
      { nome, email, perfil: "professor" },
      { merge: true }
    );

    setEditandoId(null);
    await carregar();
  }

  async function excluir(id) {
    if (!window.confirm("Excluir esta professora do cadastro?")) return;
    await deleteDoc(doc(db, "usuarios", id));
    await carregar();
  }

  if (!usuario) return null;

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>CADASTRO DE PROFESSORES(AS)</h2>
        <span style={styles.contador}>{professores.length} professora(s)</span>
      </div>

      <div style={styles.barra}>
        <input
          style={styles.input}
          placeholder="Nome da Irmã / professora..."
          value={novoNome}
          onChange={e => setNovoNome(e.target.value)}
        />
        <input
          style={styles.input}
          placeholder="E-mail (o mesmo criado no Firebase Auth)..."
          value={novoEmail}
          onChange={e => setNovoEmail(e.target.value)}
        />
        <button style={styles.botaoAdd} onClick={adicionar}>+ Adicionar</button>
      </div>

      <div style={styles.dica}>
        💡 Antes de cadastrar aqui, crie o login dela no Firebase Console:
        <b> Authentication → Usuários → Adicionar usuário</b> (use o mesmo e-mail acima).
      </div>

      {carregando ? (
        <div style={{ padding: 24, textAlign: "center", color: "#6b7280" }}>Carregando...</div>
      ) : (
        <table style={styles.tabela}>
          <thead>
            <tr>
              <th style={styles.thNum}>Nº</th>
              <th style={styles.thNome}>Nome</th>
              <th style={styles.thEmail}>E-mail</th>
              <th style={styles.thAcoes}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {professores.length === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", padding: 20, color: "#6b7280" }}>
                  Nenhuma professora cadastrada ainda.
                </td>
              </tr>
            )}
            {professores.map((p, i) => (
              <tr key={p.id} style={styles.tr}>
                <td style={styles.tdNum}>{String(i + 1).padStart(2, "0")}</td>
                <td style={styles.tdNome}>
                  {editandoId === p.id ? (
                    <input
                      style={styles.inputEdit}
                      value={editandoNome}
                      onChange={e => setEditandoNome(e.target.value)}
                      autoFocus
                    />
                  ) : (
                    p.nome
                  )}
                </td>
                <td style={styles.tdEmail}>
                  {editandoId === p.id ? (
                    <input
                      style={styles.inputEdit}
                      value={editandoEmail}
                      onChange={e => setEditandoEmail(e.target.value)}
                    />
                  ) : (
                    p.email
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
      )}
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 820, margin: "24px auto 0", background: "#fff", border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden", fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)" },
  header: { background: "#5a1826", color: "#fff", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  titulo: { margin: 0, fontSize: 16, letterSpacing: 1, color: "#ffffff" },
  contador: { fontSize: 13, background: "#3d0f19", padding: "4px 10px", borderRadius: 12 },
  barra: { display: "flex", gap: 8, padding: "14px 20px", background: "#fafafa", borderBottom: "1px solid #e5e7eb", flexWrap: "wrap" },
  input: { flex: 1, minWidth: 180, padding: "9px 12px", fontSize: 14, border: "1px solid #d1d5db", borderRadius: 6 },
  botaoAdd: { padding: "9px 16px", background: "#5a1826", color: "#fff", border: "none", borderRadius: 6, fontWeight: "bold", cursor: "pointer" },
  dica: { background: "#fef3c7", color: "#78350f", padding: "8px 20px", fontSize: 12, borderBottom: "1px solid #fde68a" },
  tabela: { width: "100%", borderCollapse: "collapse" },
  thNum: { width: 40, padding: "10px 8px", background: "#f3f4f6", color: "#374151", fontSize: 13, borderBottom: "2px solid #d1d5db" },
  thNome: { textAlign: "left", padding: "10px 8px", background: "#f3f4f6", color: "#374151", fontSize: 13, borderBottom: "2px solid #d1d5db" },
  thEmail: { textAlign: "left", padding: "10px 8px", background: "#f3f4f6", color: "#374151", fontSize: 13, borderBottom: "2px solid #d1d5db" },
  thAcoes: { width: 170, padding: "10px 8px", background: "#f3f4f6", color: "#374151", fontSize: 13, borderBottom: "2px solid #d1d5db" },
  tr: { borderBottom: "1px solid #e5e7eb" },
  tdNum: { textAlign: "center", padding: "8px", fontSize: 14, fontWeight: "bold", color: "#5a1826" },
  tdNome: { padding: "8px", fontSize: 14, color: "#111827" },
  tdEmail: { padding: "8px", fontSize: 13, color: "#374151" },
  tdAcoes: { padding: "8px", textAlign: "center", whiteSpace: "nowrap" },
  inputEdit: { width: "100%", padding: "6px 8px", fontSize: 13, border: "1px solid #5a1826", borderRadius: 4, boxSizing: "border-box" },
  btnEditar: { padding: "5px 10px", marginRight: 6, background: "#e5e7eb", color: "#374151", border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer" },
  btnExcluir: { padding: "5px 10px", background: "#fee2e2", color: "#b91c1c", border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer" },
  btnSalvar: { padding: "5px 10px", marginRight: 6, background: "#15803d", color: "#fff", border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer" },
  btnCancelar: { padding: "5px 10px", background: "#e5e7eb", color: "#374151", border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer" },
};