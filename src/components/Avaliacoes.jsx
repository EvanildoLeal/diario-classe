import { useState, useEffect, useRef } from "react";
import { carregarAlunos, salvarDocTurma, carregarDocTurma } from "../firestore";

const DISCIPLINAS = [
  "Língua Portuguesa", "Matemática", "História", "Ciências", "Geografia",
  "Ens. Religioso", "Ens. Musical", "Inglês", "Latim", "Artes", "Ed. Física",
];

export default function Avaliacoes({ turma }) {
  const [bimestre, setBimestre] = useState("1");
  const [ano, setAno] = useState(turma?.ano || 2026);
  const [disciplina, setDisciplina] = useState(turma?.disciplina || DISCIPLINAS[0]);
  const [alunos, setAlunos] = useState([]);
  const [dados, setDados] = useState({ titulos: Array(10).fill(""), notas: {}, faltas: {}, justificadas: {} });
  const [carregando, setCarregando] = useState(true);
  const [puxando, setPuxando] = useState(false);

  const turmaId = turma?.id;
  const docId = `${ano}_bim${bimestre}_${disciplina}`;
  const dadosRef = useRef(dados);
  dadosRef.current = dados;

  useEffect(() => {
    if (!turmaId) return;
    carregarAlunos(turmaId).then(setAlunos);
  }, [turmaId]);

  useEffect(() => {
    if (!turmaId) return;
    setCarregando(true);
    carregarDocTurma(turmaId, "avaliacoes", docId).then(doc => {
      const novo = doc
        ? { titulos: doc.titulos || Array(10).fill(""), notas: doc.notas || {}, faltas: doc.faltas || {}, justificadas: doc.justificadas || {} }
        : { titulos: Array(10).fill(""), notas: {}, faltas: {}, justificadas: {} };
      setDados(novo);
      dadosRef.current = novo;
      setCarregando(false);
    });
  }, [turmaId, docId]);

  async function persistir(novosDados) {
    if (!turmaId) return;
    await salvarDocTurma(turmaId, "avaliacoes", docId, {
      titulos: novosDados.titulos,
      notas: novosDados.notas,
      faltas: novosDados.faltas,
      justificadas: novosDados.justificadas,
    });
  }

  // 🔹 Puxa Faltas e Faltas Justificadas direto da aba Frequência
  async function puxarFaltasDaFrequencia() {
    if (!turmaId) return;
    setPuxando(true);
    try {
      const mesesDoBimestre = {
        "1": [1, 2, 3],
        "2": [4, 5, 6],
        "3": [7, 8, 9],
        "4": [10, 11, 12],
      }[bimestre] || [1, 2, 3];

      const contagemFaltas = {};
      const contagemJust = {};

      alunos.forEach(a => { contagemFaltas[a.id] = 0; contagemJust[a.id] = 0; });

      for (const m of mesesDoBimestre) {
        const freqDoc = await carregarDocTurma(turmaId, "frequencia", `${ano}_bim${bimestre}_mes${m}`);
        const marcacoes = freqDoc?.marcacoes || {};
        Object.entries(marcacoes).forEach(([chave, valor]) => {
          const [alunoId, dia] = chave.split("_");
          if (valor === "F") contagemFaltas[alunoId] = (contagemFaltas[alunoId] || 0) + 1;
          if (valor === "FJ") contagemJust[alunoId] = (contagemJust[alunoId] || 0) + 1;
        });
      }

      const novo = {
        ...dadosRef.current,
        faltas: contagemFaltas,
        justificadas: contagemJust,
      };
      setDados(novo);
      dadosRef.current = novo;
      await persistir(novo);
      alert("Faltas e faltas justificadas puxadas da Frequência!");
    } catch (err) {
      console.error(err);
      alert("Erro ao puxar faltas da Frequência.");
    } finally {
      setPuxando(false);
    }
  }

  function setTitulo(idx, valor) {
    const atual = dadosRef.current;
    const titulos = [...atual.titulos];
    titulos[idx] = valor;
    const novo = { ...atual, titulos };
    setDados(novo);
    dadosRef.current = novo;
    persistir(novo);
  }

  function setNota(alunoId, idx, valor) {
    if (valor !== "" && isNaN(Number(valor))) return;
    const atual = dadosRef.current;
    const atuais = atual.notas[alunoId] ? [...atual.notas[alunoId]] : Array(10).fill("");
    atuais[idx] = valor;
    const novo = { ...atual, notas: { ...atual.notas, [alunoId]: atuais } };
    setDados(novo);
    dadosRef.current = novo;
    persistir(novo);
  }

  function setFalta(alunoId, campo, valor) {
    if (valor !== "" && isNaN(Number(valor))) return;
    const atual = dadosRef.current;
    const novo = { ...atual, [campo]: { ...atual[campo], [alunoId]: valor } };
    setDados(novo);
    dadosRef.current = novo;
    persistir(novo);
  }

  function calcularMedia(alunoId) {
    const notas = (dados.notas[alunoId] || []).filter(n => n !== "" && n !== undefined && n !== null);
    if (notas.length === 0) return "—";
    const soma = notas.reduce((acc, n) => acc + Number(n), 0);
    return (soma / notas.length).toFixed(1);
  }

  function pularProximo(alunoIndex, coluna) {
    const proximoIndex = alunoIndex + 1;
    if (proximoIndex >= alunos.length) return;
    const proximoId = alunos[proximoIndex].id;
    const seletor = `input[data-aluno="${proximoId}"][data-col="${coluna}"]`;
    const proximoInput = document.querySelector(seletor);
    if (proximoInput) proximoInput.focus();
  }

  if (!turmaId) {
    return (
      <div style={styles.aviso}>
        Nenhuma turma selecionada. Vá na aba <b>Capa</b> e salve a identificação primeiro.
      </div>
    );
  }

  const indiceDisciplina = DISCIPLINAS.indexOf(disciplina) + 1;

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>AVALIAÇÕES — {disciplina.toUpperCase()}</h2>
        <span style={styles.contador}>Disciplina {indiceDisciplina} de {DISCIPLINAS.length} • {alunos.length} aluno(s)</span>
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
          <select value={disciplina} onChange={e => setDisciplina(e.target.value)} style={styles.selectDisciplina}>
            {DISCIPLINAS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <button style={styles.btnPuxarFaltas} onClick={puxarFaltasDaFrequencia} disabled={puxando}>
          {puxando ? "Puxando..." : "Puxar Faltas da Frequência"}
        </button>
      </div>

      <div style={styles.dica}>
        💡 Digite a nota e aperte <b>Enter</b> para pular para o próximo aluno. As faltas podem ser puxadas da aba Frequência.
      </div>

      {carregando ? (
        <div style={{ padding: 24, textAlign: "center", color: "#6b7280" }}>Carregando avaliações...</div>
      ) : (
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
      )}
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 1200, margin: "24px auto 0", background: "#fff", border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden", fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)" },
  aviso: { maxWidth: 720, margin: "24px auto 0", padding: 24, background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 10, color: "#78350f", textAlign: "center", fontFamily: "Arial, sans-serif", fontSize: 14 },
  header: { background: "#5a1826", color: "#fff", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "4px solid #3d0f19" },
  titulo: { margin: 0, fontSize: 16, letterSpacing: 1, color: "#ffffff" },
  contador: { fontSize: 12, background: "#3d0f19", padding: "4px 10px", borderRadius: 12 },
  filtros: { display: "flex", gap: 16, padding: "12px 20px", background: "#fafafa", borderBottom: "1px solid #e5e7eb", flexWrap: "wrap", alignItems: "center" },
  filtroLabel: { display: "flex", alignItems: "center", gap: 6, fontSize: 14, color: "#374151" },
  select: { padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#fff" },
  selectDisciplina: { padding: "6px 10px", borderRadius: 6, border: "2px solid #5a1826", background: "#fff", fontWeight: "bold", color: "#5a1826", fontSize: 14 },
  inputAno: { width: 90, padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db" },
  btnPuxarFaltas: { marginLeft: "auto", padding: "8px 14px", background: "#3d0f19", color: "#fff", border: "none", borderRadius: 6, fontWeight: "bold", cursor: "pointer", fontSize: 13 },
  dica: { background: "#fef3c7", color: "#78350f", padding: "8px 20px", fontSize: 13, borderBottom: "1px solid #fde68a" },
  tabela: { width: "100%", borderCollapse: "collapse", fontSize: 12 },
  thNum: { width: 36, padding: "8px 4px", background: "#f3f4f6", color: "#374151", borderBottom: "2px solid #d1d5db" },
  thNome: { textAlign: "left", padding: "8px", background: "#f3f4f6", color: "#374151", borderBottom: "2px solid #d1d5db", minWidth: 160 },
  thAv: { width: 82, minWidth: 82, padding: "6px 4px", background: "#f3f4f6", color: "#374151", borderBottom: "2px solid #d1d5db", borderLeft: "1px solid #e5e7eb", verticalAlign: "top" },
  avLabel: { fontSize: 10, color: "#6b7280", marginBottom: 4, textAlign: "center" },
  avTitulo: { width: "100%", fontSize: 11, padding: "4px", border: "1px solid #d1d5db", borderRadius: 4, textAlign: "center", boxSizing: "border-box", background: "#fff", resize: "vertical", fontFamily: "Arial, sans-serif", lineHeight: 1.2 },
  thFalta: { width: 54, padding: "8px 2px", background: "#e5e7eb", color: "#374151", borderBottom: "2px solid #d1d5db", fontSize: 11 },
  thMedia: { width: 56, padding: "8px 2px", background: "#e5e7eb", color: "#374151", borderBottom: "2px solid #d1d5db", fontSize: 11 },
  tr: { borderBottom: "1px solid #e5e7eb" },
  tdNum: { textAlign: "center", padding: "6px 4px", fontWeight: "bold", color: "#5a1826" },
  tdNome: { padding: "6px 8px", color: "#111827", whiteSpace: "nowrap" },
  tdNota: { borderLeft: "1px solid #e5e7eb", padding: 0 },
  inputNota: { width: "100%", padding: "6px 2px", textAlign: "center", border: "none", outline: "none", fontSize: 12, boxSizing: "border-box", background: "transparent" },
  tdFalta: { borderLeft: "1px solid #e5e7eb", padding: 0, background: "#f9fafb" },
  inputFalta: { width: "100%", padding: "6px 2px", textAlign: "center", border: "none", outline: "none", fontSize: 12, boxSizing: "border-box", background: "transparent" },
  tdMedia: { textAlign: "center", fontWeight: "bold", color: "#15803d", background: "#f0fdf4", borderLeft: "1px solid #e5e7eb" },
};