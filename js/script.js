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
