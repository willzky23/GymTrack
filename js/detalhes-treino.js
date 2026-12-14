import { database, auth } from "../firebase.js";

import {ref, get, remove
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const diaSelecionado = document.getElementById("dia-selecionado");
const tituloTreino = document.getElementById("titulo-treino");
const containerExercicios = document.getElementById("conteudo-grupos-musculares");
const btnExcluir = document.getElementById("btn-excluir-ficha");
const btnEditar = document.getElementById("btn-editar-ficha");

const parametros = new URLSearchParams(window.location.search);
const idTreino = parametros.get("id");

let caminhoTreino = null;

btnEditar.addEventListener("click", () => {
  if (!idTreino) {
    alert("Nenhum treino foi selecionado.");
    return;
  }

  window.location.href = `editartreino.html?id=${encodeURIComponent(idTreino)}`;
});

function mostrarMensagem(mensagem) {
  containerExercicios.innerHTML = "";
  const texto = document.createElement("p");
  texto.textContent = mensagem;
  containerExercicios.appendChild(texto);
}

async function carregarDetalhes(usuario) {
  if (!idTreino) {
    mostrarMensagem("Nenhum treino foi selecionado.");
    btnExcluir.disabled = true;
    return;
  }

  try {
    caminhoTreino = ref(
      database,
      `usuarios/${usuario.uid}/treinos/${idTreino}`
    );

    const resultado = await get(caminhoTreino);

    if (!resultado.exists()) {
      mostrarMensagem("Esse treino não foi encontrado.");
      btnExcluir.disabled = true;
      return;
    }

    const treino = resultado.val();

    tituloTreino.textContent = treino.titulo;
    diaSelecionado.textContent = treino.diaSemana;

    containerExercicios.innerHTML = "";

    const grupo = document.createElement("article");
    grupo.className = "grupo-muscular";

    const tituloGrupo = document.createElement("h2");
    tituloGrupo.textContent = "Exercícios";

    const lista = document.createElement("ul");
    lista.className = "lista-exercicios";

    treino.exercicios.forEach((exercicio) => {
    const item = document.createElement("li");

    if (typeof exercicio === "string") {
      item.textContent = exercicio;
    } else {
      const nome = document.createElement("span");
      nome.textContent = exercicio.nome;

      const listaSeries = document.createElement("ul");
      listaSeries.className = "lista-series";

      exercicio.series?.forEach((serie, indice) => {
        const linhaSerie = document.createElement("li");

        const tipoSerie = serie.tipo.charAt(0).toUpperCase() +
          serie.tipo.slice(1);

        linhaSerie.textContent =
          `${indice + 1} série — ${tipoSerie} — ` +
          `${serie.carga} kg — ${serie.repeticoes} repetições`;

        listaSeries.appendChild(linhaSerie);
      });

      item.append(nome, listaSeries);
    }

    lista.appendChild(item);
  });

    grupo.append(tituloGrupo, lista);
    containerExercicios.appendChild(grupo);

  } catch (erro) {
    console.error("Erro ao carregar detalhes do treino:", erro);
    mostrarMensagem("Não foi possível carregar os detalhes do treino.");
  }
}

btnExcluir.addEventListener("click", async () => {
  if (!caminhoTreino) {
    return;
  }

  const confirmar = confirm("Deseja realmente excluir este treino?");

  if (!confirmar) {
    return;
  }

  try {
    await remove(caminhoTreino);

    alert("Treino excluído com sucesso!");
    window.location.href = "treinos.html";

  } catch (erro) {
    console.error("Erro ao excluir treino:", erro);
    alert("Não foi possível excluir o treino.");
  }
});

onAuthStateChanged(auth, (usuario) => {
  if (usuario) {
    carregarDetalhes(usuario);
  } else {
    window.location.href = "login.html";
  }
});
