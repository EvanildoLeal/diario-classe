import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { isCoordenacao, listarTurmasDoUsuario } from "./firestore";
import Login from "./components/Login";
import Capa from "./components/Capa";
import Chamada from "./components/Chamada";
import Professores from "./components/Professores";
import Frequencia from "./components/Frequencia";
import Conteudo from "./components/Conteudo";
import Avaliacoes from "./components/Avaliacoes";
import Ocorrencias from "./components/Ocorrencias";
import Tarjeta from "./components/Tarjeta";
import Boletim from "./components/Boletim";

export default function App() {
  const [usuario, setUsuario] = useState(undefined);
  const [coord, setCoord] = useState(false);
  const [turmas, setTurmas] = useState([]);
  const [turmaAtiva, setTurmaAtiva] = useState(null);
  const [aba, setAba] = useState("capa");

  useEffect(() => {
    const cancelar = onAuthStateChanged(auth, async (u) => {
      setUsuario(u);
      if (u) {
        const isCoord = await isCoordenacao(u.uid);
        setCoord(isCoord);
        const lista = await listarTurmasDoUsuario(u.uid, isCoord);
        setTurmas(lista);
        if (lista.length > 0) setTurmaAtiva(lista[0]);
      } else {
        setCoord(false);
        setTurmas([]);
        setTurmaAtiva(null);
      }
    });
    return () => cancelar();
  }, []);

  if (usuario === undefined) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Arial" }}>
        Carregando...
      </div>
    );
  }

  if (!usuario) return <Login onLogin={(u) => setUsuario(u)} />;

  const botao = (id, label) => (
    <button
      onClick={() => setAba(id)}
      style={{
        padding: "8px 14px", borderRadius: 6, border: "none", cursor: "pointer",
        background: aba === id ? "#5a1826" : "#e5e7eb",
        color: aba === id ? "#fff" : "#374151", fontWeight: "bold", fontSize: 13,
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ background: "#f3f4f6", minHeight: "100vh", padding: 24 }}>
      {/* Barra superior com seletor de turma, professora e usuário */}
      <div style={{ maxWidth: 1300, margin: "0 auto 12px", display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <span style={{ fontSize: 13, color: "#374151", fontWeight: "bold" }}>Turma ativa:</span>

        <select
          value={turmaAtiva?.id || ""}
          onChange={e => {
            const t = turmas.find(t => t.id === e.target.value);
            setTurmaAtiva(t || null);
          }}
          style={{
            padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db",
            fontWeight: "bold", fontSize: 13, background: "#fff", minWidth: 300,
          }}
        >
          {turmas.length === 0 && <option value="">— nenhuma turma cadastrada —</option>}
          {turmas.map(t => (
            <option key={t.id} value={t.id}>
              {t.ano} • {t.nivelModalidade} • {t.anoSérie} • Turma {t.turma} • {t.disciplina || "—"} • Prof(a): {t.professor || "—"}
            </option>
          ))}
        </select>

        {turmaAtiva && (
          <span style={{
            fontSize: 12, background: "#fef3c7", color: "#78350f",
            padding: "4px 10px", borderRadius: 12, fontWeight: "bold",
          }}>
            👩‍🏫 {turmaAtiva.professor || "Sem professora vinculada"}
          </span>
        )}

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, color: "#6b7280" }}>
            {usuario.email} {coord && "(Coordenação)"}
          </span>
          <button
            onClick={() => signOut(auth)}
            style={{
              padding: "6px 12px", background: "#3d0f19", color: "#fff",
              border: "none", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: "bold",
            }}
          >
            Sair
          </button>
        </div>
      </div>

      {/* Abas (Professores e Boletim só para coordenação) */}
      <div style={{ maxWidth: 1300, margin: "0 auto 12px", display: "flex", gap: 8, flexWrap: "wrap" }}>
        {botao("capa", "Capa")}
        {botao("chamada", "Chamada / Alunos")}
        {coord && botao("professores", "Professores")}
        {botao("frequencia", "Frequência")}
        {botao("conteudo", "Conteúdo Programático")}
        {botao("avaliacoes", "Avaliações")}
        {botao("ocorrencias", "Ocorrências")}
        {botao("tarjeta", "Tarjeta")}
        {coord && botao("boletim", "Boletim")}
      </div>

      {/* Conteúdo da aba */}
      {aba === "capa" && (
        <Capa
          usuario={usuario}
          turma={turmaAtiva}
          onTurmaSalva={async (turmaId) => {
            const lista = await listarTurmasDoUsuario(usuario.uid, coord);
            setTurmas(lista);
            const nova = lista.find(t => t.id === turmaId);
            setTurmaAtiva(nova || lista[0] || null);
          }}
        />
      )}
      {aba === "chamada" && <Chamada turma={turmaAtiva} />}
      {coord && aba === "professores" && <Professores usuario={usuario} />}
      {aba === "frequencia" && <Frequencia turma={turmaAtiva} />}
      {aba === "conteudo" && <Conteudo turma={turmaAtiva} />}
      {aba === "avaliacoes" && <Avaliacoes turma={turmaAtiva} />}
      {aba === "ocorrencias" && <Ocorrencias turma={turmaAtiva} />}
      {aba === "tarjeta" && <Tarjeta turma={turmaAtiva} />}
      {coord && aba === "boletim" && <Boletim turma={turmaAtiva} />}
    </div>
  );
}