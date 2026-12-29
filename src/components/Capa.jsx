import { useState, useEffect } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";
import logo from "../assets/brasao-ive.png";
import { salvarTurma } from "../firestore";

const NIVEIS = [
  { sigla: "I", nome: "Infantil" },
  { sigla: "F I", nome: "Fundamental I (1º ao 5º ano)" },
  { sigla: "F II", nome: "Fundamental II (6º ao 9º ano)" },
];

export default function Capa({ turma, usuario, onTurmaSalva }) {
  const [form, setForm] = useState(turma || {
    escola: "Colégio Maria Mãe do Verbo Encarnado",
    professor: "",
    nivelModalidade: "F II",
    disciplina: "",
    ano: 2026,
    turno: "Manhã",
    anoSérie: "6º ano",
    turma: "A",
  });

  const [salvando, setSalvando] = useState(false);
  const [professores, setProfessores] = useState([]);

  useEffect(() => {
    async function carregar() {
      try {
        const q = query(collection(db, "usuarios"), where("perfil", "==", "professor"));
        const snap = await getDocs(q);
        const lista = snap.docs.map(d => d.data());
        setProfessores(lista);

        // Se o campo professor estiver vazio, busca o nome real pelo e-mail da usuária logada
        if (usuario && !form.professor) {
          const encontrada = lista.find(
            p => (p.email || "").toLowerCase() === (usuario.email || "").toLowerCase()
          );
          if (encontrada && encontrada.nome) {
            setForm(f => ({ ...f, professor: encontrada.nome }));
          }
        }
      } catch (err) {
        console.error("Erro ao carregar professores:", err);
      }
    }
    carregar();
  }, [usuario]);

  const disciplinas = [
    "Língua Portuguesa", "Matemática", "História", "Ciências", "Geografia",
    "Ens. Religioso", "Ens. Musical", "Inglês", "Latim", "Artes", "Ed. Física",
  ];

  const turnos = ["Manhã", "Tarde", "Noite"];

  const seriesPorNivel = {
    "I": ["Maternal", "Pré I", "Pré II"],
    "F I": ["1º ano", "2º ano", "3º ano", "4º ano", "5º ano"],
    "F II": ["6º ano", "7º ano", "8º ano", "9º ano"],
  };

  function set(k, v) {
    setForm(f => {
      const novo = { ...f, [k]: v };
      if (k === "nivelModalidade") {
        const opcoes = seriesPorNivel[v] || [];
        if (opcoes.length > 0 && !opcoes.includes(novo.anoSérie)) {
          novo.anoSérie = opcoes[0];
        }
      }
      return novo;
    });
  }

  async function salvar() {
    if (!usuario) return;
    setSalvando(true);
    try {
      const turmaId = await salvarTurma(usuario.uid, usuario.email, form);
      localStorage.setItem("capa_identificacao", JSON.stringify(form));
      onTurmaSalva?.(turmaId);
      alert("Identificação salva na nuvem!");
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div style={styles.capa}>
      <div style={styles.header}>
        <img src={logo} alt="Brasão IVE" style={styles.logo} />
        <h1 style={styles.titulo}>COLÉGIO MARIA MÃE DO VERBO ENCARNADO</h1>
        <p style={styles.subtitulo}>Instituto do Verbo Encarnado</p>
        <h2 style={styles.diario}>DIÁRIO DE CLASSE</h2>
      </div>

      <div style={styles.body}>
        <div style={styles.field}>
          <label style={styles.label}>Escola</label>
          <input
            style={{ ...styles.input, textAlign: "center", fontWeight: "bold" }}
            value={form.escola}
            onChange={e => set("escola", e.target.value)}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Professor(a)</label>
          <input
            style={styles.input}
            list="lista-professoras"
            placeholder="Digite ou selecione o nome..."
            value={form.professor}
            onChange={e => set("professor", e.target.value)}
          />
          <datalist id="lista-professoras">
            {professores.map((p, i) => (
              <option key={i} value={p.nome} />
            ))}
          </datalist>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Nível de Ensino / Modalidade</label>
          <select style={styles.input} value={form.nivelModalidade} onChange={e => set("nivelModalidade", e.target.value)}>
            {NIVEIS.map(n => (
              <option key={n.sigla} value={n.sigla}>{n.sigla} — {n.nome}</option>
            ))}
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Disciplina</label>
          <select style={styles.input} value={form.disciplina} onChange={e => set("disciplina", e.target.value)}>
            <option value="">Selecione...</option>
            {disciplinas.map(op => <option key={op}>{op}</option>)}
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Ano</label>
          <input style={styles.input} type="number" value={form.ano} onChange={e => set("ano", e.target.value)} />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Turno</label>
          <select style={styles.input} value={form.turno} onChange={e => set("turno", e.target.value)}>
            {turnos.map(op => <option key={op}>{op}</option>)}
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Ano/Série</label>
          <select style={styles.input} value={form.anoSérie} onChange={e => set("anoSérie", e.target.value)}>
            {(seriesPorNivel[form.nivelModalidade] || []).map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Turma</label>
          <input style={styles.input} value={form.turma} onChange={e => set("turma", e.target.value)} />
        </div>

        <button style={styles.botao} onClick={salvar} disabled={salvando}>
          {salvando ? "SALVANDO..." : "SALVAR IDENTIFICAÇÃO"}
        </button>
      </div>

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
    border: "1px solid #e6cfd4", display: "inline-block", borderRadius: 4, color: "#fff",
  },
  body: { padding: "24px 32px" },
  field: { marginBottom: 14 },
  label: { display: "block", color: "#6b7280", fontSize: 13, marginBottom: 4, textAlign: "center" },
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
    color: "#6b7280", fontSize: 12, letterSpacing: 2, borderTop: "1px solid #d1d5db",
  },
};