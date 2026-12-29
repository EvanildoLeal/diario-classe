import { useState, useEffect, Fragment } from "react";
import logo from "../assets/brasao-ive.png";
import { carregarAlunos, salvarDocTurma, carregarDocTurma } from "../firestore";

const DISCIPLINAS = [
  "Língua Portuguesa", "Matemática", "História", "Ciências", "Geografia",
  "Ens. Religioso", "Ens. Musical", "Inglês", "Latim", "Artes", "Ed. Física",
];

export default function Boletim({ turma }) {
  const [alunos, setAlunos] = useState([]);
  const [alunoId, setAlunoId] = useState("");
  const [dados, setDados] = useState({ notas: {}, observacoes: "", dataAssinatura: "" });
  const [carregandoAlunos, setCarregandoAlunos] = useState(true);
  const [carregandoBoletim, setCarregandoBoletim] = useState(false);
  const [puxando, setPuxando] = useState(false);

  const turmaId = turma?.id;

  // 1) Carrega a lista de alunos da turma uma única vez
  useEffect(() => {
    if (!turmaId) {
      setAlunos([]);
      setAlunoId("");
      setCarregandoAlunos(false);
      return;
    }
    let ativo = true;
    setCarregandoAlunos(true);
    carregarAlunos(turmaId).then(lista => {
      if (!ativo) return;
      setAlunos(lista);
      if (lista.length > 0) setAlunoId(lista[0].id);
      setCarregandoAlunos(false);
    });
    return () => { ativo = false; };
  }, [turmaId]);

  // 2) Carrega o boletim do aluno selecionado
  useEffect(() => {
    if (!turmaId || !alunoId) {
      setDados({ notas: {}, observacoes: "", dataAssinatura: "" });
      return;
    }
    let ativo = true;
    setCarregandoBoletim(true);
    carregarDocTurma(turmaId, "boletim", String(alunoId)).then(doc => {
      if (!ativo) return;
      setDados(doc || { notas: {}, observacoes: "", dataAssinatura: "" });
      setCarregandoBoletim(false);
    });
    return () => { ativo = false; };
  }, [turmaId, alunoId]);

  async function persistir(novosDados) {
    if (!turmaId || !alunoId) return;
    await salvarDocTurma(turmaId, "boletim", String(alunoId), {
      notas: novosDados.notas,
      observacoes: novosDados.observacoes,
      dataAssinatura: novosDados.dataAssinatura,
    });
  }

  async function puxarDasAvaliacoes() {
    if (!turmaId || !alunoId) return;
    if (!window.confirm("Puxar notas e faltas das Avaliações para este aluno?")) return;
    setPuxando(true);
    try {
      const novos = { ...(dados.notas || {}) };
      const ano = turma?.ano || 2026;

      for (const disc of DISCIPLINAS) {
        novos[disc] = { ...(novos[disc] || {}) };
        for (let b = 1; b <= 4; b++) {
          const aval = await carregarDocTurma(turmaId, "avaliacoes", `${ano}_bim${b}_${disc}`);
          if (!aval) continue;

          const id = alunoId;
          const notasAluno = aval?.notas?.[id];
          const faltasAluno = aval?.faltas?.[id] ?? "";
          const justificadasAluno = aval?.justificadas?.[id] ?? "";

          const temNotas = notasAluno && notasAluno.length > 0 &&
            notasAluno.some(n => n !== "" && n !== undefined && n !== null);

          if (temNotas) {
            const validas = notasAluno.filter(n => n !== "" && n !== undefined && n !== null);
            const soma = validas.reduce((acc, n) => acc + Number(n), 0);
            const media = (soma / validas.length).toFixed(1);
            const totalFaltas = Number(faltasAluno || 0) + Number(justificadasAluno || 0);
            novos[disc][`b${b}`] = { n: media, f: String(totalFaltas) };
          } else if (faltasAluno !== "" || justificadasAluno !== "") {
            const totalFaltas = Number(faltasAluno || 0) + Number(justificadasAluno || 0);
            novos[disc][`b${b}`] = {
              n: novos[disc][`b${b}`]?.n || "",
              f: String(totalFaltas),
            };
          }
        }
      }

      const atualizado = { ...dados, notas: novos };
      setDados(atualizado);
      await persistir(atualizado);
      alert("Notas e faltas puxadas com sucesso!");
    } catch (err) {
      console.error(err);
      alert("Erro ao puxar dados das Avaliações.");
    } finally {
      setPuxando(false);
    }
  }

  function setNotaBimestre(disc, bim, campo, valor) {
    setDados(d => {
      const atuais = d.notas[disc] || {};
      const bimAtual = atuais[`b${bim}`] || { n: "", f: "" };
      const novo = {
        ...d,
        notas: {
          ...d.notas,
          [disc]: {
            ...atuais,
            [`b${bim}`]: { ...bimAtual, [campo]: valor },
          },
        },
      };
      persistir(novo);
      return novo;
    });
  }

  function calcularNF(disc) {
    const b = dados.notas[disc] || {};
    const notas = [1, 2, 3, 4]
      .map(i => b[`b${i}`]?.n)
      .filter(v => v !== "" && v !== undefined && v !== null)
      .map(Number);
    if (notas.length === 0) return "";
    const soma = notas.reduce((a, v) => a + v, 0);
    return (soma / notas.length).toFixed(1);
  }

  if (!turmaId) {
    return (
      <div style={styles.aviso}>
        Nenhuma turma selecionada. Vá na aba <b>Capa</b> e salve a identificação primeiro.
      </div>
    );
  }

  const aluno = alunos.find(a => String(a.id) === String(alunoId));
  const capa = turma || {};

  return (
    <div style={styles.wrapper}>
      <div style={styles.barraControle}>
        <label style={styles.labelAluno}>
          Selecione o Aluno:
          <select
            value={alunoId}
            onChange={e => setAlunoId(e.target.value)}
            style={styles.selectAluno}
            disabled={carregandoAlunos}
          >
            {alunos.length === 0 && <option value="">— nenhum aluno cadastrado —</option>}
            {alunos.map(a => (
              <option key={a.id} value={a.id}>
                {String(a.numero).padStart(2, "0")} — {a.nome}
              </option>
            ))}
          </select>
        </label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button style={styles.btnPuxar} onClick={puxarDasAvaliacoes} disabled={puxando || !alunoId}>
            {puxando ? "Puxando..." : "Puxar dados das Avaliações"}
          </button>
          <button style={styles.btnImprimir} onClick={() => window.print()}>
            🖨️ Imprimir Boletim
          </button>
        </div>
      </div>

      <div style={styles.folha}>
        <div style={styles.watermarkBox}>
          <img src={logo} alt="" style={styles.watermark} />
        </div>

        <div style={styles.conteudoFolha}>
          <div style={styles.cabecalhoBoletim}>
            <img src={logo} alt="Brasão" style={styles.logoMini} />
            <h2 style={styles.nomeColegio}>Colégio Maria Mãe do Verbo Encarnado</h2>
          </div>

          <table style={styles.tabelaIdent}>
            <tbody>
              <tr>
                <td style={styles.tdLabel}>Aluno:</td>
                <td colSpan={5} style={styles.tdValor}>{aluno?.nome || ""}</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>Série:</td>
                <td style={styles.tdValor}>{capa.anoSérie || "—"}</td>
                <td style={styles.tdLabel}>Turma:</td>
                <td style={styles.tdValor}>{capa.turma || "A"}</td>
                <td style={styles.tdLabel}>Período:</td>
                <td style={styles.tdValor}>{capa.turno || "—"}</td>
              </tr>
            </tbody>
          </table>

          {(carregandoAlunos || carregandoBoletim) ? (
            <div style={{ padding: 24, textAlign: "center", color: "#6b7280" }}>Carregando boletim...</div>
          ) : (
            <table style={styles.tabelaBoletim}>
              <thead>
                <tr>
                  <th rowSpan={2} style={styles.thDisc}></th>
                  <th colSpan={2} style={styles.thBim}>1º BIMESTRE</th>
                  <th colSpan={2} style={styles.thBim}>2º BIMESTRE</th>
                  <th colSpan={2} style={styles.thBim}>3º BIMESTRE</th>
                  <th colSpan={2} style={styles.thBim}>4º BIMESTRE</th>
                  <th colSpan={2} style={styles.thFinal}>RESULTADO FINAL</th>
                </tr>
                <tr>
                  <th style={styles.thSub}>N</th><th style={styles.thSub}>F</th>
                  <th style={styles.thSub}>N</th><th style={styles.thSub}>F</th>
                  <th style={styles.thSub}>N</th><th style={styles.thSub}>F</th>
                  <th style={styles.thSub}>N</th><th style={styles.thSub}>F</th>
                  <th style={styles.thSub}>NF</th><th style={styles.thSub}>SIT</th>
                </tr>
              </thead>
              <tbody>
                {DISCIPLINAS.map(disc => {
                  const nf = calcularNF(disc);
                  const sitDisc = nf === "" ? "" : (Number(nf) >= 6 ? "A" : "R");
                  return (
                    <tr key={disc}>
                      <td style={styles.tdDisc}>{disc}</td>
                      {[1, 2, 3, 4].map(b => {
                        const cel = dados.notas[disc]?.[`b${b}`] || { n: "", f: "" };
                        return (
                          <Fragment key={b}>
                            <td style={styles.tdCel}>
                              <input style={styles.celInput} value={cel.n} onChange={e => setNotaBimestre(disc, b, "n", e.target.value)} />
                            </td>
                            <td style={styles.tdCel}>
                              <input style={styles.celInput} value={cel.f} onChange={e => setNotaBimestre(disc, b, "f", e.target.value)} />
                            </td>
                          </Fragment>
                        );
                      })}
                      <td style={styles.tdNF}>{nf}</td>
                      <td style={styles.tdSit}>{sitDisc}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <div style={styles.obsBox}>
            <label style={styles.obsLabel}>Observações:</label>
            <textarea
              rows={2}
              value={dados.observacoes || ""}
              onChange={e => {
                const novo = { ...dados, observacoes: e.target.value };
                setDados(novo);
                persistir(novo);
              }}
              style={styles.obsTextarea}
            />
          </div>

          <div style={styles.legenda}>
            <span>Legenda:</span>
            <span><b>N</b> = Nota</span>
            <span><b>F</b> = Faltas</span>
            <span><b>SIT</b> = Situação</span>
            <span><b>A</b> = Aprovado</span>
            <span><b>NF</b> = Nota Final</span>
            <span><b>R</b> = Reprovado</span>
          </div>

          <div style={styles.assinaturaBox}>
            <div style={styles.linhaAssinatura} />
            <div style={styles.assinaturaTexto}>Assinatura do responsável</div>
            <div style={styles.dataBox}>
              <b>DATA:</b>
              <input
                type="date"
                value={dados.dataAssinatura || ""}
                onChange={e => {
                  const novo = { ...dados, dataAssinatura: e.target.value };
                  setDados(novo);
                  persistir(novo);
                }}
                style={styles.inputDataAss}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 1050, margin: "24px auto 0", fontFamily: "Arial, sans-serif" },
  aviso: { maxWidth: 720, margin: "24px auto 0", padding: 24, background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 10, color: "#78350f", textAlign: "center", fontFamily: "Arial, sans-serif", fontSize: 14 },
  barraControle: { background: "#5a1826", color: "#fff", padding: "12px 20px", borderRadius: "10px 10px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 },
  labelAluno: { display: "flex", alignItems: "center", gap: 8, fontSize: 14 },
  selectAluno: { padding: "6px 10px", borderRadius: 6, border: "none", fontSize: 14, minWidth: 260 },
  btnPuxar: { padding: "8px 14px", background: "#fff", color: "#5a1826", border: "none", borderRadius: 6, fontWeight: "bold", cursor: "pointer", fontSize: 13 },
  btnImprimir: { padding: "8px 14px", background: "#3d0f19", color: "#fff", border: "1px solid #e6cfd4", borderRadius: 6, fontWeight: "bold", cursor: "pointer", fontSize: 13 },
  folha: { position: "relative", background: "#fff", border: "1px solid #d1d5db", borderTop: "none", borderRadius: "0 0 10px 10px", padding: 24, boxShadow: "0 4px 12px rgba(0,0,0,.12)", overflow: "hidden" },
  watermarkBox: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" },
  watermark: { width: "75%", maxWidth: 640, opacity: 0.18, userSelect: "none" },
  conteudoFolha: { position: "relative", zIndex: 1 },
  cabecalhoBoletim: {
    display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
    background: "#FABF8F", color: "#3d0f19", padding: "10px 16px",
    borderRadius: 6, border: "1px solid #d89b6a", marginBottom: 12,
  },
  logoMini: { width: 40, height: 40, objectFit: "contain", background: "#fff", padding: 3, borderRadius: 4 },
  nomeColegio: { margin: 0, fontSize: 20, fontWeight: "bold", color: "#3d0f19" },
  tabelaIdent: { width: "100%", borderCollapse: "collapse", marginBottom: 12, fontSize: 13 },
  tdLabel: { background: "#f3e5e9", fontWeight: "bold", padding: "6px 8px", border: "1px solid #9ca3af", width: 70, textAlign: "right" },
  tdValor: { padding: "6px 8px", border: "1px solid #9ca3af", background: "rgba(255,255,255,.8)" },
  tabelaBoletim: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  thDisc: { border: "1px solid #374151", background: "rgba(255,255,255,.8)", width: 150 },
  thBim: { border: "1px solid #374151", background: "rgba(255,255,255,.8)", padding: "6px", fontWeight: "bold", fontSize: 14 },
  thFinal: { border: "1px solid #374151", background: "rgba(243,244,246,.9)", padding: "6px", fontWeight: "bold", fontSize: 14 },
  thSub: { border: "1px solid #374151", background: "rgba(249,250,251,.9)", padding: "4px", fontWeight: "bold", width: 44, textAlign: "center" },
  tdDisc: { border: "1px solid #374151", padding: "6px 8px", fontWeight: "bold", background: "rgba(255,255,255,.65)" },
  tdCel: { border: "1px solid #9ca3af", padding: 0, width: 44, textAlign: "center", background: "rgba(255,255,255,.65)" },
  celInput: { width: "100%", border: "none", outline: "none", textAlign: "center", padding: "6px 2px", fontSize: 13, boxSizing: "border-box", background: "transparent" },
  tdNF: { border: "1px solid #374151", padding: "6px", textAlign: "center", fontWeight: "bold", background: "rgba(249,250,251,.8)" },
  tdSit: { border: "1px solid #374151", padding: "6px", textAlign: "center", fontWeight: "bold", background: "rgba(249,250,251,.8)" },
  obsBox: { marginTop: 10, display: "flex", gap: 8, alignItems: "flex-start" },
  obsLabel: { fontSize: 13, fontWeight: "bold", paddingTop: 6 },
  obsTextarea: { flex: 1, border: "1px solid #9ca3af", borderRadius: 4, padding: 8, fontSize: 13, fontFamily: "Arial, sans-serif", background: "rgba(255,255,255,.8)" },
  legenda: { marginTop: 10, display: "flex", gap: 16, fontSize: 11, color: "#374151", flexWrap: "wrap", borderTop: "1px solid #d1d5db", paddingTop: 8 },
  assinaturaBox: { marginTop: 28, textAlign: "center" },
  linhaAssinatura: { width: 320, borderTop: "1px solid #111", margin: "0 auto 4px" },
  assinaturaTexto: { fontSize: 13, marginBottom: 6 },
  dataBox: { display: "inline-flex", alignItems: "center", gap: 8, border: "1px solid #9ca3af", padding: "4px 12px", fontSize: 13, background: "rgba(255,255,255,.8)" },
  inputDataAss: { border: "none", outline: "none", fontSize: 13, background: "transparent" },
};