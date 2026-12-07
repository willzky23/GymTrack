import { auth } from "../firebase.js";
import { signInWithEmailAndPassword }
    from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const formulario = document.getElementById("form-login");
const mensagem = document.getElementById("mensagem");

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const email = document.getElementById("e-mail").value;
    const senha = document.getElementById("password").value;

    mensagem.textContent = "Entrando...";

    try {
        await signInWithEmailAndPassword(auth, email, senha);

        window.location.href = "home.html";
    } catch (erro) {
        console.error(erro);

        if (erro.code === "auth/invalid-credential") {
            mensagem.textContent = "E-mail ou senha incorretos.";
        } else if (erro.code === "auth/too-many-requests") {
            mensagem.textContent = "Muitas tentativas. Tente novamente mais tarde.";
        } else {
            mensagem.textContent = "Não foi possível entrar. Verifique os dados.";
        }
    }
});

    var btnTema = document.getElementById("btnTema");   

    btnTema.addEventListener("click", function () {
    document.body.classList.toggle("escuro");
    var escuro = document.body.classList.contains("escuro");
    btnTema.textContent = escuro ? "☀️ Claro" : "🌙 Escuro";
    localStorage.setItem("tema", escuro ? "escuro" : "claro");
    });

    var temaSalvo = localStorage.getItem("tema");

    if (temaSalvo === "escuro") {
        document.body.classList.add("escuro");
        btnTema.textContent = "☀️ Claro";
    } else {
        btnTema.textContent = "🌙 Escuro";
    }

    var menuToggle = document.getElementById("menuToggle");
    var menuLista = document.getElementById("menuLista");

    menuToggle.addEventListener("click", function () {
        menuLista.classList.toggle("ativo");
        var aberto = menuLista.classList.contains("ativo");
        menuToggle.textContent = aberto ? "✕" : "☰";
        menuToggle.setAttribute("aria-expanded", aberto);
    });

    menuLista.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            menuLista.classList.remove("ativo");
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
