    import { database, auth } from "../firebase.js";

    import {
    ref,
    get,
    update,
    push,
    serverTimestamp
    } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

    import {
    onAuthStateChanged
    } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

    const form = document.getElementById("form-criar-treino");
    const inputNome = document.getElementById("nome-treino");
    const selectDia = document.getElementById("dia-treino");
    const listaExercicios = document.getElementById("lista-campos-exercicio");
    const btnCancelar = document.getElementById("btn-cancelar-edicao");

    const erroNome = document.getElementById("erro-nome-treino");
    const erroDia = document.getElementById("erro-dia-treino");
    const mensagem = document.getElementById("mensagem");
    const sucesso = document.getElementById("sucesso-criar-treino");

    const parametros = new URLSearchParams(window.location.search);
    const idTreino = parametros.get("id");

    let usuarioAtual = null;
    let treinoOriginal = null;
    let contadorExercicios = 1;

    function mostrarMensagem(texto) {
    mensagem.textContent = texto;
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

    function criarSerie(dados = null) {
    const serie = document.createElement("div");

    serie.className = "serie-row";
    serie.dataset.serie = "";

    serie.innerHTML = `
        <div class="form-group">
        <label>Tipo de série</label>
        <select name="tipo-serie[]" data-tipo-serie required>
            <option value="aquecimento">Aquecimento</option>
            <option value="preparatoria">Preparatória</option>
            <option value="valida">Válida</option>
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

    const tipo = serie.querySelector("[data-tipo-serie]");
    const carga = serie.querySelector("[data-carga]");
    const repeticoes = serie.querySelector("[data-repeticoes]");

    if (dados) {
        tipo.value = dados.tipo;
        carga.value = dados.carga;
        repeticoes.value = dados.repeticoes;
    }

    serie.querySelectorAll("input, select").forEach(marcarEventosCampo);

    return serie;
    }

    function criarExercicio(indice, dados = null) {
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

    const inputExercicio = card.querySelector('input[name="exercicio[]"]');
    const containerSeries = card.querySelector("[data-series-container]");

    if (dados) {
        inputExercicio.value = dados.nome;
        inputExercicio.readOnly = true;

        dados.series.forEach((serie) => {
        containerSeries.appendChild(criarSerie(serie));
        });
    } else {
        containerSeries.appendChild(criarSerie());
    }

    marcarEventosCampo(inputExercicio);

    return card;
    }

    function preencherFormulario(treino) {
    inputNome.value = treino.titulo;
    selectDia.value = treino.diaSemana;

    listaExercicios.innerHTML = "";
    contadorExercicios = 0;

    treino.exercicios.forEach((exercicio) => {
        contadorExercicios++;

        listaExercicios.appendChild(
        criarExercicio(contadorExercicios, {
            nome: exercicio.nome,
            series: exercicio.series || []
        })
        );
    });
    }

    async function carregarTreino() {
    if (!idTreino) {
        mostrarMensagem("Nenhum treino foi selecionado.");
        form.querySelectorAll("input, select, button").forEach((campo) => {
        campo.disabled = true;
        });
        return;
    }

    try {
        const caminho = ref(
        database,
        `usuarios/${usuarioAtual.uid}/treinos/${idTreino}`
        );

        const resultado = await get(caminho);

        if (!resultado.exists()) {
        mostrarMensagem("Treino não encontrado.");
        return;
        }

        treinoOriginal = resultado.val();
        preencherFormulario(treinoOriginal);

    } catch (erro) {
        console.error("Erro ao carregar treino:", erro);
        mostrarMensagem("Não foi possível carregar o treino.");
    }
    }

    [inputNome, selectDia].forEach(marcarEventosCampo);

    listaExercicios.addEventListener("click", (event) => {
    const adicionar = event.target.closest(".btn-add-serie");
    const remover = event.target.closest(".btn-remover-serie");

    if (adicionar) {
        const exercicio = adicionar.closest("[data-exercicio]");
        const container = exercicio.querySelector("[data-series-container]");

        container.appendChild(criarSerie());
    }

    if (remover) {
        const serie = remover.closest("[data-serie]");
        const container = serie.parentElement;

        if (container.querySelectorAll("[data-serie]").length > 1) {
        serie.remove();
        } else {
        alert("Cada exercício precisa ter pelo menos uma série.");
        }
    }
    });

    function limparMensagens() {
    erroNome.textContent = "";
    erroDia.textContent = "";
    mensagem.textContent = "";
    sucesso.textContent = "";

    form.querySelectorAll(".error-msg").forEach((span) => {
        span.textContent = "";
    });

    form.querySelectorAll("input, select").forEach((campo) => {
        campo.classList.remove("input-invalid");
    });
    }

    function obterExercicios() {
    let valido = true;
    const exercicios = [];

    const cards = Array.from(
        listaExercicios.querySelectorAll("[data-exercicio]")
    );

    cards.forEach((card, indice) => {
        const nome = treinoOriginal.exercicios[indice].nome;

        const linhas = Array.from(card.querySelectorAll("[data-serie]"));
        const series = [];

        linhas.forEach((linha) => {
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
            erroRepeticoes.textContent = "Informe repetições válidas.";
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

        if (nome.length >= 2 && series.length === linhas.length && series.length > 0) {
        exercicios.push({
            nome,
            series
        });
        }
    });

    if (cards.length === 0 || exercicios.length !== cards.length) {
        valido = false;
    }

    return { exercicios, valido };
    }

    form.addEventListener("submit", async (event) => {
    event.preventDefault();
    limparMensagens();

    if (!treinoOriginal) {
        mostrarMensagem("O treino ainda não foi carregado.");
        return;
    }

    let valido = true;

    const nomeTreino = treinoOriginal.titulo;
    const diaTreino = treinoOriginal.diaSemana;

    if (nomeTreino.length < 3) {
        erroNome.textContent = "Digite um nome com pelo menos 3 caracteres.";
        inputNome.classList.add("input-invalid");
        valido = false;
    }

    if (!diaTreino) {
        erroDia.textContent = "Selecione o dia do treino.";
        selectDia.classList.add("input-invalid");
        valido = false;
    }

    const resultado = obterExercicios();

    if (!resultado.valido) {
        valido = false;
    }

    if (!valido) {
        mostrarMensagem("Corrija os campos destacados antes de continuar.");
        return;
    }

    const novosDados = {
        titulo: nomeTreino,
        diaSemana: diaTreino,
        exercicios: resultado.exercicios
    };

    const dadosAnteriores = {
        titulo: treinoOriginal.titulo,
        diaSemana: treinoOriginal.diaSemana,
        exercicios: treinoOriginal.exercicios
    };

    const houveAlteracao =
        JSON.stringify(dadosAnteriores) !== JSON.stringify(novosDados);

    if (!houveAlteracao) {
        mostrarMensagem("Nenhuma alteração foi realizada.");
        return;
    }

    try {
        const usuario = usuarioAtual;

        const caminhoUsuario = ref(
        database,
        `usuarios/${usuario.uid}`
        );

        const idHistorico = push(
        ref(database, `usuarios/${usuario.uid}/historico`)
        ).key;

        const atualizacao = {
        [`treinos/${idTreino}`]: {
            ...novosDados,
            criadoEm: treinoOriginal.criadoEm || null,
            atualizadoEm: serverTimestamp()
        },

        [`historico/${idHistorico}`]: {
        treinoId: idTreino,
        tituloTreino: treinoOriginal.titulo,
        diaSemana: treinoOriginal.diaSemana,
        exerciciosAnteriores: treinoOriginal.exercicios,
        exerciciosAtualizados: novosDados.exercicios,
        dataAlteracao: serverTimestamp()
        }
        };

        await update(caminhoUsuario, atualizacao);

        sucesso.textContent =
        "Treino atualizado! Histórico anterior salvo com sucesso.";

        setTimeout(() => {
        window.location.href = `detalhes-treino.html?id=${idTreino}`;
        }, 1000);

    } catch (erro) {
        console.error("Erro ao atualizar treino:", erro);
        mostrarMensagem("Não foi possível salvar as alterações.");
    }
    });

    btnCancelar.addEventListener("click", () => {
    window.location.href = `detalhes-treino.html?id=${idTreino}`;
    });

    onAuthStateChanged(auth, async (usuario) => {
    if (usuario) {
        usuarioAtual = usuario;
        await carregarTreino();
    } else {
        window.location.href = "login.html";
    }
    });
