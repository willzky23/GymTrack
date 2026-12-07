document.addEventListener("DOMContentLoaded", () => {
    const fichasPorDia = {
        seg: {
            titulo: "Segunda-feira — Peito e tríceps",
            grupos: [
                { nome: "Peito", exercicios: [["Supino reto:", "50KG"], ["Voador:", "100KG"], ["Crossover:", "40KG"]] },
                { nome: "Ombro", exercicios: [["Elevação lateral:", "20KG"], ["Desenvolvimento:", "30KG"]] },
                { nome: "Tríceps", exercicios: [["Tríceps na polia:", "40KG"], ["Tríceps francês:", "20KG"]] }
            ]
        },
        ter: {
            titulo: "Terça-feira — Costas e bíceps",
            grupos: [
                { nome: "Costas", exercicios: [["Puxada alta:", "70KG"], ["Remada curvada:", "60KG"], ["Pulldown:", "35KG"]] },
                { nome: "Bíceps", exercicios: [["Rosca direta:", "30KG"], ["Rosca martelo:", "16KG"], ["Rosca concentrada:", "14KG"]] }
            ]
        },
        qua: {
            titulo: "Quarta-feira — Pernas",
            grupos: [
                { nome: "Quadríceps", exercicios: [["Agachamento livre:", "120KG"], ["Leg press 45°:", "200KG"], ["Cadeira extensora:", "65KG"]] },
                { nome: "Posterior e Panturrilha", exercicios: [["Mesa flexora:", "50KG"], ["Panturrilha em pé:", "80KG"]] }
            ]
        },
        sex: {
            titulo: "Sexta-feira — Upper body",
            grupos: [
                { nome: "Superiores", exercicios: [["Supino inclinado:", "45KG"], ["Remada baixa:", "65KG"], ["Desenvolvimento halteres:", "24KG"], ["Tríceps corda:", "35KG"], ["Rosca alternada:", "16KG"]] }
            ]
        },
        sab: {
            titulo: "Sábado — Lower",
            grupos: [
                { nome: "Inferiores", exercicios: [["Levantamento terra:", "110KG"], ["Afundo com halteres:", "20KG"], ["Cadeira flexora:", "55KG"], ["Panturrilha sentado:", "50KG"]] }
            ]
        }
    };

    const btnDropdown = document.getElementById("btn-dropdown-dia");
    const menuDias = document.getElementById("menu-dias");
    const diaSelecionado = document.getElementById("dia-selecionado");
    const cardFicha = document.getElementById("card-ficha");
    const containerGrupos = document.getElementById("conteudo-grupos-musculares");

    function carregarFichaDia(chaveDia) {
        const ficha = fichasPorDia[chaveDia] || fichasPorDia.seg;
        if (diaSelecionado) {
            diaSelecionado.textContent = ficha.titulo;
        }
        if (containerGrupos) {
            containerGrupos.innerHTML = ficha.grupos.map((grupo) => `
                <article class="grupo-muscular">
                    <h2>${grupo.nome}</h2>
                    <ul class="lista-exercicios">
                        ${grupo.exercicios.map(([nome, carga]) => `<li><span>${nome}</span> <strong>${carga}</strong></li>`).join("")}
                    </ul>
                </article>
            `).join("");
        }
    }

    // Carrega o dia vindo da URL (?dia=seg, ?dia=ter, etc.)
    const params = new URLSearchParams(window.location.search);
    const diaUrl = params.get("dia");
    if (diaUrl && fichasPorDia[diaUrl]) {
        carregarFichaDia(diaUrl);
    }

    // Dropdown abre/fecha por classe e fecha ao clicar fora
    if (btnDropdown && menuDias) {
        btnDropdown.addEventListener("click", (event) => {
            event.stopPropagation();
            const aberto = menuDias.classList.toggle("aberto");
            btnDropdown.setAttribute("aria-expanded", String(aberto));
        });

        document.addEventListener("click", (event) => {
            if (!menuDias.contains(event.target) && event.target !== btnDropdown) {
                menuDias.classList.remove("aberto");
                btnDropdown.setAttribute("aria-expanded", "false");
            }
        });

        menuDias.querySelectorAll(".opcao-dia").forEach((opcao) => {
            opcao.addEventListener("click", () => {
                carregarFichaDia(opcao.dataset.chave);
                menuDias.classList.remove("aberto");
                btnDropdown.setAttribute("aria-expanded", "false");

                if (cardFicha) {
                    cardFicha.classList.remove("destaque-animado");
                    void cardFicha.offsetWidth;
                    cardFicha.classList.add("destaque-animado");
                }
            });
        });
    }

    // Botão Editar dispara animação CSS via classList
    const btnEditar = document.getElementById("btn-editar-ficha");
    if (btnEditar && cardFicha) {
        btnEditar.addEventListener("click", () => {
            cardFicha.classList.remove("destaque-animado");
            void cardFicha.offsetWidth;
            cardFicha.classList.add("destaque-animado");
        });
    }

    // Botão Excluir com confirm()
    const btnExcluirFicha = document.getElementById("btn-excluir-ficha");
    if (btnExcluirFicha && cardFicha) {
        btnExcluirFicha.addEventListener("click", () => {
            if (confirm("Deseja realmente excluir este treino da ficha?")) {
                cardFicha.remove();
            }
        });
    }
});