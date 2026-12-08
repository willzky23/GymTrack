
import { database, auth } from "../firebase.js";

import {
  ref,
  push,
  set,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

// Elementos do formulário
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

// Aguarda a identificação do usuário autenticado
function obterUsuario() {
  return new Promise((resolve) => {
    const cancelarObservacao = onAuthStateChanged(auth, (usuario) => {
      cancelarObservacao();
      resolve(usuario);
    });
  });
}

// Eventos dos campos
function marcarEventosCampo(campo) {
  campo.addEventListener("blur", () => {
    campo.classList.add("campo-tocado");
  });

  campo.addEventListener("input", () => {
    campo.classList.remove("input-invalid");
  });
}

[inputNomeTreino, selectDiaTreino].forEach(marcarEventosCampo);

listaCamposExercicio.querySelectorAll("input").forEach(marcarEventosCampo);

// Adiciona nova linha de exercício, carga e repetições
btnAddExercicio.addEventListener("click", () => {
  contadorExercicios += 1;

  const indice = contadorExercicios;

  const row = document.createElement("div");
  row.className = "exercicio-row";

  // Campo exercício
  const grupoExercicio = document.createElement("div");
  grupoExercicio.className = "form-group";

  const labelEx = document.createElement("label");
  labelEx.htmlFor = `exercicio-${indice}`;
  labelEx.textContent = "Exercício";

  const inputEx = document.createElement("input");
  inputEx.type = "text";
  inputEx.id = `exercicio-${indice}`;
  inputEx.name = "exercicio[]";
  inputEx.placeholder = "Ex: Supino inclinado";
  inputEx.minLength = 2;
  inputEx.maxLength = 50;
  inputEx.required = true;

  const erroEx = document.createElement("span");
  erroEx.className = "error-msg erro-exercicio-item";
  erroEx.setAttribute("aria-live", "polite");

  grupoExercicio.append(labelEx, inputEx, erroEx);

  // Campo carga
  const grupoCarga = document.createElement("div");
  grupoCarga.className = "form-group carga-group";

  const labelCarga = document.createElement("label");
  labelCarga.htmlFor = `carga-${indice}`;
  labelCarga.textContent = "Carga (kg)";

  const inputCarga = document.createElement("input");
  inputCarga.type = "number";
  inputCarga.id = `carga-${indice}`;
  inputCarga.name = "carga[]";
  inputCarga.placeholder = "40";
  inputCarga.min = "1";
  inputCarga.max = "999";
  inputCarga.step = "0.5";
  inputCarga.required = true;

  const erroCarga = document.createElement("span");
  erroCarga.className = "error-msg erro-carga-item";
  erroCarga.setAttribute("aria-live", "polite");

  grupoCarga.append(labelCarga, inputCarga, erroCarga);

  // Campo repetições
  const grupoRepeticoes = document.createElement("div");
  grupoRepeticoes.className = "form-group repeticoes-group";

  const labelRepeticoes = document.createElement("label");
  labelRepeticoes.htmlFor = `repeticoes-${indice}`;
  labelRepeticoes.textContent = "Repetições";

  const inputRepeticoes = document.createElement("input");
  inputRepeticoes.type = "number";
  inputRepeticoes.id = `repeticoes-${indice}`;
  inputRepeticoes.name = "repeticoes[]";
  inputRepeticoes.placeholder = "12";
  inputRepeticoes.min = "1";
  inputRepeticoes.max = "999";
  inputRepeticoes.step = "1";
  inputRepeticoes.required = true;

  const erroRepeticoes = document.createElement("span");
  erroRepeticoes.className = "error-msg erro-repeticoes-item";
  erroRepeticoes.setAttribute("aria-live", "polite");

  grupoRepeticoes.append(
    labelRepeticoes,
    inputRepeticoes,
    erroRepeticoes
  );

  // Junta os três campos na mesma linha
  row.append(grupoExercicio, grupoCarga, grupoRepeticoes);

  listaCamposExercicio.appendChild(row);

  marcarEventosCampo(inputEx);
  marcarEventosCampo(inputCarga);
  marcarEventosCampo(inputRepeticoes);

  inputEx.focus();
});

// Confirmação antes de limpar os campos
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

  // Restaura a quantidade inicial de exercícios
  listaCamposExercicio.innerHTML = `
    <div class="exercicio-row">

      <div class="form-group">
        <label for="exercicio-1">Exercício</label>
        <input
          type="text"
          id="exercicio-1"
          name="exercicio[]"
          placeholder="Ex: Supino reto"
          minlength="2"
          maxlength="50"
          required
        >
        <span class="error-msg erro-exercicio-item" aria-live="polite"></span>
      </div>

      <div class="form-group carga-group">
        <label for="carga-1">Carga (kg)</label>
        <input
          type="number"
          id="carga-1"
          name="carga[]"
          placeholder="40"
          min="1"
          max="999"
          step="0.5"
          required
        >
        <span class="error-msg erro-carga-item" aria-live="polite"></span>
      </div>

      <div class="form-group repeticoes-group">
        <label for="repeticoes-1">Repetições</label>
        <input
          type="number"
          id="repeticoes-1"
          name="repeticoes[]"
          placeholder="12"
          min="1"
          max="999"
          step="1"
          required
        >
        <span class="error-msg erro-repeticoes-item" aria-live="polite"></span>
      </div>

    </div>
  `;

  contadorExercicios = 1;

  listaCamposExercicio.querySelectorAll("input").forEach(marcarEventosCampo);
});

// Limpa as mensagens de erro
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

// Envia o treino para o Realtime Database
formCriarTreino.addEventListener("submit", async (event) => {
  event.preventDefault();
  limparMensagens();

  let valido = true;

  const nomeTreino = inputNomeTreino.value.trim();
  const diaTreino = selectDiaTreino.value.trim();

  // Validação do nome
  if (nomeTreino.length < 3) {
    erroNomeTreino.textContent =
      "Digite o nome do treino (mínimo 3 caracteres).";

    inputNomeTreino.classList.add("input-invalid");
    valido = false;
  }

  // Validação do dia
  if (!diaTreino) {
    erroDiaTreino.textContent = "Selecione o dia do treino.";

    selectDiaTreino.classList.add("input-invalid");
    valido = false;
  }

  // Validação dos exercícios
  const linhas = Array.from(
    listaCamposExercicio.querySelectorAll(".exercicio-row")
  );

  const exercicios = [];

  linhas.forEach((linha) => {
    const inputEx = linha.querySelector('input[name="exercicio[]"]');
    const inputCarga = linha.querySelector('input[name="carga[]"]');
    const inputRepeticoes = linha.querySelector('input[name="repeticoes[]"]');

    const spanEx = linha.querySelector(".erro-exercicio-item");
    const spanCarga = linha.querySelector(".erro-carga-item");
    const spanRepeticoes = linha.querySelector(".erro-repeticoes-item");

    const nomeEx = inputEx.value.trim();
    const cargaNum = Number(inputCarga.value);
    const repeticoesNum = Number(inputRepeticoes.value);

    // Validação do nome do exercício
    if (nomeEx.length < 2) {
      spanEx.textContent = "Informe o exercício.";
      inputEx.classList.add("input-invalid");
      valido = false;
    }

    // Validação da carga
    if (
      inputCarga.value.trim() === "" ||
      !Number.isFinite(cargaNum) ||
      cargaNum <= 0 ||
      cargaNum > 999
    ) {
      spanCarga.textContent = "Informe uma carga válida.";
      inputCarga.classList.add("input-invalid");
      valido = false;
    }

    // Validação das repetições
    if (
      inputRepeticoes.value.trim() === "" ||
      !Number.isInteger(repeticoesNum) ||
      repeticoesNum <= 0 ||
      repeticoesNum > 999
    ) {
      spanRepeticoes.textContent =
        "Informe uma quantidade válida de repetições.";

      inputRepeticoes.classList.add("input-invalid");
      valido = false;
    }

    // Adiciona o exercício se todos os seus campos forem válidos
    if (
      nomeEx.length >= 2 &&
      Number.isFinite(cargaNum) &&
      cargaNum > 0 &&
      cargaNum <= 999 &&
      Number.isInteger(repeticoesNum) &&
      repeticoesNum > 0 &&
      repeticoesNum <= 999
    ) {
      exercicios.push({
        nome: nomeEx,
        carga: cargaNum,
        repeticoes: repeticoesNum
      });
    }
  });

  if (!valido || exercicios.length === 0) {
    mensagemStatus.textContent =
      "Corrija os campos destacados antes de continuar.";

    return;
  }

  try {
    // Verifica quem está autenticado
    const usuario = await obterUsuario();

    if (!usuario) {
      mensagemStatus.textContent =
        "Você precisa estar logado para salvar um treino.";

      return;
    }

    // Caminho exclusivo do usuário no Realtime Database
    const treinosRef = ref(
      database,
      `usuarios/${usuario.uid}/treinos`
    );

    // Cria um identificador único para o treino
    const novoTreinoRef = push(treinosRef);

    // Salva os dados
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
