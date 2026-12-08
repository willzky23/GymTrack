
import { database, auth } from "../firebase.js";

import {
  ref,
  get
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const containerTreinos = document.getElementById("lista-treinos-container");
const modalDetalhes = document.getElementById("modal-detalhes-treino");
const detalhesTitulo = document.getElementById("detalhes-titulo");
const detalhesDia = document.getElementById("detalhes-dia");
const detalhesExercicios = document.getElementById("detalhes-exercicios");
const btnFecharDetalhes = document.getElementById("btn-fechar-detalhes");

async function carregarTreinos(usuario) {
  try {
    const caminho = ref(database, `usuarios/${usuario.uid}/treinos`);
    const resultado = await get(caminho);

    containerTreinos.innerHTML = "";

    if (!resultado.exists()) {
      containerTreinos.textContent = "Você ainda não cadastrou nenhum treino.";
      return;
    }

    const treinos = Object.values(resultado.val());

    treinos.forEach((treino) => {
      const secao = document.createElement("section");
      secao.className = "dashboard-section";

      const tituloDia = document.createElement("h2");
      tituloDia.className = "section-label";
      tituloDia.textContent = treino.diaSemana;

      const card = document.createElement("article");
      card.className = "card card-green treino-card";

      const titulo = document.createElement("h3");
      titulo.className = "treino-titulo";
      titulo.textContent = treino.titulo;

      const lista = document.createElement("ul");
      lista.className = "exercicios-lista";

      treino.exercicios.forEach((exercicio) => {
        const item = document.createElement("li");

        if (typeof exercicio === "string") {
          item.textContent = exercicio;
        } else {
          item.textContent =
            `${exercicio.nome} — ${exercicio.carga} kg — ${exercicio.repeticoes} repetições`;
        }

        lista.appendChild(item);
      });

      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "btn btn-detalhes";
      botao.textContent = "Ver detalhes";

      botao.addEventListener("click", () => {
        abrirDetalhes(treino);
      });

      card.append(titulo, lista, botao);
      secao.append(tituloDia, card);

      containerTreinos.appendChild(secao);
    });

  } catch (erro) {
    console.error("Erro ao carregar treinos:", erro);
    containerTreinos.textContent = "Não foi possível carregar seus treinos.";
  }
}

// Mostra os detalhes do treino
function abrirDetalhes(treino) {
  detalhesTitulo.textContent = treino.titulo;
  detalhesDia.textContent = treino.diaSemana;
  detalhesExercicios.innerHTML = "";

  treino.exercicios.forEach((exercicio) => {
    const item = document.createElement("li");

    if (typeof exercicio === "string") {
      item.textContent = exercicio;
    } else {
      item.textContent =
        `${exercicio.nome} — ${exercicio.carga} kg — ${exercicio.repeticoes} repetições`;
    }

    detalhesExercicios.appendChild(item);
  });

  modalDetalhes.hidden = false;
}

// Fecha o modal
btnFecharDetalhes.addEventListener("click", () => {
  modalDetalhes.hidden = true;
});

modalDetalhes.addEventListener("click", (event) => {
  if (event.target === modalDetalhes) {
    modalDetalhes.hidden = true;
  }
});

// Verifica o usuário e carrega os treinos
onAuthStateChanged(auth, (usuario) => {
  if (usuario) {
    carregarTreinos(usuario);
  } else {
    containerTreinos.textContent = "Faça login para visualizar seus treinos.";
  }
});
