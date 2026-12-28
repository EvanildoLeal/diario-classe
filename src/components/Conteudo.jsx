import { useState, useEffect } from "react";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

// Meses de cada bimestre (índice 0 = Janeiro)
const MESES_POR_BIMESTRE = {
  "1": [0, 1, 2],     // Janeiro, Fevereiro, Março
  "2": [3, 4, 5],     // Abril, Maio, Junho
  "3": [6, 7, 8],     // Julho, Agosto, Setembro
  "4": [9, 10, 11],   // Outubro, Novembro, Dezembro
};

export default function Conteudo() {
  const [bimestre, setBimestre] = useState("1");
  const [ano, setAno] = useState(2026);

  const chave = `conteudo_${ano}_bim${bimestre}`;

  const [registros, setRegistros] = useState(() => {
    const salvo = localStorage.getItem(chave);
    return salvo ? JSON.parse(salvo) : [];
  });

  useEffect(() => {
    const salvo = localStorage.getItem(chave);
    setRegistros(salvo ? JSON.parse(salvo) : []);
  }, [chave]);

  useEffect(() => {
    localStorage.setItem(chave, JSON.stringify(registros));
  }, [registros, chave]);

  function adicionarRegistro() {
    const mesesDoBimestre = MESES_POR_BIMESTRE[bimestre] || [];

    const ultimo = [...registros]
      .sort((a, b) => {
        const mA = MESES.indexOf(a.mes);
        const mB = MESES.indexOf(b.mes);
        if (mA !== mB) return mA - mB;
        return Number(a.dia) - Number(b.dia);
      })
      .slice(-1)[0];

    let novoMes, novoDia;

    if (ultimo && ultimo.mes && ultimo.dia) {
      const idxMes = MESES.indexOf(ultimo.mes);
      const data = new Date(ano, idxMes, Number(ultimo.dia));
      data.setDate(data.getDate() + 1);
      novoMes = MESES[data.getMonth()];
      novoDia = String(data.getDate());
    } else {
      const primeiroMesIdx = mesesDoBimestre[0] ?? new Date().getMonth();
      novoMes = MESES[primeiroMesIdx];
      novoDia = "1";
    }

    setRegistros(r => [
      ...r,
      {
        id: Date.now(),
        mes: novoMes,
        dia: novoDia,
        texto: "",
        cargaHoraria: "",
      },
    ]);
  }

  function remover(id) {
    if (!window.confirm("Apagar este registro?")) return;
    setRegistros(r => r.filter(item => item.id !== id));
  }

  function duplicar(item) {
    setRegistros(r => [
      ...r,
      {
        id: Date.now(),
        mes: item.mes,
        dia: item.dia,
        texto: item.texto,
        cargaHoraria: item.cargaHoraria,
      },
    ]);
  }

  function atualizar(id, campo, valor) {
    setRegistros(r =>
      r.map(item => (item.id === id ? { ...item, [campo]: valor } : item))
    );
  }

  const registrosOrdenados = [...registros].sort((a, b) => {
    const mA = MESES.indexOf(a.mes);
    const mB = MESES.indexOf(b.mes);
    if (mA !== mB) return mA - mB;
    return Number(a.dia) - Number(b.dia);
  });

  function diaDaSemana(r) {
    const idx = MESES.indexOf(r.mes);
    if (idx === -1 || !r.dia) return "";
    const data = new Date(ano, idx, Number(r.dia));
    const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    return dias[data.getDay()];
  }

  const mesesRecomendados = MESES_POR_BIMESTRE[bimestre] || [];

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.titulo}>
          RESUMO DO CONTEÚDO PROGRAMÁTICO E DAS ATIVIDADES DESENVOLVIDAS
        </h2>
        <span style={styles.contador}>{registros.length} registro(s)</span>
      </div>

      <div style={styles.filtros}>
        <label style={styles.filtroLabel}>
          Bimestre:
          <select
            value={bimestre}
            onChange={e => setBimestre(e.target.value)}
            style={styles.selectFiltro}
          >
            <option value="1">1º Bimestre (Jan–Mar)</option>
            <option value="2">2º Bimestre (Abr–Jun)</option>
            <option value="3">3º Bimestre (Jul–Set)</option>
            <option value="4">4º Bimestre (Out–Dez)</option>
          </select>
        </label>

        <label style={styles.filtroLabel}>
          Ano:
          <input
            type="number"
            value={ano}
            onChange={e => setAno(Number(e.target.value))}
            style={styles.inputAno}
          />
        </label>

        <button style={styles.btnAdd} onClick={adicionarRegistro}>
          + Adicionar registro do dia
        </button>

        <button style={styles.btnImprimir} onClick={() => window.print()}>
          🖨️ Imprimir
        </button>
      </div>

      <div style={styles.dica}>
        💡 O <b>Nº Aula</b> é calculado automaticamente pela ordem das datas. O mês sugerido ao adicionar já vem dentro do período do bimestre escolhido.
      </div>

      <div style={styles.tabelaBox}>
        <table style={styles.tabela}>
          <thead>
            <tr>
              <th style={styles.thAula}>Nº Aula</th>
              <th style={styles.thData}>Data</th>
              <th style={styles.thDia}>Dia</th>
              <th style={styles.thTexto}>Conteúdo Programático / Atividades Desenvolvidas</th>
              <th style={styles.thCarga}>CH</th>
              <th style={styles.thAcoes}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {registrosOrdenados.length === 0 && (
              <tr>
                <td colSpan={6} style={styles.tdVazio}>
                  Nenhum registro neste bimestre. Clique em "+ Adicionar registro do dia".
                </td>
              </tr>
            )}

            {registrosOrdenados.map((item, idx) => {
              const mesForaDoBimestre =
                item.mes && !mesesRecomendados.includes(MESES.indexOf(item.mes));

              return (
                <tr key={item.id} style={styles.tr}>
                  <td style={styles.tdNum}>{String(idx + 1).padStart(2, "0")}</td>

                  <td style={styles.tdData}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <select
                        style={{
                          ...styles.selectMesTabela,
                          borderColor: mesForaDoBimestre ? "#f59e0b" : "#d1d5db",
                          background: mesForaDoBimestre ? "#fef3c7" : "#fff",
                        }}
                        value={item.mes}
                        onChange={e => atualizar(item.id, "mes", e.target.value)}
                      >
                        <option value="">Mês</option>
                        {MESES.map((m, i) => (
                          <option key={m} value={m}>
                            {m}
                            {mesesRecomendados.includes(i) ? " ★" : ""}
                          </option>
                        ))}
                      </select>
                      <input
                        style={styles.inputDiaTabela}
                        type="number"
                        min={1}
                        max={31}
                        value={item.dia}
                        onChange={e => atualizar(item.id, "dia", e.target.value)}
                      />
                    </div>
                  </td>

                  <td style={styles.tdDia}>{diaDaSemana(item)}</td>

                  <td style={styles.tdTexto}>
                    <textarea
                      rows={2}
                      style={styles.textareaTabela}
                      placeholder="Descreva o conteúdo e as atividades desenvolvidas neste dia..."
                      value={item.texto}
                      onChange={e => atualizar(item.id, "texto", e.target.value)}
                    />
                  </td>

                  <td style={styles.tdCarga}>
                    <input
                      style={styles.inputCarga}
                      placeholder="—"
                      value={item.cargaHoraria || ""}
                      onChange={e => atualizar(item.id, "cargaHoraria", e.target.value)}
                    />
                  </td>

                  <td style={styles.tdAcoes}>
                    <button
                      style={styles.btnDuplicar}
                      onClick={() => duplicar(item)}
                      title="Duplicar este registro"
                    >
                      ⧉
                    </button>
                    <button
                      style={styles.btnRemover}
                      onClick={() => remover(item.id)}
                      title="Apagar"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={styles.footer}>
        <span>Bimestre {bimestre} — {ano}</span>
        <span>TOTUS TUUS</span>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: 1150, margin: "24px auto 0", background: "#fff",
    border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden",
    fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)",
  },
  header: {
    background: "#5a1826", color: "#fff", padding: "14px 20px",
    display: "flex", justifyContent: "space-between", alignItems: "center",
    borderBottom: "4px solid #3d0f19", flexWrap: "wrap", gap: 8,
  },
  titulo: { margin: 0, fontSize: 14, letterSpacing: 0.5, color: "#fff", lineHeight: 1.4 },
  contador: { fontSize: 12, background: "#3d0f19", padding: "4px 10px", borderRadius: 12 },
  filtros: {
    display: "flex", gap: 12, padding: "12px 20px",
    background: "#fafafa", borderBottom: "1px solid #e5e7eb",
    flexWrap: "wrap", alignItems: "center",
  },
  filtroLabel: { display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#374151" },
  selectFiltro: {
    padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#fff",
  },
  inputAno: {
    width: 80, padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db",
  },
  btnAdd: {
    marginLeft: "auto", padding: "8px 14px", background: "#5a1826", color: "#fff",
    border: "none", borderRadius: 6, fontWeight: "bold", cursor: "pointer", fontSize: 13,
  },
  btnImprimir: {
    padding: "8px 14px", background: "#3d0f19", color: "#fff",
    border: "1px solid #e6cfd4", borderRadius: 6, fontWeight: "bold",
    cursor: "pointer", fontSize: 13,
  },
  dica: {
    background: "#fef3c7", color: "#78350f", padding: "8px 20px",
    fontSize: 12, borderBottom: "1px solid #fde68a",
  },
  tabelaBox: { padding: 0 },
  tabela: { width: "100%", borderCollapse: "collapse", fontSize: 12 },
  thAula: {
    width: 48, background: "#f3f4f6", color: "#374151", padding: "8px 4px",
    borderBottom: "2px solid #d1d5db", borderRight: "1px solid #e5e7eb", fontSize: 11,
  },
  thData: {
    width: 170, background: "#f3f4f6", color: "#374151", padding: "8px 6px",
    borderBottom: "2px solid #d1d5db", borderRight: "1px solid #e5e7eb", fontSize: 11,
  },
  thDia: {
    width: 46, background: "#f3f4f6", color: "#374151", padding: "8px 2px",
    borderBottom: "2px solid #d1d5db", borderRight: "1px solid #e5e7eb", fontSize: 11,
  },
  thTexto: {
    textAlign: "left", background: "#f3f4f6", color: "#374151", padding: "8px 10px",
    borderBottom: "2px solid #d1d5db", borderRight: "1px solid #e5e7eb", fontSize: 11,
  },
  thCarga: {
    width: 48, background: "#f3f4f6", color: "#374151", padding: "8px 2px",
    borderBottom: "2px solid #d1d5db", borderRight: "1px solid #e5e7eb", fontSize: 11,
  },
  thAcoes: {
    width: 66, background: "#f3f4f6", color: "#374151", padding: "8px 4px",
    borderBottom: "2px solid #d1d5db", fontSize: 11,
  },
  tr: { borderBottom: "1px solid #e5e7eb" },
  tdvazio: {
    textAlign: "center", padding: 24, color: "#6b7280", fontSize: 13, fontStyle: "italic",
  },
  tdNum: {
    textAlign: "center", padding: "6px 4px", fontWeight: "bold",
    color: "#5a1826", borderRight: "1px solid #e5e7eb", verticalAlign: "top",
  },
  tdData: { padding: "6px 4px", borderRight: "1px solid #e5e7eb", verticalAlign: "top" },
  tdDia: {
    textAlign: "center", padding: "6px 2px", color: "#6b7280", fontSize: 11,
    borderRight: "1px solid #e5e7eb", verticalAlign: "top",
  },
  tdTexto: { padding: "4px 6px", borderRight: "1px solid #e5e7eb", verticalAlign: "top" },
  tdCarga: { padding: "4px 2px", borderRight: "1px solid #e5e7eb", verticalAlign: "top" },
  tdAcoes: { textAlign: "center", padding: "6px 2px", verticalAlign: "top", whiteSpace: "nowrap" },
  selectMesTabela: {
    padding: "4px 4px", borderRadius: 4, border: "1px solid #d1d5db",
    fontSize: 12, background: "#fff", width: 96,
  },
  inputDiaTabela: {
    width: 42, padding: "4px 4px", borderRadius: 4, border: "1px solid #d1d5db",
    fontSize: 12, textAlign: "center",
  },
  textareaTabela: {
    width: "100%", padding: "6px 8px", fontSize: 12, borderRadius: 4,
    border: "1px solid #d1d5db", boxSizing: "border-box", resize: "vertical",
    fontFamily: "Arial, sans-serif", lineHeight: 1.4, background: "#fffefb",
  },
  inputCarga: {
    width: "100%", padding: "6px 2px", borderRadius: 4, border: "1px solid #d1d5db",
    fontSize: 12, textAlign: "center", boxSizing: "border-box",
  },
  btnDuplicar: {
    padding: "4px 6px", background: "#e0f2fe", color: "#0369a1",
    border: "none", borderRadius: 4, cursor: "pointer", fontWeight: "bold", marginRight: 4,
  },
  btnRemover: {
    padding: "4px 6px", background: "#fee2e2", color: "#b91c1c",
    border: "none", borderRadius: 4, cursor: "pointer", fontWeight: "bold",
  },
  footer: {
    display: "flex", justifyContent: "space-between",
    padding: "10px 20px", background: "#f3f4f6",
    color: "#6b7280", fontSize: 12, letterSpacing: 1,
    borderTop: "1px solid #d1d5db",
  },
};