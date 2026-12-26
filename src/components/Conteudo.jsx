import { useState, useEffect } from "react";

export default function Conteudo() {
  const [bimestre, setBimestre] = useState("1");
  const [ano, setAno] = useState(2026);

  const chave = `conteudo_${ano}_bim${bimestre}`;

  const [registros, setRegistros] = useState(() => {
    const salvo = localStorage.getItem(chave);
    return salvo ? JSON.parse(salvo) : [
      { id: Date.now(), mes: "", dia: "", texto: "" }
    ];
  });

  useEffect(() => {
    const salvo = localStorage.getItem(chave);
    if (salvo) {
      setRegistros(JSON.parse(salvo));
    } else {
      setRegistros([{ id: Date.now(), mes: "", dia: "", texto: "" }]);
    }
  }, [chave]);

  useEffect(() => {
    localStorage.setItem(chave, JSON.stringify(registros));
  }, [registros, chave]);

  function adicionarLinha() {
    setRegistros(r => [...r, { id: Date.now(), mes: "", dia: "", texto: "" }]);
  }

  function removerLinha(id) {
    if (!window.confirm("Apagar este registro de conteúdo?")) return;
    setRegistros(r => r.filter(item => item.id !== id));
  }

  function atualizar(id, campo, valor) {
    setRegistros(r =>
      r.map(item => (item.id === id ? { ...item, [campo]: valor } : item))
    );
  }

  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  // Divide os registros em 2 colunas (como no diário de papel)
  const metade = Math.ceil(registros.length / 2) || 1;
  const coluna1 = registros.slice(0, metade);
  const coluna2 = registros.slice(metade);

  function renderColuna(lista) {
    return lista.map(item => (
      <div key={item.id} style={styles.blocoRegistro}>
        <div style={styles.linhaData}>
          <select
            style={styles.selectMes}
            value={item.mes}
            onChange={e => atualizar(item.id, "mes", e.target.value)}
          >
            <option value="">Mês...</option>
            {meses.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          <input
            style={styles.inputDia}
            type="number"
            min={1}
            max={31}
            placeholder="Dia"
            value={item.dia}
            onChange={e => atualizar(item.id, "dia", e.target.value)}
          />

          <button
            style={styles.btnRemover}
            onClick={() => removerLinha(item.id)}
            title="Apagar este registro"
          >
            ✕
          </button>
        </div>

        <textarea
          style={styles.textarea}
          rows={6}
          placeholder="Descreva o conteúdo programático e as atividades desenvolvidas com a turma neste dia..."
          value={item.texto}
          onChange={e => atualizar(item.id, "texto", e.target.value)}
        />
      </div>
    ));
  }

  return (
    <div style={styles.wrapper}>
      {/* Cabeçalho bordô */}
      <div style={styles.header}>
        <h2 style={styles.titulo}>
          RESUMO DO CONTEÚDO PROGRAMÁTICO E DAS ATIVIDADES DESENVOLVIDAS
        </h2>
      </div>

      {/* Filtros de Bimestre e Ano */}
      <div style={styles.filtros}>
        <label style={styles.filtroLabel}>
          Bimestre:
          <select
            value={bimestre}
            onChange={e => setBimestre(e.target.value)}
            style={styles.selectFiltro}
          >
            <option value="1">1º Bimestre</option>
            <option value="2">2º Bimestre</option>
            <option value="3">3º Bimestre</option>
            <option value="4">4º Bimestre</option>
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

        <button style={styles.btnAdd} onClick={adicionarLinha}>
          + Adicionar registro do dia
        </button>
      </div>

      {/* Área de escrita em 2 colunas como no diário físico */}
      <div style={styles.areaDuasColunas}>
        <div style={styles.coluna}>{renderColuna(coluna1)}</div>
        <div style={styles.coluna}>{renderColuna(coluna2)}</div>
      </div>

      {/* Rodapé */}
      <div style={styles.footer}>
        <span>{registros.length} registro(s) neste bimestre</span>
        <span>TOTUS TUUS</span>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: 1100, margin: "24px auto 0", background: "#fff",
    border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden",
    fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)",
  },
  header: {
    background: "#5a1826", color: "#fff", padding: "16px 20px",
    textAlign: "center", borderBottom: "4px solid #3d0f19",
  },
  titulo: {
    margin: 0, fontSize: 15, letterSpacing: 0.5, color: "#fff",
    lineHeight: 1.4,
  },
  filtros: {
    display: "flex", gap: 16, padding: "12px 20px",
    background: "#fafafa", borderBottom: "1px solid #e5e7eb",
    flexWrap: "wrap", alignItems: "center",
  },
  filtroLabel: {
    display: "flex", alignItems: "center", gap: 6,
    fontSize: 14, color: "#374151",
  },
  selectFiltro: {
    padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#fff",
  },
  inputAno: {
    width: 85, padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db",
  },
  btnAdd: {
    marginLeft: "auto", padding: "8px 16px",
    background: "#5a1826", color: "#fff", border: "none",
    borderRadius: 6, fontWeight: "bold", cursor: "pointer", fontSize: 13,
  },
  areaDuasColunas: {
    display: "grid", gridTemplateColumns: "1fr 1fr",
    gap: 0, background: "#f9fafb",
  },
  coluna: {
    padding: 14,
    borderRight: "1px solid #e5e7eb",
  },
  blocoRegistro: {
    background: "#fff", border: "1px solid #d1d5db",
    borderRadius: 8, padding: 10, marginBottom: 14,
    boxShadow: "0 1px 3px rgba(0,0,0,.05)",
  },
  linhaData: {
    display: "flex", gap: 6, marginBottom: 8, alignItems: "center",
  },
  selectMes: {
    flex: 1, padding: "6px 8px", borderRadius: 5,
    border: "1px solid #d1d5db", fontSize: 13, background: "#f9fafb",
  },
  inputDia: {
    width: 60, padding: "6px 8px", borderRadius: 5,
    border: "1px solid #d1d5db", fontSize: 13, textAlign: "center", background: "#f9fafb",
  },
  btnRemover: {
    padding: "5px 9px", background: "#fee2e2", color: "#b91c1c",
    border: "none", borderRadius: 5, cursor: "pointer", fontWeight: "bold",
  },
  textarea: {
    width: "100%", padding: "8px 10px", fontSize: 13,
    border: "1px solid #d1d5db", borderRadius: 6,
    boxSizing: "border-box", resize: "vertical",
    fontFamily: "Arial, sans-serif", lineHeight: 1.5,
    background: "#fffefb", // tom leve de papel
  },
  footer: {
    display: "flex", justifyContent: "space-between",
    padding: "10px 20px", background: "#f3f4f6",
    color: "#6b7280", fontSize: 12, letterSpacing: 1,
    borderTop: "1px solid #d1d5db",
  },
};