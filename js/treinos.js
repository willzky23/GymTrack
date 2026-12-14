import { database, auth } from "../firebase.js";

import {ref, get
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

    const treinos = Object.entries(resultado.val());

    treinos.forEach(([id, treino]) => {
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
        const quantidadeSeries = exercicio.series?.length || 0;

        item.textContent =
          `${exercicio.nome} — ${quantidadeSeries} séries`;
      }

      lista.appendChild(item);
    });

      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "btn btn-detalhes";
      botao.textContent = "Ver detalhes";

      botao.addEventListener("click", () => {
        window.location.href = `detalhes-treino.html?id=${id}`;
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

function abrirDetalhes(treino) {
  detalhesTitulo.textContent = treino.titulo;
  detalhesDia.textContent = treino.diaSemana;
  detalhesExercicios.innerHTML = "";

  treino.exercicios.forEach((exercicio) => {
    const item = document.createElement("li");

    if (typeof exercicio === "string") {
      item.textContent = exercicio;
    } else {
      const nome = document.createElement("strong");
      nome.textContent = exercicio.nome;

      item.appendChild(nome);

      const listaSeries = document.createElement("ul");

      exercicio.series?.forEach((serie, indice) => {
        const linhaSerie = document.createElement("li");

        linhaSerie.textContent =
          `Série ${indice + 1} (${serie.tipo}) — ` +
          `${serie.carga} kg — ${serie.repeticoes} repetições`;

        listaSeries.appendChild(linhaSerie);
      });

      item.appendChild(listaSeries);
    }

    detalhesExercicios.appendChild(item);
  });

  modalDetalhes.hidden = false;
}

btnFecharDetalhes.addEventListener("click", () => {
  modalDetalhes.hidden = true;
});

modalDetalhes.addEventListener("click", (event) => {
  if (event.target === modalDetalhes) {
    modalDetalhes.hidden = true;
  }
});

onAuthStateChanged(auth, (usuario) => {
  if (usuario) {
    carregarTreinos(usuario);
  } else {
    containerTreinos.textContent = "Faça login para visualizar seus treinos.";
  }
});
