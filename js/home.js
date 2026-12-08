
import { database, auth } from "../firebase.js";

import {
    ref,
    get
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const nomeTreino = document.getElementById("treino-hoje-nome");

onAuthStateChanged(auth, async (usuario) => {
    if (!usuario) return;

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

    const caminho = ref(database, `usuarios/${usuario.uid}/treinos`);
    const resultado = await get(caminho);

    if (resultado.exists()) {
        const treinos = Object.values(resultado.val());

        const treinoHoje = treinos.find(
            treino => treino.diaSemana === diaAtual
        );

        nomeTreino.textContent = treinoHoje
            ? treinoHoje.titulo
            : "Nenhum treino para hoje";
    } else {
        nomeTreino.textContent = "Nenhum treino cadastrado";
    }
});
