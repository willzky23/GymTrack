import { auth, database } from "../firebase.js";

import {
    onAuthStateChanged,
    updatePassword,
    deleteUser,
    signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    ref,
    get,
    update,
    remove
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

const formPerfil = document.getElementById("form-perfil");
const btnLimparPerfil = document.getElementById("btn-limpar-perfil");
const btnExcluirConta = document.getElementById("btn-excluir-conta");
const btnSairConta = document.getElementById("btn-sair-conta");

let usuarioAtual = null;

// Carrega os dados do usuário logado diretamente do Realtime Database
onAuthStateChanged(auth, async (usuario) => {
    if (!usuario) return;
    usuarioAtual = usuario;

    try {
        const snapshot = await get(ref(database, "usuarios/" + usuario.uid));
        if (snapshot.exists()) {
            const dados = snapshot.val();

            const nome = dados.nome || "Usuário";
            const email = dados.email || usuario.email || "";
            const metaPeso = dados.metaPeso || 90;
            const objetivo = dados.objetivo || "Hipertrofia";
            const nivel = dados.nivel || "Intermediário";

            // Atualiza os textos do cartão à esquerda
            document.getElementById("nome-perfil").textContent = nome;
            document.getElementById("email-perfil-display").textContent = email;
            document.getElementById("pilula-meta").textContent = `Meta: ${metaPeso} KG`;
            document.getElementById("texto-nivel-atual").textContent = nivel;
            document.getElementById("texto-objetivo-atual").textContent = objetivo;

            // Preenche os inputs do formulário à direita
            document.getElementById("nome").value = nome;
            document.getElementById("email").value = email;
            document.getElementById("metaPeso").value = metaPeso;
            document.getElementById("objetivo").value = objetivo;

            const radioNivel = formPerfil.querySelector(`input[name="nivel"][value="${nivel}"]`);
            if (radioNivel) radioNivel.checked = true;
        }
    } catch (erro) {
        console.error("Erro ao carregar perfil do Firebase:", erro);
    }
});

// Confirmação antes de limpar o formulário
if (btnLimparPerfil) {
    btnLimparPerfil.addEventListener("click", (event) => {
        if (!confirm("Deseja limpar todos os campos do formulário?")) {
            event.preventDefault();
        } else {
            limparErros();
        }
    });
}

// Envio e validação do formulário + gravação no Realtime Database
if (formPerfil) {
    formPerfil.addEventListener("submit", async (event) => {
        event.preventDefault();
        limparErros();

        let valido = true;

        const nomeInput = document.getElementById("nome");
        const emailInput = document.getElementById("email");
        const senhaInput = document.getElementById("newPassword");
        const confirmarSenhaInput = document.getElementById("confirmPassword");
        const pesoInput = document.getElementById("metaPeso");
        const objetivoSelect = document.getElementById("objetivo");
        const nivelSelecionado = formPerfil.querySelector('input[name="nivel"]:checked');

        if (nomeInput.value.trim().length < 3) {
            exibirErro(nomeInput, "erro-nome", "Informe um nome com pelo menos 3 caracteres.");
            valido = false;
        }

        if (!emailInput.value.trim().includes("@")) {
            exibirErro(emailInput, "erro-email", 'Informe um e-mail válido com "@".');
            valido = false;
        }

        // Senha opcional: só valida se o usuário preencher algo
        const novaSenha = senhaInput.value.trim();
        const confirmarSenha = confirmarSenhaInput.value.trim();
        if (novaSenha.length > 0 || confirmarSenha.length > 0) {
            if (novaSenha.length < 6) {
                exibirErro(senhaInput, "erro-senha", "A nova senha deve ter no mínimo 6 caracteres.");
                valido = false;
            }
            if (novaSenha !== confirmarSenha) {
                exibirErro(confirmarSenhaInput, "erro-confirmar-senha", "As senhas não conferem.");
                valido = false;
            }
        }

        if (Number(pesoInput.value) < 30 || Number(pesoInput.value) > 250) {
            exibirErro(pesoInput, "erro-peso", "Informe uma meta entre 30 kg e 250 kg.");
            valido = false;
        }

        if (!valido) return;

        // Campos alinhados com o padrão do cadastro.js (nome, email, metaPeso, objetivo, nivel)
        const dadosAtualizados = {
            nome: nomeInput.value.trim(),
            email: emailInput.value.trim(),
            metaPeso: Number(pesoInput.value),
            objetivo: objetivoSelect.value,
            nivel: nivelSelecionado ? nivelSelecionado.value : "Intermediário",
            atualizadoEm: Date.now()
        };

        try {
            if (usuarioAtual) {
                await update(ref(database, "usuarios/" + usuarioAtual.uid), dadosAtualizados);

                if (novaSenha) {
                    await updatePassword(usuarioAtual, novaSenha);
                }
            }

            // Atualiza a interface imediatamente
            document.getElementById("nome-perfil").textContent = dadosAtualizados.nome;
            document.getElementById("email-perfil-display").textContent = dadosAtualizados.email;
            document.getElementById("pilula-meta").textContent = `Meta: ${dadosAtualizados.metaPeso} KG`;
            document.getElementById("texto-nivel-atual").textContent = dadosAtualizados.nivel;
            document.getElementById("texto-objetivo-atual").textContent = dadosAtualizados.objetivo;

            senhaInput.value = "";
            confirmarSenhaInput.value = "";

            document.getElementById("banner-sucesso").classList.remove("oculto");
        } catch (erro) {
            console.error("Erro ao salvar perfil:", erro);
            if (erro.code === "auth/requires-recent-login") {
                exibirErro(senhaInput, "erro-senha", "Por segurança, faça login novamente antes de alterar a senha.");
            }
        }
    });
}

// Excluir conta
if (btnExcluirConta) {
    btnExcluirConta.addEventListener("click", async () => {
        if (!confirm("Tem certeza que deseja excluir permanentemente sua conta?")) return;

        try {
            if (usuarioAtual) {
                await remove(ref(database, "usuarios/" + usuarioAtual.uid));
                await deleteUser(usuarioAtual);
            }
            window.location.href = "index.html";
        } catch (erro) {
            console.error("Erro ao excluir conta:", erro);
            alert("Faça login novamente antes de excluir a conta.");
        }
    });
}

// Sair da conta
if (btnSairConta) {
    btnSairConta.addEventListener("click", async (event) => {
        event.preventDefault();
        try {
            await signOut(auth);
        } finally {
            window.location.href = "login.html";
        }
    });
}

function exibirErro(campo, idSpan, texto) {
    campo.classList.add("campo-invalido");
    const span = document.getElementById(idSpan);
    if (span) span.textContent = texto;
}

function limparErros() {
    document.querySelectorAll(".campo-invalido").forEach((el) => el.classList.remove("campo-invalido"));
    document.querySelectorAll(".msg-erro").forEach((span) => { span.textContent = ""; });
    const banner = document.getElementById("banner-sucesso");
    if (banner) banner.classList.add("oculto");
}