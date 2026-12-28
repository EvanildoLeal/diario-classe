import { useState, useEffect } from "react";
import logo from "../assets/brasao-ive.png";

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

export default function Tarjeta() {
  const alunosSalvos = JSON.parse(localStorage.getItem("chamada_alunos") || "[]");
  const alunos = alunosSalvos.length > 0
    ? alunosSalvos
    : Array.from({ length: 28 }, (_, i) => ({
        id: i + 1,
        numero: i + 1,
        nome: `Aluno ${String(i + 1).padStart(2, "0")}`,
      }));

  const capa = JSON.parse(localStorage.getItem("capa_identificacao") || "{}");

  const [cabecalho, setCabecalho] = useState({
    ano: capa.ano || 2026,
    bimestre: "1",
    turno: "T",             // T = Tarde, M = Manhã, N = Noite
    tipoEnsino: "F",        // F = Fundamental, I = Infantil
    anoEscolar: "8º",
    turma: capa.turma || "A",
  });

  const [disciplina, setDisciplina] = useState("Língua Portuguesa");

  const chave = `tarjeta_${cabecalho.ano}_bim${cabecalho.bimestre}_${disciplina}`;

  const [linhas, setLinhas] = useState(() => {
    const salvo = localStorage.getItem(chave);
    return salvo ? JSON.parse(salvo) : {};
  });

  useEffect(() => {
    const salvo = localStorage.getItem(chave);
    setLinhas(salvo ? JSON.parse(salvo) : {});
  }, [chave]);

  useEffect(() => {
    localStorage.setItem(chave, JSON.stringify(linhas));
  }, [linhas, chave]);

  function setCab(k, v) {
    setCabecalho(c => ({ ...c, [k]: v }));
  }

  function setCelula(alunoId, campo, valor) {
    setLinhas(l => ({
      ...l,
      [alunoId]: {
        ...(l[alunoId] || { m: "", f: "", ac: "" }),
        [campo]: valor,
      },
    }));
  }

  // Puxa médias e faltas da aba Avaliações para a disciplina e o bimestre atuais
  function puxarDasAvaliacoes() {
    if (!window.confirm(`Puxar médias e faltas de "${disciplina}" do ${cabecalho.bimestre}º bimestre?`)) return;

    const anos = [cabecalho.ano, 2026, 2025, 2024];
    const aval = anos
      .map(a => JSON.parse(localStorage.getItem(`avaliacoes_${a}_bim${cabecalho.bimestre}_${disciplina}`) || "null"))
      .find(Boolean);

    if (!aval) {
      alert("Não encontrei notas lançadas para esta disciplina/bimestre na aba Avaliações.");
      return;
    }

    const novas = { ...linhas };

    alunos.forEach(aluno => {
      const notasAluno = aval?.notas?.[aluno.id] || [];
      const validas = notasAluno.filter(n => n !== "" && n !== undefined && n !== null);
      const media = validas.length > 0
        ? (validas.reduce((acc, n) => acc + Number(n), 0) / validas.length).toFixed(1)
        : "";
      const faltas = aval?.faltas?.[aluno.id] ?? "";

      novas[aluno.id] = {
        ...(novas[aluno.id] || { m: "", f: "", ac: "" }),
        m: media !== "" ? media : (novas[aluno.id]?.m || ""),
        f: faltas !== "" ? String(faltas) : (novas[aluno.id]?.f || ""),
      };
    });

    setLinhas(novas);
  }

  return (
    <div style={styles.wrapper}>
      {/* Cabeçalho oficial */}
      <div style={styles.topoFolha}>
        <img src={logo} alt="Brasão" style={styles.logo} />
        <div>
          <div style={styles.nomeColegio}>COLÉGIO MARIA MÃE DO VERBO ENCARNADO</div>
          <div style={styles.subtitulo}>PREENCHIMENTO DE TARJETAS</div>
        </div>
      </div>

      {/* Barra de ações */}
      <div style={styles.barraAcoes}>
        <label style={styles.acaoLabel}>
          Matéria (7):
          <select
            value={disciplina}
            onChange={e => setDisciplina(e.target.value)}
            style={styles.selectMateria}
          >
            {DISCIPLINAS.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>

        <button style={styles.btnPuxar} onClick={puxarDasAvaliacoes}>
          Puxar Média e Faltas das Avaliações
        </button>
      </div>

      {/* Cartão da Tarjeta (formato estreito igual ao papel) */}
      <div style={styles.tarjetaBox}>
        {/* 1 - Ano | 2 - Bimestre */}
        <div style={styles.linhaDupla}>
          <div style={styles.celulaTopo}>
            <span style={styles.num}>1</span>
            <input
              style={styles.inputCentro}
              value={cabecalho.ano}
              onChange={e => setCab("ano", e.target.value)}
              title="Ano vigente"
            />
          </div>
          <div style={styles.celulaTopo}>
            <span style={styles.num}>2</span>
            <select
              style={styles.inputCentro}
              value={cabecalho.bimestre}
              onChange={e => setCab("bimestre", e.target.value)}
              title="Bimestre"
            >
              <option value="1">1º</option>
              <option value="2">2º</option>
              <option value="3">3º</option>
              <option value="4">4º</option>
            </select>
          </div>
        </div>

        {/* CLASSE */}
        <div style={styles.faixaClasse}>CLASSE</div>

        {/* 3 - Turno | 4 - Tipo | 5 - Ano escolar | 6 - Turma */}
        <div style={styles.linhaQuatro}>
          <div style={styles.celulaMeio} title="3 - Turno: T=Tarde, M=Manhã, N=Noite">
            <span style={styles.num}>3</span>
            <select
              style={styles.inputCentro}
              value={cabecalho.turno}
              onChange={e => setCab("turno", e.target.value)}
            >
              <option value="M">M</option>
              <option value="T">T</option>
              <option value="N">N</option>
            </select>
          </div>
          <div style={styles.celulaMeio} title="4 - Tipo de Ensino: F=Fundamental, I=Infantil">
            <span style={styles.num}>4</span>
            <select
              style={styles.inputCentro}
              value={cabecalho.tipoEnsino}
              onChange={e => setCab("tipoEnsino", e.target.value)}
            >
              <option value="F">F</option>
              <option value="I">I</option>
            </select>
          </div>
          <div style={styles.celulaMeio} title="5 - Ano escolar">
            <span style={styles.num}>5</span>
            <input
              style={styles.inputCentro}
              value={cabecalho.anoEscolar}
              onChange={e => setCab("anoEscolar", e.target.value)}
            />
          </div>
          <div style={styles.celulaMeio} title="6 - Turma (A, B, C)">
            <span style={styles.num}>6</span>
            <input
              style={styles.inputCentro}
              value={cabecalho.turma}
              onChange={e => setCab("turma", e.target.value)}
            />
          </div>
        </div>

        {/* COMP. CUR. */}
        <div style={styles.faixaClasse}>COMP. CUR.</div>

        {/* 7 - Complemento Curricular / Matéria */}
        <div style={styles.linhaMateria}>
          <span style={styles.num}>7</span>
          <span style={styles.materiaTexto}>{disciplina.toUpperCase()}</span>
        </div>

        {/* Tabela Nº | M | F | AC */}
        <table style={styles.tabela}>
          <thead>
            <tr>
              <th style={styles.thNum}>Nº</th>
              <th style={styles.thCol}>M</th>
              <th style={styles.thCol}>F</th>
              <th style={styles.thCol}>AC</th>
            </tr>
          </thead>
          <tbody>
            {alunos.map(aluno => {
              const l = linhas[aluno.id] || { m: "", f: "", ac: "" };
              return (
                <tr key={aluno.id}>
                  <td style={styles.tdNum}>{String(aluno.numero).padStart(2, "0")}</td>
                  <td style={styles.tdCel} title="8 - Média">
                    <input
                      style={styles.celInput}
                      value={l.m}
                      onChange={e => setCelula(aluno.id, "m", e.target.value)}
                    />
                  </td>
                  <td style={styles.tdCel} title="9 - Faltas">
                    <input
                      style={styles.celInput}
                      value={l.f}
                      onChange={e => setCelula(aluno.id, "f", e.target.value)}
                    />
                  </td>
                  <td style={styles.tdCel} title="10 - Ausências compensadas">
                    <input
                      style={styles.celInput}
                      value={l.ac}
                      onChange={e => setCelula(aluno.id, "ac", e.target.value)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legenda dos números */}
      <div style={styles.legendaNumeros}>
        <div><b>1</b> Ano vigente</div>
        <div><b>2</b> Bimestre</div>
        <div><b>3</b> Turno (T=Tarde, M=Manhã, N=Noite)</div>
        <div><b>4</b> Tipo de ensino (F=Fundamental, I=Infantil)</div>
        <div><b>5</b> Ano escolar (1º, 2º, 3º...)</div>
        <div><b>6</b> Turma (A, B, C — no colégio, todos "A")</div>
        <div><b>7</b> Complemento curricular / Matéria</div>
        <div><b>8</b> Média</div>
        <div><b>9</b> Faltas</div>
        <div><b>10</b> Ausências compensadas (prova de 2ª chamada / atestado)</div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: 900, margin: "24px auto 0", background: "#fff",
    border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden",
    fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)",
    padding: 24,
  },
  topoFolha: {
    display: "flex", alignItems: "center", gap: 14, justifyContent: "center",
    borderBottom: "2px solid #5a1826", paddingBottom: 12, marginBottom: 12,
  },
  logo: { width: 56, height: 56, objectFit: "contain" },
  nomeColegio: { fontSize: 16, fontWeight: "bold", color: "#3d0f19", letterSpacing: 0.5 },
  subtitulo: { fontSize: 12, color: "#5a1826", textAlign: "center", fontWeight: "bold", marginTop: 2 },
  barraAcoes: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    background: "#fafafa", border: "1px solid #e5e7eb", borderRadius: 8,
    padding: "10px 14px", marginBottom: 16, flexWrap: "wrap", gap: 10,
  },
  acaoLabel: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#374151", fontWeight: "bold" },
  selectMateria: {
    padding: "6px 10px", borderRadius: 6, border: "2px solid #5a1826",
    background: "#fff", fontWeight: "bold", color: "#5a1826",
  },
  btnPuxar: {
    padding: "8px 14px", background: "#5a1826", color: "#fff",
    border: "none", borderRadius: 6, fontWeight: "bold", cursor: "pointer", fontSize: 13,
  },
  tarjetaBox: {
    maxWidth: 320, margin: "0 auto", border: "2px solid #111",
    background: "#fff",
  },
  linhaDupla: { display: "grid", gridTemplateColumns: "1fr 1fr" },
  celulaTopo: {
    position: "relative", border: "1px solid #111", padding: "10px 6px 6px",
    display: "flex", justifyContent: "center",
  },
  faixaClasse: {
    border: "1px solid #111", textAlign: "center", fontWeight: "bold",
    fontSize: 13, padding: "5px 0", background: "#f3f4f6", letterSpacing: 1,
  },
  linhaQuatro: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr" },
  celulaMeio: {
    position: "relative", border: "1px solid #111", padding: "12px 2px 4px",
    display: "flex", justifyContent: "center",
  },
  linhaMateria: {
    position: "relative", border: "1px solid #111", textAlign: "center",
    padding: "8px 4px", fontWeight: "bold", fontSize: 14, letterSpacing: 2,
    display: "flex", justifyContent: "center", alignItems: "center",
  },
  materiaTexto: { fontSize: 13 },
  num: {
    position: "absolute", top: 1, left: 3, fontSize: 9,
    color: "#b91c1c", fontWeight: "bold",
  },
  inputCentro: {
    width: "100%", border: "none", outline: "none", textAlign: "center",
    fontSize: 14, fontWeight: "bold", background: "transparent", color: "#111",
  },
  tabela: { width: "100%", borderCollapse: "collapse" },
  thNum: {
    border: "1px solid #111", background: "#f3f4f6", fontSize: 12,
    padding: "5px 2px", width: 48,
  },
  thCol: {
    border: "1px solid #111", background: "#f3f4f6", fontSize: 12,
    padding: "5px 2px", width: "22%",
  },
  tdNum: {
    border: "1px solid #111", textAlign: "center", fontWeight: "bold",
    fontSize: 13, padding: "5px 2px", background: "#fafafa",
  },
  tdCel: { border: "1px solid #111", padding: 0 },
  celInput: {
    width: "100%", border: "none", outline: "none", textAlign: "center",
    padding: "6px 2px", fontSize: 13, boxSizing: "border-box", background: "transparent",
  },
  legendaNumeros: {
    maxWidth: 640, margin: "20px auto 0", background: "#f9fafb",
    border: "1px solid #e5e7eb", borderRadius: 8, padding: "12px 16px",
    fontSize: 12, color: "#374151", display: "grid",
    gridTemplateColumns: "1fr 1fr", gap: 6,
  },
};