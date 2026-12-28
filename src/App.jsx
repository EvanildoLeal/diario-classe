import { useState } from "react";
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
  const [aba, setAba] = useState("capa");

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
      <div style={{ maxWidth: 1300, margin: "0 auto 12px", display: "flex", gap: 8, flexWrap: "wrap" }}>
        {botao("capa", "Capa")}
        {botao("chamada", "Chamada / Alunos")}
        {botao("professores", "Professores")}
        {botao("frequencia", "Frequência")}
        {botao("conteudo", "Conteúdo Programático")}
        {botao("avaliacoes", "Avaliações")}
        {botao("ocorrencias", "Ocorrências")}
        {botao("tarjeta", "Tarjeta")}
        {botao("boletim", "Boletim")}
      </div>

      {aba === "capa" && (
        <Capa
          onSalvar={(dados) => {
            localStorage.setItem("capa_identificacao", JSON.stringify(dados));
            alert("Identificação salva!");
          }}
        />
      )}
      {aba === "chamada" && <Chamada />}
      {aba === "professores" && <Professores />}
      {aba === "frequencia" && <Frequencia />}
      {aba === "conteudo" && <Conteudo />}
      {aba === "avaliacoes" && <Avaliacoes />}
      {aba === "ocorrencias" && <Ocorrencias />}
      {aba === "tarjeta" && <Tarjeta />}
      {aba === "boletim" && <Boletim />}
    </div>
  );
}