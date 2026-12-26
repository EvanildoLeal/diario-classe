import { useState, useEffect } from "react";

export default function Tarjeta() {
  const alunos = JSON.parse(
    localStorage.getItem("chamada_alunos") ||
    JSON.stringify(
      Array.from({ length: 28 }, (_, i) => ({
        id: i + 1,
        numero: i + 1,
        nome: `Aluno ${String(i + 1).padStart(2, "0")}`,
      }))
    )
  );

  const chave = "tarjeta_dados";
  const [dados, setDados] = useState(() => {
    const salvo = localStorage.getItem(chave);
    return salvo ? JSON.parse(salvo) : {
      ano: 2026,
      bimestre: "1",
      classe: "20227",
      t: "", e: "", a: "", t2: "", compCur: "",
      linhas: {},
    };
  });

  useEffect(() => {
    localStorage.setItem(chave, JSON.stringify(dados));
  }, [dados]);

  function setCampo(k, v) {
    setDados(d => ({ ...d, [k]: v }));
  }

  function setLinha(alunoId, campo, valor) {
    setDados(d => ({
      ...d,
      linhas: {
        ...d.linhas,
        [alunoId]: {
          ...(d.linhas[alunoId] || { m: 0, f: 0, ac: 0 }),
          [campo]: valor,
        },
      },
    }));
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>TARJETA — RESUMO BIMESTRAL</h2>
      </div>

      {/* Campos de identificação da tarjeta */}
      <div style={styles.topo}>
        <div style={styles.quadro}>
          <label style={styles.quadroLabel}>ANO</label>
          <input type="number" value={dados.ano} onChange={e => setCampo("ano", e.target.value)} style={styles.quadroInput} />
        </div>
        <div style={styles.quadro}>
          <label style={styles.quadroLabel}>BIM.</label>
          <select value={dados.bimestre} onChange={e => setCampo("bimestre", e.target.value)} style={styles.quadroInput}>
            {["1", "2", "3", "4"].map(b => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div style={styles.quadro}>
          <label style={styles.quadroLabel}>CLASSE</label>
          <input value={dados.classe} onChange={e => setCampo("classe", e.target.value)} style={styles.quadroInput} />
        </div>
        <div style={styles.quadro}>
          <label style={styles.quadroLabel}>T</label>
          <input value={dados.t} onChange={e => setCampo("t", e.target.value)} style={styles.quadroInput} />
        </div>
        <div style={styles.quadro}>
          <label style={styles.quadroLabel}>E</label>
          <input value={dados.e} onChange={e => setCampo("e", e.target.value)} style={styles.quadroInput} />
        </div>
        <div style={styles.quadro}>
          <label style={styles.quadroLabel}>A</label>
          <input value={dados.a} onChange={e => setCampo("a", e.target.value)} style={styles.quadroInput} />
        </div>
        <div style={styles.quadro}>
          <label style={styles.quadroLabel}>T</label>
          <input value={dados.t2} onChange={e => setCampo("t2", e.target.value)} style={styles.quadroInput} />
        </div>
        <div style={styles.quadro}>
          <label style={styles.quadroLabel}>COMP. CUR.</label>
          <input value={dados.compCur} onChange={e => setCampo("compCur", e.target.value)} style={styles.quadroInput} />
        </div>
      </div>

      {/* Tabela Nº | M | F | AC */}
      <table style={styles.tabela}>
        <thead>
          <tr>
            <th style={styles.th}>Nº</th>
            <th style={styles.th}>M</th>
            <th style={styles.th}>F</th>
            <th style={styles.th}>AC</th>
          </tr>
        </thead>
        <tbody>
          {alunos.map(aluno => {
            const l = dados.linhas[aluno.id] || { m: "", f: "", ac: "" };
            return (
              <tr key={aluno.id}>
                <td style={styles.tdNum}>{String(aluno.numero).padStart(2, "0")}</td>
                <td style={styles.tdInput}><input value={l.m} onChange={e => setLinha(aluno.id, "m", e.target.value)} style={styles.celInput} /></td>
                <td style={styles.tdInput}><input value={l.f} onChange={e => setLinha(aluno.id, "f", e.target.value)} style={styles.celInput} /></td>
                <td style={styles.tdInput}><input value={l.ac} onChange={e => setLinha(aluno.id, "ac", e.target.value)} style={styles.celInput} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: 420, margin: "24px auto 0", background: "#fff",
    border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden",
    fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)",
  },
  header: { background: "#5a1826", color: "#fff", padding: "12px 16px" },
  titulo: { margin: 0, fontSize: 14, letterSpacing: 1, color: "#fff", textAlign: "center" },
  topo: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: 10, background: "#fafafa" },
  quadro: { display: "flex", flexDirection: "column", border: "1px solid #d1d5db", borderRadius: 4, background: "#fff", padding: 4 },
  quadroLabel: { fontSize: 10, color: "#6b7280", fontWeight: "bold" },
  quadroInput: { border: "none", outline: "none", fontSize: 14, padding: 2, fontWeight: "bold", color: "#111827" },
  tabela: { width: "100%", borderCollapse: "collapse" },
  th: { background: "#f3f4f6", color: "#374151", fontSize: 12, padding: "6px 4px", border: "1px solid #d1d5db", width: "25%" },
  tdNum: { textAlign: "center", fontWeight: "bold", color: "#5a1826", border: "1px solid #d1d5db", padding: "4px" },
  tdInput: { border: "1px solid #d1d5db", padding: 0 },
  celInput: { width: "100%", border: "none", outline: "none", textAlign: "center", padding: "6px 2px", fontSize: 13, boxSizing: "border-box" },
};