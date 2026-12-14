import { database, auth } from "../firebase.js";

import {ref, push, set, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const formCriarTreino = document.getElementById("form-criar-treino");
const inputNomeTreino = document.getElementById("nome-treino");
const selectDiaTreino = document.getElementById("dia-treino");
const listaCamposExercicio = document.getElementById("lista-campos-exercicio");
const btnAddExercicio = document.getElementById("btn-add-exercicio");
const erroNomeTreino = document.getElementById("erro-nome-treino");
const erroDiaTreino = document.getElementById("erro-dia-treino");
const mensagemStatus = document.getElementById("mensagem");
const sucessoCriarTreino = document.getElementById("sucesso-criar-treino");

let contadorExercicios = 1;

function criarSerie() {
  const serie = document.createElement("div");

  serie.className = "serie-row";
  serie.dataset.serie = "";

  serie.innerHTML = `
    <div class="form-group">
      <label>Tipo de série</label>

      <select name="tipo-serie[]" data-tipo-serie required>
        <option value="aquecimento">Aquecimento</option>
        <option value="preparatoria">Preparatória</option>
        <option value="valida" selected>Válida</option>
      </select>
    </div>

    <div class="form-group">
      <label>Carga (kg)</label>

      <input type="number" name="carga[]" data-carga
        placeholder="40" min="0" max="999"
        step="0.5" required>

      <span class="error-msg erro-carga-item" aria-live="polite"></span>
    </div>

    <div class="form-group">
      <label>Repetições</label>

      <input type="number" name="repeticoes[]" data-repeticoes
        placeholder="12" min="1" max="999"
        step="1" required>

      <span class="error-msg erro-repeticoes-item" aria-live="polite"></span>
    </div>

    <button type="button" class="btn-remover-serie"
      aria-label="Remover série" title="Remover série">
      ×
    </button>
  `;

  serie.querySelectorAll("input, select").forEach(marcarEventosCampo);
  return serie;
}

function criarExercicio(indice) {
  const card = document.createElement("div");

  card.className = "exercicio-card";
  card.dataset.exercicio = "";

  card.innerHTML = `
    <div class="form-group">
      <label for="exercicio-${indice}">Exercício</label>

      <input type="text" id="exercicio-${indice}"
        name="exercicio[]" placeholder="Ex: Supino reto"
        minlength="2" maxlength="50" required>

      <span class="error-msg erro-exercicio-item"
        aria-live="polite"></span>
    </div>

    <div class="series-container" data-series-container></div>

    <button type="button" class="btn-add-serie">
      + Adicionar série
    </button>
  `;

  const containerSeries = card.querySelector("[data-series-container]");
  containerSeries.appendChild(criarSerie());

  marcarEventosCampo(
    card.querySelector('input[name="exercicio[]"]')
  );

  return card;
}

function obterUsuario() {
  return new Promise((resolve) => {
    const cancelarObservacao = onAuthStateChanged(auth, (usuario) => {
      cancelarObservacao();
      resolve(usuario);
    });
  });
}

function marcarEventosCampo(campo) {
  campo.addEventListener("blur", () => {
    campo.classList.add("campo-tocado");
  });

  campo.addEventListener("input", () => {
    campo.classList.remove("input-invalid");
  });

  campo.addEventListener("change", () => {
    campo.classList.remove("input-invalid");
  });
}

[inputNomeTreino, selectDiaTreino].forEach(marcarEventosCampo);

listaCamposExercicio
  .querySelectorAll("input, select")
  .forEach(marcarEventosCampo);

btnAddExercicio.addEventListener("click", () => {
  contadorExercicios++;

  const novoExercicio = criarExercicio(contadorExercicios);
  listaCamposExercicio.appendChild(novoExercicio);

  novoExercicio
    .querySelector('input[name="exercicio[]"]')
    .focus();
});

listaCamposExercicio.addEventListener("click", (event) => {
  const botaoAdicionar = event.target.closest(".btn-add-serie");
  const botaoRemover = event.target.closest(".btn-remover-serie");

  if (botaoAdicionar) {
    const exercicio = botaoAdicionar.closest("[data-exercicio]");
    const container = exercicio.querySelector("[data-series-container]");
    container.appendChild(criarSerie());
  }


  if (botaoRemover) {
    const serie = botaoRemover.closest("[data-serie]");
    const container = serie.parentElement;
    const quantidadeSeries = container.querySelectorAll("[data-serie]").length;

    if (quantidadeSeries > 1) {
      serie.remove();
    } else {
      alert("Cada exercício precisa ter pelo menos uma série.");
    }
  }

});


function limparMensagens() {
  erroNomeTreino.textContent = "";
  erroDiaTreino.textContent = "";
  mensagemStatus.textContent = "";
  sucessoCriarTreino.textContent = "";

  listaCamposExercicio.querySelectorAll(".error-msg").forEach((span) => {
    span.textContent = "";
  });

  formCriarTreino.querySelectorAll("input, select").forEach((el) => {
    el.classList.remove("input-invalid");
  });
}

formCriarTreino.addEventListener("submit", async (event) => {
  event.preventDefault();
  limparMensagens();

  let valido = true;
  const nomeTreino = inputNomeTreino.value.trim();
  const diaTreino = selectDiaTreino.value.trim();

if (nomeTreino.length < 3) {
    erroNomeTreino.textContent =
      "Digite o nome do treino (mínimo 3 caracteres).";
    inputNomeTreino.classList.add("input-invalid");

    valido = false;
  }

if (!diaTreino) {
    erroDiaTreino.textContent = "Selecione o dia do treino.";
    selectDiaTreino.classList.add("input-invalid");

    valido = false;
  }

  const cards = Array.from(
    listaCamposExercicio.querySelectorAll("[data-exercicio]")
  );

  const exercicios = [];

  cards.forEach((card) => {
    const inputEx = card.querySelector('input[name="exercicio[]"]');
    const nomeEx = inputEx.value.trim();
    const spanEx = card.querySelector(".erro-exercicio-item");

    if (nomeEx.length < 2) {
      spanEx.textContent = "Informe o exercício.";
      inputEx.classList.add("input-invalid");

      valido = false;
    }

    const linhasSeries = Array.from(
      card.querySelectorAll("[data-serie]")
    );

    const series = [];

    linhasSeries.forEach((linha) => {
      const tipo = linha.querySelector("[data-tipo-serie]");
      const carga = linha.querySelector("[data-carga]");
      const repeticoes = linha.querySelector("[data-repeticoes]");
      const erroCarga = linha.querySelector(".erro-carga-item");
      const erroRepeticoes = linha.querySelector(".erro-repeticoes-item");
      const cargaNum = Number(carga.value);
      const repeticoesNum = Number(repeticoes.value);

      let serieValida = true;

      if (
        carga.value.trim() === "" ||
        !Number.isFinite(cargaNum) ||
        cargaNum < 0 ||
        cargaNum > 999
      ) {
        erroCarga.textContent = "Informe uma carga válida.";

        carga.classList.add("input-invalid");

        valido = false;
        serieValida = false;
      }

      if (
        repeticoes.value.trim() === "" ||
        !Number.isInteger(repeticoesNum) ||
        repeticoesNum < 1 ||
        repeticoesNum > 999
      ) {
        erroRepeticoes.textContent =
          "Informe uma quantidade válida de repetições.";

        repeticoes.classList.add("input-invalid");

        valido = false;
        serieValida = false;
      }


    if (serieValida) {
      series.push({
      tipo: tipo.value,
      carga: cargaNum,
      repeticoes: repeticoesNum
    });
  }
});

    if (
      nomeEx.length >= 2 &&
      series.length === linhasSeries.length &&
      series.length > 0
    ) {
      exercicios.push({
        nome: nomeEx,
        series: series
      });
    }

  });

  if (
    !valido ||
    exercicios.length !== cards.length ||
    cards.length === 0
  ) {
    mensagemStatus.textContent =
      "Corrija os campos destacados antes de continuar.";

    return;
  }

  try {
    const usuario = await obterUsuario();

    if (!usuario) {
      mensagemStatus.textContent =
        "Você precisa estar logado para salvar um treino.";

      return;
    }

    const treinosRef = ref(
      database,
      `usuarios/${usuario.uid}/treinos`
    );

    const novoTreinoRef = push(treinosRef);

    await set(novoTreinoRef, {
      titulo: nomeTreino,
      diaSemana: diaTreino,
      exercicios: exercicios,
      criadoEm: serverTimestamp()
    });

    sucessoCriarTreino.textContent =
      "Treino salvo com sucesso! Abrindo Meus treinos...";

    setTimeout(() => {
      window.location.href = "treinos.html";
    }, 800);

  } catch (erro) {
    console.error("Erro ao salvar no Realtime Database:", erro);
    mensagemStatus.textContent =
      "Não foi possível salvar o treino. Verifique sua conexão, autenticação e regras do Realtime Database.";

  }

});

formCriarTreino.addEventListener("reset", (event) => {

  const confirmar = confirm(
    "Deseja realmente limpar os campos do formulário?"
  );

  if (!confirmar) {
    event.preventDefault();
    return;
  }

  limparMensagens();

  formCriarTreino.querySelectorAll("input, select").forEach((el) => {
    el.classList.remove("input-invalid", "campo-tocado");
  });

  listaCamposExercicio.innerHTML = "";

  contadorExercicios = 1;
  listaCamposExercicio.appendChild(criarExercicio(1));

});
