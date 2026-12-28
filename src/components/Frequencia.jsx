import { useState, useEffect } from "react";

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function Frequencia() {
  const [bimestre, setBimestre] = useState("1");
  const [mes, setMes] = useState(3);
  const [ano, setAno] = useState(2026);

  // Puxa alunos da Chamada
  const alunosSalvos = JSON.parse(
    localStorage.getItem("chamada_alunos") || "[]"
  );

  // Quantidade editável de alunos (inicia com o que existe ou 30)
  const [qtdAlunos, setQtdAlunos] = useState(
    alunosSalvos.length > 0 ? alunosSalvos.length : 30
  );

  // Monta a lista final de alunos conforme a quantidade escolhida
  const alunos = Array.from({ length: qtdAlunos }, (_, i) => {
    const base = alunosSalvos[i];
    return base
      ? { ...base, numero: i + 1 }
      : { id: `extra_${i + 1}`, numero: i + 1, nome: `Aluno ${String(i + 1).padStart(2, "0")}` };
  });

  const chave = `frequencia_${ano}_bim${bimestre}_mes${mes}`;
  const [marcacoes, setMarcacoes] = useState(() => {
    const salvo = localStorage.getItem(chave);
    return salvo ? JSON.parse(salvo) : {};
  });

  useEffect(() => {
    setMarcacoes(JSON.parse(localStorage.getItem(chave) || "{}"));
  }, [chave]);

  useEffect(() => {
    localStorage.setItem(chave, JSON.stringify(marcacoes));
  }, [marcacoes, chave]);

  const diasNoMes = new Date(ano, mes, 0).getDate();

  function diasDaSemana(dia) {
    return new Date(ano, mes - 1, dia).getDay();
  }

  function definir(alunoId, dia, valor) {
    const chaveCel = `${alunoId}_${dia}`;
    setMarcacoes(m => {
      const novo = { ...m };
      if (novo[chaveCel] === valor) delete novo[chaveCel];
      else novo[chaveCel] = valor;
      return novo;
    });
  }

  function totaisAluno(alunoId) {
    let presencas = 0, faltas = 0, justificadas = 0;
    for (let d = 1; d <= diasNoMes; d++) {
      const v = marcacoes[`${alunoId}_${d}`];
      if (v === "C") presencas++;
      if (v === "F") faltas++;
      if (v === "FJ") justificadas++;
    }
    return { presencas, faltas, justificadas };
  }

  const nomesMeses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>FREQUÊNCIA — {nomesMeses[mes - 1].toUpperCase()}</h2>

        {/* Contador editável */}
        <div style={styles.contadorBox}>
          <label style={styles.contadorLabel}>Qtd. alunos:</label>
          <input
            type="number"
            min={1}
            max={100}
            value={qtdAlunos}
            onChange={e => {
              const v = Number(e.target.value);
              if (v >= 1 && v <= 100) setQtdAlunos(v);
            }}
            style={styles.contadorInput}
          />
        </div>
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
          Mês:
          <select value={mes} onChange={e => setMes(Number(e.target.value))} style={styles.select}>
            {nomesMeses.map((n, i) => (
              <option key={i} value={i + 1}>{n}</option>
            ))}
          </select>
        </label>
        <label style={styles.filtroLabel}>
          Ano:
          <input type="number" value={ano} onChange={e => setAno(Number(e.target.value))} style={styles.inputAno} />
        </label>
      </div>

      <div style={styles.dica}>
        💡 <b>Clique esquerdo</b> marca <b style={{ color: "#15803d" }}>C</b> |
        <b> Clique direito</b> marca <b style={{ color: "#b91c1c" }}>F</b> |
        <b> Shift + clique</b> marca <b style={{ color: "#b45309" }}>FJ</b> |
        Clique no mesmo status para apagar.
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={styles.tabela}>
          <thead>
            <tr>
              <th style={styles.thNum}>Nº</th>
              <th style={styles.thNome}>Nome do Aluno</th>
              {Array.from({ length: diasNoMes }, (_, i) => i + 1).map(dia => {
                const dow = diasDaSemana(dia);
                const fds = dow === 0 || dow === 6;
                return (
                  <th key={dia} style={{ ...styles.thDia, background: fds ? "#e5e7eb" : "#f3f4f6" }}>
                    <div style={{ fontSize: 10, color: "#6b7280" }}>{DIAS_SEMANA[dow]}</div>
                    <div>{String(dia).padStart(2, "0")}</div>
                  </th>
                );
              })}
              <th style={styles.thTot}>P</th>
              <th style={styles.thTot}>F</th>
              <th style={styles.thTot}>FJ</th>
            </tr>
          </thead>
          <tbody>
            {alunos.map(aluno => {
              const t = totaisAluno(aluno.id);
              return (
                <tr key={aluno.id}>
                  <td style={styles.tdNum}>{String(aluno.numero).padStart(2, "0")}</td>
                  <td style={styles.tdNome}>{aluno.nome}</td>
                  {Array.from({ length: diasNoMes }, (_, i) => i + 1).map(dia => {
                    const dow = diasDaSemana(dia);
                    const fds = dow === 0 || dow === 6;
                    const v = marcacoes[`${aluno.id}_${dia}`] || "";
                    return (
                      <td
                        key={dia}
                        onClick={(e) => {
                          e.preventDefault();
                          if (e.shiftKey) definir(aluno.id, dia, "FJ");
                          else definir(aluno.id, dia, "C");
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          definir(aluno.id, dia, "F");
                        }}
                        onMouseDown={(e) => {
                          // Garante que clique direito não dispare nada estranho no navegador
                          if (e.button === 2) e.preventDefault();
                        }}
                        style={{
                          ...styles.tdCelula,
                          background: fds ? "#f9fafb" : "#fff",
                          color: v === "C" ? "#15803d" : v === "F" ? "#b91c1c" : v === "FJ" ? "#b45309" : "#9ca3af",
                          fontWeight: v ? "bold" : "normal",
                        }}
                        title="Esq: C | Dir: F | Shift+Esq: FJ"
                      >
                        {v}
                      </td>
                    );
                  })}
                  <td style={styles.tdTot}>{t.presencas}</td>
                  <td style={styles.tdTot}>{t.faltas}</td>
                  <td style={styles.tdTot}>{t.justificadas}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={styles.legenda}>
        <span><b>C</b> = Compareceu</span>
        <span><b>F</b> = Falta</span>
        <span><b>FJ</b> = Falta Justificada</span>
        <span><b>P</b> = Presenças</span>
        <span><b>F</b> = Faltas</span>
        <span><b>FJ</b> = Faltas Justificadas</span>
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
    flexWrap: "wrap", gap: 10,
  },
  titulo: { margin: 0, fontSize: 16, letterSpacing: 1, color: "#ffffff" },
  contadorBox: {
    display: "flex", alignItems: "center", gap: 6,
    background: "#3d0f19", padding: "4px 10px", borderRadius: 12,
  },
  contadorLabel: { fontSize: 12, color: "#e6cfd4" },
  contadorInput: {
    width: 50, padding: "3px 6px", borderRadius: 6, border: "none",
    fontSize: 14, fontWeight: "bold", textAlign: "center", color: "#5a1826",
  },
  filtros: {
    display: "flex", gap: 16, padding: "12px 20px",
    background: "#fafafa", borderBottom: "1px solid #e5e7eb", flexWrap: "wrap",
  },
  filtroLabel: { display: "flex", alignItems: "center", gap: 6, fontSize: 14, color: "#374151" },
  select: { padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#fff" },
  inputAno: { width: 90, padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db" },
  dica: {
    background: "#fef3c7", color: "#78350f", padding: "8px 20px",
    fontSize: 13, borderBottom: "1px solid #fde68a",
  },
  tabela: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  thNum: { width: 40, padding: "8px 4px", background: "#f3f4f6", color: "#374151", borderBottom: "2px solid #d1d5db" },
  thNome: { textAlign: "left", padding: "8px", background: "#f3f4f6", color: "#374151", borderBottom: "2px solid #d1d5db", minWidth: 160 },
  thDia: { width: 28, padding: "4px 2px", borderBottom: "2px solid #d1d5db", borderLeft: "1px solid #e5e7eb", color: "#374151", fontSize: 12 },
  thTot: { width: 34, padding: "8px 2px", background: "#e5e7eb", color: "#374151", borderBottom: "2px solid #d1d5db", fontSize: 12 },
  tdNum: { textAlign: "center", padding: "6px 4px", fontWeight: "bold", color: "#5a1826", borderBottom: "1px solid #e5e7eb" },
  tdNome: { padding: "6px 8px", color: "#111827", borderBottom: "1px solid #e5e7eb", whiteSpace: "nowrap" },
  tdCelula: {
    textAlign: "center", padding: "6px 2px", borderBottom: "1px solid #e5e7eb",
    borderLeft: "1px solid #e5e7eb", cursor: "pointer", userSelect: "none", fontSize: 12,
  },
  tdTot: {
    textAlign: "center", padding: "6px 2px", background: "#f9fafb",
    borderBottom: "1px solid #e5e7eb", fontWeight: "bold", color: "#374151",
  },
  legenda: {
    display: "flex", gap: 16, padding: "10px 20px", background: "#f9fafb",
    borderTop: "1px solid #e5e7eb", fontSize: 12, color: "#6b7280", flexWrap: "wrap",
  },
};