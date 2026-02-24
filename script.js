let transacoes = [];
let grafico;

// ================= INÍCIO =================
window.onload = function () {
    const dados = localStorage.getItem("transacoes");

    if (dados) {
        try {
            const parsed = JSON.parse(dados);

            // MIGRAÇÃO AUTOMÁTICA (corrige dados antigos)
            transacoes = parsed.map(t => ({
                id: t.id || Date.now() + Math.random(),
                tipo: t.tipo || "Despesa",
                categoria: t.categoria || "Outros",
                valor: Number(t.valor) || 0,
                mes: t.mes || new Date().getMonth() + 1,
                ano: t.ano || new Date().getFullYear()
            }));

        } catch {
            transacoes = [];
        }
    }

    popularFiltroMes();
    criarGrafico();
    recalcularTudo();
};

// ================= SALVAR =================
function salvar() {
    localStorage.setItem("transacoes", JSON.stringify(transacoes));
}

// ================= CRIAR TRANSAÇÃO =================
function criarTransacao(tipo, categoria, valor) {
    const hoje = new Date();

    const transacao = {
        id: Date.now(),
        tipo,
        categoria,
        valor: Number(valor),
        mes: hoje.getMonth() + 1,
        ano: hoje.getFullYear()
    };

    transacoes.push(transacao);
    salvar();
    popularFiltroMes();
    recalcularTudo();
}

// ================= RECEITA =================
function adicionarReceita() {
    const valor = document.getElementById("receita").value;
    if (valor > 0) criarTransacao("Receita", "Receita", valor);
}

// ================= DESPESA =================
function adicionarDespesa() {
    const valor = document.getElementById("despesa").value;
    const categoria = document.getElementById("categoria").value;
    if (valor > 0) criarTransacao("Despesa", categoria, valor);
}

// ================= HISTÓRICO =================
function mostrarHistorico(lista) {
    const ul = document.getElementById("historico");
    ul.innerHTML = "";

    lista.forEach(t => {
        const li = document.createElement("li");

        li.innerHTML = `
            <span>${t.categoria} (${t.mes}/${t.ano})</span>
            <span>
                R$ ${t.valor.toFixed(2)}
                <button onclick="excluir(${t.id})">❌</button>
            </span>
        `;

        ul.appendChild(li);
    });
}

// ================= EXCLUIR =================
function excluir(id) {
    transacoes = transacoes.filter(t => t.id !== id);
    salvar();
    recalcularTudo();
}

// ================= FILTRO =================
function popularFiltroMes() {
    const select = document.getElementById("filtroMes");
    const meses = [...new Set(transacoes.map(t => `${t.mes}/${t.ano}`))];

    select.innerHTML = `<option value="todos">Todos os meses</option>`;

    meses.forEach(m => {
        select.innerHTML += `<option value="${m}">${m}</option>`;
    });
}

function filtrarPorMes() {
    const valor = document.getElementById("filtroMes").value;

    if (valor === "todos") {
        recalcularTudo();
        return;
    }

    const [mes, ano] = valor.split("/");

    const filtradas = transacoes.filter(t =>
        t.mes == mes && t.ano == ano
    );

    atualizarResumo(filtradas);
    mostrarHistorico(filtradas);
    atualizarGrafico(filtradas);
}

// ================= RESET =================
function resetarMes() {
    const hoje = new Date();
    const mes = hoje.getMonth() + 1;
    const ano = hoje.getFullYear();

    transacoes = transacoes.filter(t =>
        !(t.mes == mes && t.ano == ano)
    );

    salvar();
    recalcularTudo();
}

// ================= RESUMO =================
function recalcularTudo() {
    atualizarResumo(transacoes);
    mostrarHistorico(transacoes);
    atualizarGrafico(transacoes);
}

function atualizarResumo(lista) {
    let receita = 0;
    let despesa = 0;

    lista.forEach(t => {
        if (t.tipo === "Receita") receita += t.valor;
        else despesa += t.valor;
    });

    document.getElementById("totalReceita").innerText = "R$ " + receita.toFixed(2);
    document.getElementById("totalDespesa").innerText = "R$ " + despesa.toFixed(2);
    document.getElementById("saldo").innerText = "R$ " + (receita - despesa).toFixed(2);
}

// ================= GRÁFICO =================
function criarGrafico() {
    const ctx = document.getElementById("grafico").getContext("2d");

    grafico = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: ["green", "red", "blue", "orange", "purple", "gray"]
            }]
        }
    });
}

function atualizarGrafico(lista) {
    if (!grafico) return;

    let categorias = {};

    lista.forEach(t => {
        if (!categorias[t.categoria]) categorias[t.categoria] = 0;
        categorias[t.categoria] += t.valor;
    });

    grafico.data.labels = Object.keys(categorias);
    grafico.data.datasets[0].data = Object.values(categorias);
    grafico.update();
}