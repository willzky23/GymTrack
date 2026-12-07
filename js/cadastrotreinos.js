import { db } from "firebase.js";
import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const USER_ID = "usuario_padrao";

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

// Adiciona nova linha de Exercício + Carga ao clicar no botão (+)
btnAddExercicio.addEventListener("click", () => {
  contadorExercicios += 1;
  const indice = contadorExercicios;

  const row = document.createElement("div");
  row.className = "exercicio-row";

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

  row.append(grupoExercicio, grupoCarga);
  listaCamposExercicio.appendChild(row);

  marcarEventosCampo(inputEx);
  marcarEventosCampo(inputCarga);
  inputEx.focus();
});

// Confirmação antes de limpar os campos
formCriarTreino.addEventListener("reset", (event) => {
  const confirmar = confirm("Deseja realmente limpar os campos do formulário?");
  if (!confirmar) {
    event.preventDefault();
    return;
  }

  limparMensagens();
  formCriarTreino.querySelectorAll("input, select").forEach((el) => {
    el.classList.remove("input-invalid", "campo-tocado");
  });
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

// Envia o treino para o Firestore e abre a tela de treinos
formCriarTreino.addEventListener("submit", async (event) => {
  event.preventDefault();
  limparMensagens();

  let valido = true;

  const nomeTreino = inputNomeTreino.value.trim();
  const diaTreino = selectDiaTreino.value.trim();

  if (nomeTreino.length < 3) {
    erroNomeTreino.textContent = "Digite o nome do treino (mínimo 3 caracteres).";
    inputNomeTreino.classList.add("input-invalid");
    valido = false;
  }

  if (!diaTreino) {
    erroDiaTreino.textContent = "Selecione o dia do treino.";
    selectDiaTreino.classList.add("input-invalid");
    valido = false;
  }

  const linhas = Array.from(listaCamposExercicio.querySelectorAll(".exercicio-row"));
  const exercicios = [];

  linhas.forEach((linha) => {
    const inputEx = linha.querySelector('input[name="exercicio[]"]');
    const inputCarga = linha.querySelector('input[name="carga[]"]');
    const spanEx = linha.querySelector(".erro-exercicio-item");
    const spanCarga = linha.querySelector(".erro-carga-item");

    const nomeEx = inputEx.value.trim();
    const cargaNum = parseFloat(inputCarga.value.trim());

    if (nomeEx.length < 2) {
      spanEx.textContent = "Informe o exercício.";
      inputEx.classList.add("input-invalid");
      valido = false;
    }

    if (isNaN(cargaNum) || cargaNum <= 0) {
      spanCarga.textContent = "Informe a carga.";
      inputCarga.classList.add("input-invalid");
      valido = false;
    }

    if (nomeEx.length >= 2 && !isNaN(cargaNum) && cargaNum > 0) {
      exercicios.push(`${nomeEx}: ${cargaNum}KG`);
    }
  });

  if (!valido || exercicios.length === 0) {
    mensagemStatus.textContent = "Corrija os campos destacados antes de continuar.";
    return;
  }

  try {
    const treinosRef = collection(db, "usuarios", USER_ID, "treinos");
    await addDoc(treinosRef, {
      titulo: nomeTreino,
      diaSemana: diaTreino,
      exercicios,
      criadoEm: serverTimestamp()
    });

    sucessoCriarTreino.textContent = "Treino salvo com sucesso! Abrindo Meus treinos...";
    setTimeout(() => {
      window.location.href = "treinos.html";
    }, 800);
  } catch (erro) {
    console.error("Erro ao salvar no Firestore:", erro);
    mensagemStatus.textContent = "Erro ao salvar no Firebase. Confira sua configuração e regras do Firestore.";
  }
});