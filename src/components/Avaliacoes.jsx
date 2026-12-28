import { useState, useEffect } from "react";

const DISCIPLINAS = [
  "Língua Portuguesa",
  "Matemática",
  "História",
  "Ciências",
  "Geografia",
  "Ens. Religioso",
  "Ens. Musical",
  "Inglês",
  "Latim",
  "Artes",
  "Ed. Física",
];

export default function Avaliacoes() {
  const [bimestre, setBimestre] = useState("1");
  const [ano, setAno] = useState(2026);
  const [disciplina, setDisciplina] = useState(DISCIPLINAS[0]);

  const alunosSalvos = JSON.parse(
    localStorage.getItem("chamada_alunos") || "[]"
  );

  const alunos = alunosSalvos.length > 0
    ? alunosSalvos
    : Array.from({ length: 30 }, (_, i) => ({
        id: i + 1,
        numero: i + 1,
        nome: `Aluno ${String(i + 1).padStart(2, "0")}`,
      }));

  const chave = `avaliacoes_${ano}_bim${bimestre}_${disciplina}`;

  const [dados, setDados] = useState(() => {
    const salvo = localStorage.getItem(chave);
    return salvo
      ? JSON.parse(salvo)
      : {
          titulos: Array(10).fill(""),
          notas: {},
          faltas: {},
          justificadas: {},
        };
  });

  useEffect(() => {
    const salvo = localStorage.getItem(chave);
    if (salvo) {
      setDados(JSON.parse(salvo));
    } else {
      setDados({
        titulos: Array(10).fill(""),
        notas: {},
        faltas: {},
        justificadas: {},
      });
    }
  }, [chave]);

  useEffect(() => {
    localStorage.setItem(chave, JSON.stringify(dados));
  }, [dados, chave]);

  function setTitulo(idx, valor) {
    setDados(d => {
      const titulos = [...d.titulos];
      titulos[idx] = valor;
      return { ...d, titulos };
    });
  }

  function setNota(alunoId, idx, valor) {
    if (valor !== "" && isNaN(Number(valor))) return;
    setDados(d => {
      const atuais = d.notas[alunoId] ? [...d.notas[alunoId]] : Array(10).fill("");
      atuais[idx] = valor;
      return { ...d, notas: { ...d.notas, [alunoId]: atuais } };
    });
  }

  function setFalta(alunoId, campo, valor) {
    if (valor !== "" && isNaN(Number(valor))) return;
    setDados(d => ({ ...d, [campo]: { ...d[campo], [alunoId]: valor } }));
  }

  function calcularMedia(alunoId) {
    const notas = (dados.notas[alunoId] || []).filter(
      n => n !== "" && n !== undefined && n !== null
    );
    if (notas.length === 0) return "—";
    const soma = notas.reduce((acc, n) => acc + Number(n), 0);
    return (soma / notas.length).toFixed(1);
  }

  // Pula para o próximo aluno da mesma coluna ao apertar Enter
  function pularProximo(alunoIndex, coluna) {
    const proximoIndex = alunoIndex + 1;
    if (proximoIndex >= alunos.length) return;
    const proximoId = alunos[proximoIndex].id;
    const seletor = `input[data-aluno="${proximoId}"][data-col="${coluna}"]`;
    const proximoInput = document.querySelector(seletor);
    if (proximoInput) proximoInput.focus();
  }

  const indiceDisciplina = DISCIPLINAS.indexOf(disciplina) + 1;

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>
          AVALIAÇÕES — {disciplina.toUpperCase()}
        </h2>
        <span style={styles.contador}>
          Disciplina {indiceDisciplina} de {DISCIPLINAS.length} • {alunos.length} aluno(s)
        </span>
      </div>

      <div style={styles.filtros}>
        <label style={styles.filtroLabel}>
          Bimestre:
          <select value={bimestre} onChange={e => setBimestre(e.target.value)} style={styles.select}>
            <option value="1">1º Bimestre</option>
            <option value="2">2º Bimestre</option>
            <option value="3">3º Bimestre</option>
            <option value="4">4º Bimestre</option>
          </select>
        </label>

        <label style={styles.filtroLabel}>
          Ano:
          <input type="number" value={ano} onChange={e => setAno(Number(e.target.value))} style={styles.inputAno} />
        </label>

        <label style={styles.filtroLabel}>
          Disciplina ({indiceDisciplina}/{DISCIPLINAS.length}):
          <select
            value={disciplina}
            onChange={e => setDisciplina(e.target.value)}
            style={styles.selectDisciplina}
          >
            {DISCIPLINAS.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>
      </div>

      <div style={styles.dica}>
        💡 Digite a nota e aperte <b>Enter</b> para pular para o próximo aluno da mesma coluna (funciona em Avaliações, Faltas e Aus. Just.).
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={styles.tabela}>
          <thead>
            <tr>
              <th style={styles.thNum}>Nº</th>
              <th style={styles.thNome}>Nome do Aluno</th>
              {Array.from({ length: 10 }, (_, i) => i).map(i => (
                <th key={i} style={styles.thAv}>
                  <div style={styles.avLabel}>Aval. {i + 1}</div>
                  <textarea
                    rows={2}
                    style={styles.avTitulo}
                    placeholder={`Título ${i + 1}`}
                    value={dados.titulos[i] || ""}
                    onChange={e => setTitulo(i, e.target.value)}
                  />
                </th>
              ))}
              <th style={styles.thFalta}>Faltas</th>
              <th style={styles.thFalta}>Aus. Just.</th>
              <th style={styles.thMedia}>Média</th>
            </tr>
          </thead>
          <tbody>
            {alunos.map((aluno, alunoIndex) => {
              const notasAluno = dados.notas[aluno.id] || Array(10).fill("");
              return (
                <tr key={aluno.id} style={styles.tr}>
                  <td style={styles.tdNum}>{String(aluno.numero).padStart(2, "0")}</td>
                  <td style={styles.tdNome}>{aluno.nome}</td>

                  {Array.from({ length: 10 }, (_, i) => (
                    <td key={i} style={styles.tdNota}>
                      <input
                        style={styles.inputNota}
                        type="text"
                        inputMode="decimal"
                        placeholder="—"
                        value={notasAluno[i] ?? ""}
                        data-aluno={aluno.id}
                        data-col={i}
                        onChange={e => setNota(aluno.id, i, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            pularProximo(alunoIndex, i);
                          }
                        }}
                      />
                    </td>
                  ))}

                  <td style={styles.tdFalta}>
                    <input
                      style={styles.inputFalta}
                      type="number"
                      min={0}
                      value={dados.faltas[aluno.id] ?? ""}
                      data-aluno={aluno.id}
                      data-col={10}
                      onChange={e => setFalta(aluno.id, "faltas", e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          pularProximo(alunoIndex, 10);
                        }
                      }}
                    />
                  </td>

                  <td style={styles.tdFalta}>
                    <input
                      style={styles.inputFalta}
                      type="number"
                      min={0}
                      value={dados.justificadas[aluno.id] ?? ""}
                      data-aluno={aluno.id}
                      data-col={11}
                      onChange={e => setFalta(aluno.id, "justificadas", e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          pularProximo(alunoIndex, 11);
                        }
                      }}
                    />
                  </td>

                  <td style={styles.tdMedia}>{calcularMedia(aluno.id)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={styles.footer}>
        <span>Bimestre {bimestre} — {ano} — {disciplina}</span>
        <span>Use o seletor de Disciplina para percorrer as {DISCIPLINAS.length} matérias.</span>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: 1200, margin: "24px auto 0", background: "#fff",
    border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden",
    fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)",
  },
  header: {
    background: "#5a1826", color: "#fff", padding: "14px 20px",
    display: "flex", justifyContent: "space-between", alignItems: "center",
    borderBottom: "4px solid #3d0f19",
  },
  titulo: { margin: 0, fontSize: 16, letterSpacing: 1, color: "#ffffff" },
  contador: { fontSize: 12, background: "#3d0f19", padding: "4px 10px", borderRadius: 12 },
  filtros: {
    display: "flex", gap: 16, padding: "12px 20px",
    background: "#fafafa", borderBottom: "1px solid #e5e7eb", flexWrap: "wrap", alignItems: "center",
  },
  filtroLabel: { display: "flex", alignItems: "center", gap: 6, fontSize: 14, color: "#374151" },
  select: { padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#fff" },
  selectDisciplina: {
    padding: "6px 10px", borderRadius: 6, border: "2px solid #5a1826",
    background: "#fff", fontWeight: "bold", color: "#5a1826", fontSize: 14,
  },
  inputAno: { width: 90, padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db" },
  dica: {
    background: "#fef3c7", color: "#78350f", padding: "8px 20px",
    fontSize: 13, borderBottom: "1px solid #fde68a",
  },
  tabela: { width: "100%", borderCollapse: "collapse", fontSize: 12 },
  thNum: { width: 36, padding: "8px 4px", background: "#f3f4f6", color: "#374151", borderBottom: "2px solid #d1d5db" },
  thNome: { textAlign: "left", padding: "8px", background: "#f3f4f6", color: "#374151", borderBottom: "2px solid #d1d5db", minWidth: 160 },
  thAv: {
    width: 82, minWidth: 82, padding: "6px 4px", background: "#f3f4f6", color: "#374151",
    borderBottom: "2px solid #d1d5db", borderLeft: "1px solid #e5e7eb", verticalAlign: "top",
  },
  avLabel: { fontSize: 10, color: "#6b7280", marginBottom: 4, textAlign: "center" },
  avTitulo: {
    width: "100%", fontSize: 11, padding: "4px", border: "1px solid #d1d5db",
    borderRadius: 4, textAlign: "center", boxSizing: "border-box", background: "#fff",
    resize: "vertical", fontFamily: "Arial, sans-serif", lineHeight: 1.2,
  },
  thFalta: { width: 54, padding: "8px 2px", background: "#e5e7eb", color: "#374151", borderBottom: "2px solid #d1d5db", fontSize: 11 },
  thMedia: { width: 56, padding: "8px 2px", background: "#e5e7eb", color: "#374151", borderBottom: "2px solid #d1d5db", fontSize: 11 },
  tr: { borderBottom: "1px solid #e5e7eb" },
  tdNum: { textAlign: "center", padding: "6px 4px", fontWeight: "bold", color: "#5a1826" },
  tdNome: { padding: "6px 8px", color: "#111827", whiteSpace: "nowrap" },
  tdNota: { borderLeft: "1px solid #e5e7eb", padding: 0 },
  inputNota: {
    width: "100%", padding: "6px 2px", textAlign: "center", border: "none",
    outline: "none", fontSize: 12, boxSizing: "border-box", background: "transparent",
  },
  tdFalta: { borderLeft: "1px solid #e5e7eb", padding: 0, background: "#f9fafb" },
  inputFalta: {
    width: "100%", padding: "6px 2px", textAlign: "center", border: "none",
    outline: "none", fontSize: 12, boxSizing: "border-box", background: "transparent",
  },
  tdMedia: {
    textAlign: "center", fontWeight: "bold", color: "#15803d",
    background: "#f0fdf4", borderLeft: "1px solid #e5e7eb",
  },
  footer: {
    display: "flex", justifyContent: "space-between", padding: "10px 20px",
    background: "#f3f4f6", color: "#6b7280", fontSize: 12,
    borderTop: "1px solid #d1d5db", flexWrap: "wrap", gap: 8,
  },
};