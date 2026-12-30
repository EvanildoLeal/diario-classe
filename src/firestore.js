import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export function gerarChaveTurma(capa) {
  return [
    capa.ano,
    capa.nivelModalidade,
    (capa.anoSérie || "").replace(/\s+/g, ""),
    capa.turma,
    (capa.disciplina || "").replace(/\s+/g, ""),
  ].join("_");
}

export async function isCoordenacao(uid) {
  try {
    const snap = await getDoc(doc(db, "usuarios", uid));
    return snap.exists() && snap.data().perfil === "coordenacao";
  } catch {
    return false;
  }
}

/**
 * Salva a turma.
 * - Se receber `professorUid` (coordenação escolheu uma professora), usa esse UID.
 * - Se não receber, usa o UID de quem está logado (professora criando a própria turma).
 */
export async function salvarTurma(usuario, emailUsuario, capa, professorUid = null, professorEmail = null) {
  const professorId = professorUid || usuario.uid;
  const emailDono = professorEmail || emailUsuario;

  const turmaId = `${professorId}_${gerarChaveTurma(capa)}`;

  await setDoc(
    doc(db, "turmas", turmaId),
    {
      professorId,
      professorEmail: emailDono,
      escola: capa.escola,
      professor: capa.professor,
      nivelModalidade: capa.nivelModalidade,
      disciplina: capa.disciplina,
      ano: capa.ano,
      turno: capa.turno,
      anoSérie: capa.anoSérie,
      turma: capa.turma,
      atualizadoEm: serverTimestamp(),
    },
    { merge: true }
  );

  return turmaId;
}

export async function listarTurmasDoUsuario(uid, isCoord) {
  const col = collection(db, "turmas");
  const q = isCoord ? col : query(col, where("professorId", "==", uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function salvarAlunos(turmaId, alunos) {
  const colRef = collection(db, "turmas", turmaId, "alunos");
  const existentes = await getDocs(colRef);
  const idsNovos = new Set(alunos.map(a => String(a.id)));

  for (const docSnap of existentes.docs) {
    if (!idsNovos.has(docSnap.id)) {
      await deleteDoc(docSnap.ref);
    }
  }

  for (const aluno of alunos) {
    await setDoc(doc(colRef, String(aluno.id)), {
      numero: aluno.numero,
      nome: aluno.nome,
    });
  }
}

export async function carregarAlunos(turmaId) {
  const snap = await getDocs(collection(db, "turmas", turmaId, "alunos"));
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => Number(a.numero) - Number(b.numero));
}

export async function salvarDocTurma(turmaId, subcolecao, docId, dados) {
  await setDoc(
    doc(db, "turmas", turmaId, subcolecao, docId),
    { ...dados, atualizadoEm: serverTimestamp() },
    { merge: true }
  );
}

export async function carregarDocTurma(turmaId, subcolecao, docId) {
  const snap = await getDoc(doc(db, "turmas", turmaId, subcolecao, docId));
  return snap.exists() ? snap.data() : null;
}

export async function carregarColecaoTurma(turmaId, subcolecao) {
  const snap = await getDocs(collection(db, "turmas", turmaId, subcolecao));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function listarProfessores() {
  const snap = await getDocs(collection(db, "usuarios"));
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(u => u.perfil === "professor")
    .sort((a, b) => (a.nome || "").localeCompare(b.nome || ""));
}