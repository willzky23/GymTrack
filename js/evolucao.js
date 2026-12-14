import { database, auth } from "../firebase.js";

import {ref, set, onValue
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const formPeso = document.getElementById("form-novo-peso");
const inputPeso = document.getElementById("input-novo-peso");
const erroPeso = document.getElementById("erro-peso");
const mensagemPeso = document.getElementById("mensagem-peso");
const btnSalvar = document.getElementById("btn-salvar-peso");

const pesoAtualTexto = document.getElementById("peso-atual");
const pesoInicialTexto = document.getElementById("peso-inicial");
const dataUltimoPeso = document.getElementById("data-ultimo-peso");
const variacaoPeso = document.getElementById("variacao-peso");

const listaHistorico = document.getElementById("lista-historico");
const graficoVazio = document.getElementById("grafico-vazio");

const botoesPeriodo = document.querySelectorAll(".periodo-btn");

const listaHistoricoTreinos = document.getElementById(
    "lista-historico-treinos"
);

const btnPerfil = document.getElementById("btn-perfil");
const dropdownPerfil = document.getElementById("dropdown-perfil");

const META_PESO = 90;

let usuarioAtual = null;
let registrosPeso = [];
let graficoPeso = null;
let periodoSelecionado = 7;

function obterDataAtual() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function formatarData(data) {
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
}

function formatarPeso(peso) {
    return peso.toFixed(1).replace(".", ",");
}

function ordenarRegistros(registros) {
    return registros.sort((a, b) => a.data.localeCompare(b.data));
}

function carregarPesos(usuario) {
    const caminho = ref(
        database,
        `usuarios/${usuario.uid}/pesos`
    );

    onValue(caminho, (snapshot) => {

        registrosPeso = [];

        if (snapshot.exists()) {
            const dados = snapshot.val();

            registrosPeso = Object.entries(dados)
                .map(([chave, valor]) => ({
                    data: valor.data || chave,
                    peso: Number(valor.peso)
                }))
                .filter(registro =>
                    /^\d{4}-\d{2}-\d{2}$/.test(registro.data) &&
                    Number.isFinite(registro.peso)
                );

            ordenarRegistros(registrosPeso);
        }

        atualizarTela();
    }, (erro) => {
        console.error("Erro ao carregar pesos:", erro);

        listaHistorico.textContent =
            "Não foi possível carregar o histórico.";
    });
}

function atualizarTela() {

    if (registrosPeso.length === 0) {

        pesoAtualTexto.textContent = "-- KG";
        pesoInicialTexto.textContent = "-- KG";

        dataUltimoPeso.textContent = "Nenhum registro";

        variacaoPeso.textContent = "Aguardando registros";

        listaHistorico.innerHTML = `
            <p class="empty-message">
                Você ainda não possui registros de peso.
            </p>
        `;

        atualizarGrafico();

        return;
    }

    const primeiro = registrosPeso[0];
    const ultimo = registrosPeso[registrosPeso.length - 1];

    pesoAtualTexto.textContent =
        `${formatarPeso(ultimo.peso)} KG`;

    pesoInicialTexto.textContent =
        `${formatarPeso(primeiro.peso)} KG`;

    dataUltimoPeso.textContent =
        `Registrado em ${formatarData(ultimo.data)}`;

    const diferenca = ultimo.peso - primeiro.peso;

    const sinal = diferenca > 0 ? "+" : "";

    variacaoPeso.textContent =
        `${sinal}${formatarPeso(diferenca)} kg`;

    atualizarHistorico();
    atualizarGrafico();
}

function atualizarHistorico() {

    const registrosInvertidos = [...registrosPeso].reverse();

    listaHistorico.innerHTML = "";

    registrosInvertidos.forEach(registro => {

        const item = document.createElement("div");

        item.className = "historico-item";

        const data = document.createElement("span");
        data.className = "historico-data";
        data.textContent = formatarData(registro.data);

        const peso = document.createElement("span");
        peso.className = "historico-peso";
        peso.textContent = `${formatarPeso(registro.peso)} kg`;

        item.append(data, peso);

        listaHistorico.appendChild(item);
    });
}

function criarListaExercicios(exercicios) {
    const lista = document.createElement("ul");

    exercicios.forEach(exercicio => {
        const item = document.createElement("li");

        if (typeof exercicio === "string") {
            item.textContent = exercicio;
        } else {
            const nome = document.createElement("strong");
            nome.textContent = exercicio.nome;

            const listaSeries = document.createElement("ul");

            exercicio.series?.forEach((serie, indice) => {
                const linha = document.createElement("li");

                linha.textContent =
                    `${indice + 1} série — ${serie.carga} kg — ` +
                    `${serie.repeticoes} repetições`;

                listaSeries.appendChild(linha);
            });

            item.append(nome, listaSeries);
        }

        lista.appendChild(item);
    });

    return lista;
}

function carregarHistoricoTreinos(usuario) {
    const caminho = ref(
        database,
        `usuarios/${usuario.uid}/historico`
    );

    onValue(caminho, (snapshot) => {
        listaHistoricoTreinos.innerHTML = "";

        if (!snapshot.exists()) {
            listaHistoricoTreinos.innerHTML = `
                <p class="empty-message">
                    Você ainda não possui alterações nos treinos.
                </p>
            `;
            return;
        }

        const registros = Object.values(snapshot.val());

        registros.sort((a, b) =>
            Number(b.dataAlteracao || 0) -
            Number(a.dataAlteracao || 0)
        );

        registros.forEach(registro => {
            const card = document.createElement("article");
            card.className = "historico-treino-item";

            const titulo = document.createElement("h3");
            titulo.textContent = registro.tituloTreino;

            const data = document.createElement("p");
            data.textContent = registro.dataAlteracao
                ? new Date(Number(registro.dataAlteracao))
                    .toLocaleString("pt-BR")
                : "Data não disponível";

            const tituloAnterior = document.createElement("h4");
            tituloAnterior.textContent = "Antes da alteração";

            const exerciciosAnteriores =
                registro.exerciciosAnteriores ||
                registro.exercicios ||
                [];

            card.append(
                titulo,
                data,
                tituloAnterior,
                criarListaExercicios(exerciciosAnteriores)
            );

            if (registro.exerciciosAtualizados) {
                const tituloNovo = document.createElement("h4");
                tituloNovo.textContent = "Depois da alteração";

                card.append(
                    tituloNovo,
                    criarListaExercicios(
                        registro.exerciciosAtualizados
                    )
                );
            }

            listaHistoricoTreinos.appendChild(card);
        });

    }, (erro) => {
        console.error("Erro ao carregar histórico dos treinos:", erro);

        listaHistoricoTreinos.textContent =
            "Não foi possível carregar o histórico dos treinos.";
    });
}

function atualizarGrafico() {

    const hoje = new Date();
    let registrosFiltrados = [...registrosPeso];

    if (periodoSelecionado !== "all") {

        const dataLimite = new Date(
            hoje.getFullYear(),
            hoje.getMonth(),
            hoje.getDate() - periodoSelecionado
        );

        const limite = [
            dataLimite.getFullYear(),
            String(dataLimite.getMonth() + 1).padStart(2, "0"),
            String(dataLimite.getDate()).padStart(2, "0")
        ].join("-");

        registrosFiltrados = registrosPeso.filter(
            registro => registro.data >= limite
        );
    }

    const canvas = document.getElementById("grafico-peso");

    if (registrosFiltrados.length === 0) {

        if (graficoPeso) {
            graficoPeso.destroy();
            graficoPeso = null;
        }

        canvas.hidden = true;
        graficoVazio.hidden = false;

        return;
    }

    canvas.hidden = false;
    graficoVazio.hidden = true;

    const dados = {
        labels: registrosFiltrados.map(
            registro => formatarData(registro.data)
        ),

        datasets: [{
            label: "Peso corporal",
            data: registrosFiltrados.map(
                registro => registro.peso
            ),

            borderColor: "#1FEA33",
            backgroundColor: "rgba(31, 234, 51, 0.12)",
            borderWidth: 3,

            pointBackgroundColor: "#1FEA33",
            pointBorderColor: "#040404",
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 8,

            tension: 0.35,
            fill: true
        }]
    };

    const configuracoes = {
        responsive: true,
        maintainAspectRatio: false,

        interaction: {
            intersect: false,
            mode: "index"
        },

        plugins: {
            legend: {
                display: false
            },

            tooltip: {
                backgroundColor: "#111412",
                titleColor: "#FBFEF9",
                bodyColor: "#1FEA33",

                callbacks: {
                    label: (context) =>
                        `${formatarPeso(context.parsed.y)} kg`
                }
            }
        },

        scales: {
            x: {
                ticks: {
                    color: "#AAB0AB",
                    maxRotation: 0,
                    autoSkip: true
                },

                grid: {
                    display: false
                }
            },

            y: {
                ticks: {
                    color: "#AAB0AB",
                    callback: (valor) => `${valor} kg`
                },

                grid: {
                    color: "rgba(255,255,255,0.08)"
                }
            }
        }
    };

    if (graficoPeso) {
        graficoPeso.data = dados;
        graficoPeso.options = configuracoes;
        graficoPeso.update();
    } else {
        graficoPeso = new Chart(
            canvas,
            {
                type: "line",
                data: dados,
                options: configuracoes
            }
        );
    }
}

formPeso.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    erroPeso.textContent = "";
    mensagemPeso.textContent = "";
    mensagemPeso.className = "";

    const peso = Number(inputPeso.value);

    if (!Number.isFinite(peso) || peso < 20 || peso > 350) {
        erroPeso.textContent = "Informe um peso entre 20 e 350 kg.";
        return;
    }

    if (!usuarioAtual) {
        mensagemPeso.textContent = "Faça login para registrar seu peso.";
        mensagemPeso.className = "erro";
        return;
    }

    btnSalvar.disabled = true;
    btnSalvar.textContent = "Salvando...";

    try {

        const data = obterDataAtual();

        const caminho = ref(
            database,
            `usuarios/${usuarioAtual.uid}/pesos/${data}`
        );

        await set(caminho, {
            peso: peso,
            data: data
        });

        inputPeso.value = "";

        mensagemPeso.textContent =
            "Peso registrado com sucesso!";

        mensagemPeso.className = "sucesso";

    } catch (erro) {

        console.error("Erro ao salvar peso:", erro);

        mensagemPeso.textContent =
            "Erro ao salvar. Tente novamente.";

        mensagemPeso.className = "erro";

    } finally {

        btnSalvar.disabled = false;
        btnSalvar.textContent = "Salvar peso";
    }
});

botoesPeriodo.forEach(botao => {

    botao.addEventListener("click", () => {

        botoesPeriodo.forEach(item =>
            item.classList.remove("active")
        );

        botao.classList.add("active");

        const periodo = botao.dataset.periodo;

        periodoSelecionado =
            periodo === "all" ? "all" : Number(periodo);

        atualizarGrafico();
    });
});

document.addEventListener("click", (evento) => {

    if (
        !btnPerfil.contains(evento.target) &&
        !dropdownPerfil.contains(evento.target)
    ) {
        dropdownPerfil.hidden = true;
        btnPerfil.setAttribute("aria-expanded", "false");
    }
});

onAuthStateChanged(auth, (usuario) => {

    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    usuarioAtual = usuario;

    carregarPesos(usuario);
    carregarHistoricoTreinos(usuario);
});
