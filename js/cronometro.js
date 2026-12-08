const visorCronometro = document.getElementById("visor-cronometro");
const btnIniciar = document.getElementById("btn-iniciar");
const btnPausar = document.getElementById("btn-pausar");
const btnRedefinir = document.getElementById("btn-redefinir");

let inicioReferencia = 0;
let tempoAcumulado = 0;
let intervaloId = null;
let emExecucao = false;

function formatarTempo(ms) {
  const totalCentesimos = Math.floor(ms / 10);
  const centesimos = totalCentesimos % 100;

  const totalSegundos = Math.floor(totalCentesimos / 100);
  const segundos = totalSegundos % 60;

  const totalMinutos = Math.floor(totalSegundos / 60);
  const minutos = totalMinutos % 60;

  const horas = Math.floor(totalMinutos / 60);

  const hh = String(horas).padStart(2, "0");
  const mm = String(minutos).padStart(2, "0");
  const ss = String(segundos).padStart(2, "0");
  const cc = String(centesimos).padStart(2, "0");

  return `${hh}:${mm}:${ss}.${cc}`;
}

function atualizarVisor() {
  const decorrido = tempoAcumulado + (performance.now() - inicioReferencia);
  visorCronometro.textContent = formatarTempo(decorrido);
}

function iniciarCronometro() {
  if (emExecucao) return;

  emExecucao = true;
  inicioReferencia = performance.now();
  intervaloId = setInterval(atualizarVisor, 30);

  btnIniciar.disabled = true;
  btnPausar.disabled = false;
}

function pausarCronometro() {
  if (!emExecucao) return;

  emExecucao = false;
  clearInterval(intervaloId);
  tempoAcumulado += performance.now() - inicioReferencia;
  visorCronometro.textContent = formatarTempo(tempoAcumulado);

  btnIniciar.disabled = false;
  btnIniciar.textContent = "Retomar";
  btnPausar.disabled = true;
}

function redefinirCronometro() {
  emExecucao = false;
  clearInterval(intervaloId);
  inicioReferencia = 0;
  tempoAcumulado = 0;
  visorCronometro.textContent = "00:00:00.00";

  btnIniciar.disabled = false;
  btnIniciar.textContent = "Iniciar";
  btnPausar.disabled = true;
}

btnIniciar.addEventListener("click", iniciarCronometro);
btnPausar.addEventListener("click", pausarCronometro);
btnRedefinir.addEventListener("click", redefinirCronometro);