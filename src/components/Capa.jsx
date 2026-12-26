import { useState } from "react";
import logo from "../assets/brasao-ive.png";

export default function Capa({ turma, onSalvar }) {
  const [form, setForm] = useState(turma || {
    escola: "Colégio Maria Mãe do Verbo Encarnado",
    professor: "",
    nivelModalidade: "Fundamental II",
    disciplina: "",
    classe: "20227",
    ano: 2026,
    turno: "Manhã",
    anoSérie: "6º ano",
    turma: "S",
  });

  const disciplinas = [
    "Português", "Matemática", "Geografia", "Ciências", "História",
    "Inglês", "Artes", "Latim", "Educação Física",
    "Ensino Religioso", "Música",
  ];

  const turnos = ["Manhã", "Tarde", "Noite"];

  const professoresSalvos = JSON.parse(
  localStorage.getItem("lista_professores") ||
  JSON.stringify([
    { id: 1, nome: "Ir. Passionis" },
    { id: 2, nome: "Ir. Piedade" },
    { id: 3, nome: "Ir. Family" },
  ])
);

  function set(k, v) {
    setForm(f => ({ ...f, [k]: v }));
  }

  return (
    <div style={styles.capa}>
      {/* Cabeçalho bordô */}
      <div style={styles.header}>
        <img src={logo} alt="Brasão IVE" style={styles.logo} />
        <h1 style={styles.titulo}>COLÉGIO MARIA MÃE DO VERBO ENCARNADO</h1>
        <p style={styles.subtitulo}>Instituto do Verbo Encarnado</p>
        <h2 style={styles.diario}>DIÁRIO DE CLASSE</h2>
      </div>

      {/* Corpo branco */}
      <div style={styles.body}>
        {/* Escola */}
        <div style={styles.field}>
          <label style={styles.label}>Escola</label>
          <input
            style={styles.input}
            type="text"
            value={form.escola}
            onChange={e => set("escola", e.target.value)}
          />
        </div>

        {/* Professor(a) - editável com sugestões do cadastro */}
        <div style={styles.field}>
          <label style={styles.label}>Professor(a)</label>
          <input
            style={styles.input}
            type="text"
            list="lista-professoras"
            placeholder="Digite ou selecione o nome..."
            value={form.professor}
            onChange={e => set("professor", e.target.value)}
          />
          <datalist id="lista-professoras">
            {professoresSalvos.map(p => (
              <option key={p.id} value={p.nome} />
            ))}
          </datalist>
        </div>

        {/* Nível de Ensino / Modalidade */}
        <div style={styles.field}>
          <label style={styles.label}>Nível de Ensino / Modalidade</label>
          <input
            style={styles.input}
            type="text"
            placeholder="Ex.: Educação Infantil / Fundamental I / Fundamental II"
            value={form.nivelModalidade}
            onChange={e => set("nivelModalidade", e.target.value)}
          />
        </div>

        {/* Disciplina */}
        <div style={styles.field}>
          <label style={styles.label}>Disciplina</label>
          <select
            style={styles.input}
            value={form.disciplina}
            onChange={e => set("disciplina", e.target.value)}
          >
            <option value="">Selecione...</option>
            {disciplinas.map(op => (
              <option key={op}>{op}</option>
            ))}
          </select>
        </div>

        {/* Classe */}
        <div style={styles.field}>
          <label style={styles.label}>Classe</label>
          <input
            style={styles.input}
            type="text"
            value={form.classe}
            onChange={e => set("classe", e.target.value)}
          />
        </div>

        {/* Ano */}
        <div style={styles.field}>
          <label style={styles.label}>Ano</label>
          <input
            style={styles.input}
            type="number"
            value={form.ano}
            onChange={e => set("ano", e.target.value)}
          />
        </div>

        {/* Turno */}
        <div style={styles.field}>
          <label style={styles.label}>Turno</label>
          <select
            style={styles.input}
            value={form.turno}
            onChange={e => set("turno", e.target.value)}
          >
            <option value="">Selecione...</option>
            {turnos.map(op => (
              <option key={op}>{op}</option>
            ))}
          </select>
        </div>

        {/* Ano/Série */}
        <div style={styles.field}>
          <label style={styles.label}>Ano/Série</label>
          <input
            style={styles.input}
            type="text"
            list="lista-series"
            placeholder="Ex.: Pré I, 1º ano, 6º ano, 9º ano..."
            value={form.anoSérie}
            onChange={e => set("anoSérie", e.target.value)}
          />
          <datalist id="lista-series">
            <option value="Pré I" />
            <option value="Pré II" />
            <option value="1º ano" />
            <option value="2º ano" />
            <option value="3º ano" />
            <option value="4º ano" />
            <option value="5º ano" />
            <option value="6º ano" />
            <option value="7º ano" />
            <option value="8º ano" />
            <option value="9º ano" />
          </datalist>
        </div>

        {/* Turma */}
        <div style={styles.field}>
          <label style={styles.label}>Turma</label>
          <input
            style={styles.input}
            type="text"
            value={form.turma}
            onChange={e => set("turma", e.target.value)}
          />
        </div>

        <button style={styles.botao} onClick={() => onSalvar?.(form)}>
          SALVAR IDENTIFICAÇÃO
        </button>
      </div>

      {/* Rodapé */}
      <div style={styles.footer}>
        <span>TOTUS TUUS</span>
      </div>
    </div>
  );
}

const styles = {
  capa: {
    maxWidth: 720, margin: "0 auto", background: "#fff",
    border: "1px solid #d1d5db", borderRadius: 10, overflow: "hidden",
    fontFamily: "Arial, sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.12)",
  },
  header: {
    background: "#5a1826", color: "#fff", textAlign: "center",
    padding: "24px 16px", borderBottom: "4px solid #3d0f19",
  },
  logo: { width: 120, marginBottom: 8, background: "#fff", padding: 6, borderRadius: 6 },
  titulo: { fontSize: 20, margin: "4px 0", letterSpacing: 1, color: "#fff" },
  subtitulo: { fontSize: 13, color: "#e6cfd4", margin: 0 },
  diario: {
    fontSize: 16, marginTop: 16, padding: "6px 12px",
    border: "1px solid #e6cfd4", display: "inline-block", borderRadius: 4,
    color: "#fff",
  },
  body: { padding: "24px 32px" },
  field: { marginBottom: 14 },
  label: { display: "block", color: "#6b7280", fontSize: 13, marginBottom: 4 },
  input: {
    width: "100%", padding: "10px 12px", fontSize: 15,
    border: "1px solid #d1d5db", borderRadius: 6, background: "#f9fafb",
    boxSizing: "border-box",
  },
  botao: {
    marginTop: 20, width: "100%", padding: "12px",
    background: "#5a1826", color: "#fff", border: "none",
    borderRadius: 6, fontSize: 15, fontWeight: "bold", cursor: "pointer",
  },
  footer: {
    background: "#f3f4f6", textAlign: "center", padding: "10px",
    color: "#6b7280", fontSize: 12, letterSpacing: 2,
    borderTop: "1px solid #d1d5db",
  },
};