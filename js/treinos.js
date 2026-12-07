import { db } from "./firebase-config.js";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const USER_ID = "usuario_padrao";
const containerTreinos = document.getElementById("lista-treinos-container");

// Modal Detalhes & Cronômetro
const modalDetalhes = document.getElementById("modal-detalhes-treino");
const detalhesTitulo = document.getElementById("detalhes-titulo");
const detalhesDia = document.getElementById("detalhes-dia");
const detalhesExercicios = document.getElementById("detalhes-exercicios");
const btnFecharDetalhes = document.getElementById("btn-fechar-detalhes");

const cronometroDisplay = document.getElementById("cronometro-display");
const btnCronometroToggle = document.getElementById("btn-cronometro-toggle");
const btnCronometroReset = document.getElementById("btn-cronometro-reset");

// Modal Cadastro
const modalCadastro = document.getElementById("modal-cadastrar-treino");
const btnAbrirCadastro = document.getElementById("btn-abrir-cadastro-treino");
const btnFecharCadastro = document.getElementById("btn-fechar-cadastro");
const formCadastro = document.getElementById("form-cadastrar-treino");
const selectDia = document.getElementById("select-dia-treino");
const inputNomeTreino = document.getElementById("input-nome-treino");
const inputExerciciosTreino = document.getElementById("input-exercicios-treino");
const erroCadastro = document.getElementById("erro-cadastro-treino");
const sucessoCadastro = document.getElementById("sucesso-cadastro-treino");

let treinosCarregados = [];
let segundosCronometro = 0;
let intervaloCronometro = null;

// Formata segundos em MM:SS
function formatarTempo(totalSegundos) {
  const minutos = String(Math.floor(totalSegundos / 60)).padStart(2, "0");
  const segundos = String(totalSegundos % 60).padStart(2, "0");
  return `${minutos}:${segundos}`;
}

function atualizarDisplayCronometro() {
  cronometroDisplay.textContent = formatarTempo(segundosCronometro);
}

// Controles do cronômetro
btnCronometroToggle.addEventListener("click", () => {
  if (intervaloCronometro) {
    clearInterval(intervaloCronometro);
    intervaloCronometro = null;
    btnCronometroToggle.textContent = "Retomar";
  } else {
    intervaloCronometro = setInterval(() => {
      segundosCronometro += 1;
      atualizarDisplayCronometro();
    }, 1000);
    btnCronometroToggle.textContent = "Pausar";
  }
});

btnCronometroReset.addEventListener("click", () => {
  clearInterval(intervaloCronometro);
  intervaloCronometro = null;
  segundosCronometro = 0;
  atualizarDisplayCronometro();
  btnCronometroToggle.textContent = "Iniciar";
});

// Abre modal de detalhes de um treino
function abrirModalDetalhes(treino) {
  detalhesTitulo.textContent = treino.titulo;
  detalhesDia.textContent = treino.diaSemana;
  detalhesExercicios.innerHTML = "";

  treino.exercicios.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    detalhesExercicios.appendChild(li);
  });

  modalDetalhes.hidden = false;
  requestAnimationFrame(() => modalDetalhes.classList.add("is-open"));
}

function fecharModalDetalhes() {
  modalDetalhes.classList.remove("is-open");
  setTimeout(() => {
    modalDetalhes.hidden = true;
  }, 250);
}

btnFecharDetalhes.addEventListener("click", fecharModalDetalhes);

// Renderiza os cards de treino na tela
function renderizarTreinos(listaTreinos) {
  containerTreinos.innerHTML = "";

  listaTreinos.forEach((treino, index) => {
    const secao = document.createElement("section");
    secao.className = "dashboard-section";

    const h2 = document.createElement("h2");
    h2.className = "section-label";
    h2.textContent = treino.diaSemana;

    const article = document.createElement("article");
    article.className = "card card-green treino-card";

    const h3 = document.createElement("h3");
    h3.className = "treino-titulo";
    h3.textContent = treino.titulo;

    const ul = document.createElement("ul");
    ul.className = "exercicios-lista";

    treino.exercicios.forEach((ex) => {
      const li = document.createElement("li");
      li.textContent = ex;
      ul.appendChild(li);
    });

    const btnDetalhes = document.createElement("button");
    btnDetalhes.type = "button";
    btnDetalhes.className = "btn btn-detalhes";
    btnDetalhes.textContent = "Ver detalhes";
    btnDetalhes.addEventListener("click", () => abrirModalDetalhes(treino));

    article.append(h3, ul, btnDetalhes);
    secao.append(h2, article);
    containerTreinos.appendChild(secao);
  });
}

// Busca os treinos do Firestore
async function carregarTreinosFirebase() {
  try {
    const treinosRef = collection(db, "usuarios", USER_ID, "treinos");
    const snapshot = await getDocs(treinosRef);

    if (!snapshot.empty) {
      treinosCarregados = snapshot.docs.map((docItem) => {
        const dados = docItem.data();
        const listaFormatada = Array.isArray(dados.exercicios)
          ? dados.exercicios.map((ex) =>
              typeof ex === "string" ? ex : `${ex.nome}: ${ex.carga}KG`
            )
          : [];
        return {
          id: docItem.id,
          diaSemana: dados.diaSemana || "Dia não informado",
          titulo: dados.titulo || "Treino",
          exercicios: listaFormatada
        };
      });
      renderizarTreinos(treinosCarregados);
    } else {
      // Captura os exemplos estáticos caso o Firebase ainda não tenha documentos
      treinosCarregados = Array.from(containerTreinos.querySelectorAll(".treino-card")).map(
        (card, idx) => {
          const secao = card.closest("section");
          return {
            id: `exemplo-${idx}`,
            diaSemana: secao ? secao.querySelector("h2").textContent : "Segunda-feira",
            titulo: card.querySelector(".treino-titulo").textContent,
            exercicios: Array.from(card.querySelectorAll("li")).map((li) => li.textContent)
          };
        }
      );
      renderizarTreinos(treinosCarregados);
    }
  } catch (erro) {
    console.error("Erro ao carregar treinos do Firebase:", erro);
  }
}

// Modal de cadastrar treino
btnAbrirCadastro.addEventListener("click", () => {
  erroCadastro.textContent = "";
  sucessoCadastro.textContent = "";
  modalCadastro.hidden = false;
  requestAnimationFrame(() => modalCadastro.classList.add("is-open"));
});

function fecharModalCadastro() {
  modalCadastro.classList.remove("is-open");
  setTimeout(() => {
    modalCadastro.hidden = true;
  }, 250);
}

btnFecharCadastro.addEventListener("click", fecharModalCadastro);

formCadastro.addEventListener("submit", async (event) => {
  event.preventDefault();

  const diaSemana = selectDia.value.trim();
  const titulo = inputNomeTreino.value.trim();
  const linhasExercicios = inputExerciciosTreino.value
    .split("\n")
    .map((linha) => linha.trim())
    .filter((linha) => linha.length > 0);

  erroCadastro.textContent = "";
  sucessoCadastro.textContent = "";

  if (titulo.length < 3 || linhasExercicios.length === 0) {
    erroCadastro.textContent =
      "Informe o nome do treino (mín. 3 caracteres) e pelo menos 1 exercício.";
    return;
  }

  try {
    const treinosRef = collection(db, "usuarios", USER_ID, "treinos");
    await addDoc(treinosRef, {
      diaSemana,
      titulo,
      exercicios: linhasExercicios,
      criadoEm: serverTimestamp()
    });

    sucessoCadastro.textContent = "Treino salvo no Firebase!";
    formCadastro.reset();
    await carregarTreinosFirebase();

    setTimeout(fecharModalCadastro, 900);
  } catch (erro) {
    erroCadastro.textContent = "Erro ao salvar treino no Firebase.";
    console.error(erro);
  }
});

// Se veio da Home clicando em "Iniciar treino", já abre o cronômetro direto
if (window.location.hash === "#cronometro" && treinosCarregados.length > 0) {
  carregarTreinosFirebase().then(() => {
    if (treinosCarregados[0]) abrirModalDetalhes(treinosCarregados[0]);
  });
} else {
  carregarTreinosFirebase();
}