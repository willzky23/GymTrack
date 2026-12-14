import { database, auth } from "../firebase.js";

import {ref, get
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const nomeTreino = document.getElementById("treino-hoje-nome");
const pesoAtualTexto = document.getElementById("peso-atual-texto");
const metaPesoTexto = document.getElementById("meta-peso-texto");
const barraProgresso = document.getElementById("barra-progresso");
const corpoTabelaHistorico = document.getElementById("corpo-tabela-historico");


onAuthStateChanged(auth, async (usuario) => {

    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    const uid = usuario.uid;

    try {
        const dias = [
            "Domingo",
            "Segunda-feira",
            "Terça-feira",
            "Quarta-feira",
            "Quinta-feira",
            "Sexta-feira",
            "Sábado"
        ];

        const diaAtual = dias[new Date().getDay()];

        const caminhoTreinos = ref(
            database,
            `usuarios/${uid}/treinos`
        );

        const resultadoTreinos = await get(caminhoTreinos);

        if (resultadoTreinos.exists()) {

            const treinos = Object.values(resultadoTreinos.val());

            const treinoHoje = treinos.find(
                treino => treino.diaSemana === diaAtual
            );

            nomeTreino.textContent = treinoHoje
                ? treinoHoje.titulo
                : "Nenhum treino para hoje";

        } else {
            nomeTreino.textContent = "Nenhum treino cadastrado";
        }

        const caminhoMeta = ref(
            database,
            `usuarios/${uid}/metaPeso`
        );

        const resultadoMeta = await get(caminhoMeta);

        const metaPeso = resultadoMeta.exists()
            ? Number(resultadoMeta.val())
            : null;

        const caminhoPesos = ref(
            database,
            `usuarios/${uid}/pesos`
        );

        const resultadoPesos = await get(caminhoPesos);

        if (!resultadoPesos.exists()) {

            pesoAtualTexto.textContent = "-- kg";

            metaPesoTexto.textContent = metaPeso !== null
                ? `${metaPeso} kg`
                : "-- kg";

            barraProgresso.style.width = "0%";

            return;
        }

        const registros = Object.values(resultadoPesos.val());

        registros.sort((a, b) =>
            a.data.localeCompare(b.data)
        );

        const primeiroRegistro = registros[0];
        const ultimoRegistro = registros[registros.length - 1];
        const pesoInicial = Number(primeiroRegistro.peso);
        const pesoAtual = Number(ultimoRegistro.peso);

        pesoAtualTexto.textContent = `${pesoAtual.toFixed(1)} kg`;
        metaPesoTexto.textContent = metaPeso !== null
            ? `${metaPeso} kg`
            : "-- kg";

        if (metaPeso !== null && metaPeso > pesoInicial) {

            const progresso =
                ((pesoAtual - pesoInicial) / (metaPeso - pesoInicial)) * 100;

            const progressoLimitado = Math.min(
                100,
                Math.max(0, progresso)
            );

            barraProgresso.style.width = `${progressoLimitado}%`;

        } else {
            barraProgresso.style.width = "0%";
        }

                const caminhoHistorico = ref(
            database,
            `usuarios/${uid}/historico`
        );

        const resultadoHistorico = await get(caminhoHistorico);
        corpoTabelaHistorico.innerHTML = "";

        if (resultadoHistorico.exists()) {
            const registrosHistorico = Object.values(resultadoHistorico.val());

            registrosHistorico.sort((a, b) =>
                Number(b.dataAlteracao || 0) - Number(a.dataAlteracao || 0)
            );

            registrosHistorico.slice(0, 4).forEach((item) => {
                const tr = document.createElement("tr");

                const tdTreino = document.createElement("td");
                tdTreino.textContent = item.tituloTreino || "Treino";

                const tdDia = document.createElement("td");
                tdDia.textContent = item.diaSemana || "--";

                const listaEx = item.exerciciosAtualizados || item.exerciciosAnteriores || [];
                const tdExercicios = document.createElement("td");
                tdExercicios.textContent = `${listaEx.length} exercício(s)`;

                const tdData = document.createElement("td");
                tdData.textContent = item.dataAlteracao
                    ? new Date(Number(item.dataAlteracao)).toLocaleDateString("pt-BR")
                    : "--/--/----";

                tr.append(tdTreino, tdDia, tdExercicios, tdData);
                corpoTabelaHistorico.appendChild(tr);
            });
        } else {
            corpoTabelaHistorico.innerHTML = `
                <tr>
                    <td colspan="4" class="tabela-vazia">Nenhuma alteração registrada ainda.</td>
                </tr>
            `;
        }

    } catch (erro) {
        console.error("Erro ao carregar informações da Home:", erro);
    }

});
