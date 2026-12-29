import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/brasao-ive.png";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, senha);
      onLogin(result.user);
    } catch (err) {
      console.error(err);
      setErro("E-mail ou senha inválidos. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div style={styles.fundo}>
      <form style={styles.card} onSubmit={entrar}>
        <img src={logo} alt="Brasão IVE" style={styles.logo} />
        <h1 style={styles.titulo}>COLÉGIO MARIA MÃE DO VERBO ENCARNADO</h1>
        <p style={styles.subtitulo}>Diário de Classe Digital</p>

        <div style={styles.campo}>
          <label style={styles.label}>E-mail</label>
          <input
            style={styles.input}
            type="email"
            placeholder="seu.email@exemplo.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>

        <div style={styles.campo}>
          <label style={styles.label}>Senha</label>
          <input
            style={styles.input}
            type="password"
            placeholder="••••••"
            value={senha}
            onChange={e => setSenha(e.target.value)}
            required
          />
        </div>

        {erro && <p style={styles.erro}>{erro}</p>}

        <button style={styles.botao} type="submit" disabled={carregando}>
          {carregando ? "Entrando..." : "ENTRAR"}
        </button>

        <p style={styles.rodape}>TOTUS TUUS</p>
      </form>
    </div>
  );
}

const styles = {
  fundo: {
    minHeight: "100vh", display: "flex", alignItems: "center",
    justifyContent: "center", background: "#5a1826", padding: 20,
    fontFamily: "Arial, sans-serif",
  },
  card: {
    background: "#fff", borderRadius: 12, padding: "32px 28px",
    width: "100%", maxWidth: 400, boxShadow: "0 8px 24px rgba(0,0,0,.3)",
    textAlign: "center",
  },
  logo: { width: 90, marginBottom: 8 },
  titulo: { fontSize: 14, margin: "4px 0", color: "#3d0f19", letterSpacing: 0.5 },
  subtitulo: { fontSize: 13, color: "#6b7280", margin: "0 0 20px" },
  campo: { textAlign: "left", marginBottom: 14 },
  label: { display: "block", fontSize: 13, color: "#374151", marginBottom: 4, fontWeight: "bold" },
  input: {
    width: "100%", padding: "10px 12px", fontSize: 14,
    border: "1px solid #d1d5db", borderRadius: 6, boxSizing: "border-box",
    background: "#f9fafb",
  },
  erro: { color: "#b91c1c", fontSize: 13, margin: "8px 0" },
  botao: {
    width: "100%", padding: "12px", background: "#5a1826", color: "#fff",
    border: "none", borderRadius: 6, fontWeight: "bold", fontSize: 15,
    cursor: "pointer", marginTop: 8,
  },
  rodape: {
    marginTop: 20, fontSize: 11, color: "#9ca3af", letterSpacing: 2,
  },
};