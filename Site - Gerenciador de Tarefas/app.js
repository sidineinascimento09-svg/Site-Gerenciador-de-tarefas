const CHAVE_TAREFAS = "organizaMaisTarefas";

function obterTarefas() {
  const salvo = localStorage.getItem(CHAVE_TAREFAS);
  return salvo ? JSON.parse(salvo) : [];
}

function gravarTarefas(tarefas) {
  localStorage.setItem(CHAVE_TAREFAS, JSON.stringify(tarefas));
}

// Marca o link da página atual no menu
const paginaAtual = window.location.pathname.split("/").pop() || "index.html";
document.querySelectorAll("nav a").forEach((link) => {
  if (link.getAttribute("href") === paginaAtual) {
    link.classList.add("ativo");
  }
});

// Resumo e barra de progresso na página inicial
const qtdPendentes = document.getElementById("qtd-pendentes");
const qtdConcluidas = document.getElementById("qtd-concluidas");
const qtdIncertas = document.getElementById("qtd-incertas");
const barraProgresso = document.getElementById("barra-progresso");
const textoProgresso = document.getElementById("texto-progresso");

if (qtdPendentes && qtdConcluidas) {
  const tarefas = obterTarefas();
  const total = tarefas.length;
  const concluidas = tarefas.filter(t => t.concluida).length;
  const duvidas = tarefas.filter(t => !t.concluida && t.incerta).length;
  const confirmadas = tarefas.filter(t => !t.concluida && !t.incerta).length;

  qtdPendentes.textContent = confirmadas;
  qtdConcluidas.textContent = concluidas;
  if (qtdIncertas) {
    qtdIncertas.textContent = duvidas;
  }

  if (barraProgresso && textoProgresso) {
    const percentual = total === 0 ? 0 : Math.round((concluidas / total) * 100);
    textoProgresso.textContent = `${percentual}%`;
    barraProgresso.style.width = `${percentual}%`;
  }
}

// Cadastro, filtro e listagem na página de tarefas
const formTarefa = document.getElementById("form-tarefa");
const listaTarefas = document.getElementById("lista-tarefas");
const campoBusca = document.getElementById("busca-tarefa");
const botoesFiltro = document.querySelectorAll(".filtro-btn");
let filtroAtual = "todas";

function montarCartaoTarefa(tarefa) {
  const li = document.createElement("li");
  if (tarefa.incerta && !tarefa.concluida) {
    li.classList.add("cartao-duvida");
  }

  let status = "Confirmada";
  if (tarefa.concluida) {
    status = "Concluída";
  } else if (tarefa.incerta) {
    status = "A confirmar";
  }

  const span = document.createElement("span");
  span.className = "titulo-tarefa";
  span.textContent = `${tarefa.titulo} — ${tarefa.data} (${status})`;
  li.appendChild(span);

  if (!tarefa.concluida && tarefa.incerta) {
    const btnConfirmar = document.createElement("button");
    btnConfirmar.type = "button";
    btnConfirmar.textContent = "Confirmar";
    btnConfirmar.onclick = () => confirmarTarefa(tarefa.id);
    li.appendChild(btnConfirmar);
  }

  if (!tarefa.concluida) {
    const btnConcluir = document.createElement("button");
    btnConcluir.type = "button";
    btnConcluir.textContent = "Concluir";
    btnConcluir.onclick = () => concluirTarefa(tarefa.id);
    li.appendChild(btnConcluir);
  }

  const btnExcluir = document.createElement("button");
  btnExcluir.type = "button";
  btnExcluir.textContent = "Excluir";
  btnExcluir.onclick = () => removerTarefa(tarefa.id);
  li.appendChild(btnExcluir);

  return li;
}

function atualizarListaTarefas() {
  if (!listaTarefas) return;

  const termo = campoBusca ? campoBusca.value.trim().toLowerCase() : "";
  let tarefas = obterTarefas().filter(t =>
    t.titulo.toLowerCase().includes(termo)
  );

  if (filtroAtual === "confirmadas") {
    tarefas = tarefas.filter(t => !t.concluida && !t.incerta);
  } else if (filtroAtual === "duvida") {
    tarefas = tarefas.filter(t => !t.concluida && t.incerta);
  }

  listaTarefas.innerHTML = "";

  if (tarefas.length === 0) {
    const vazio = document.createElement("li");
    vazio.textContent = "Nenhuma tarefa encontrada.";
    listaTarefas.appendChild(vazio);
    return;
  }

  tarefas.forEach(t => listaTarefas.appendChild(montarCartaoTarefa(t)));
}

function confirmarTarefa(id) {
  const atualizadas = obterTarefas().map(t =>
    t.id === id ? { ...t, incerta: false } : t
  );
  gravarTarefas(atualizadas);
  atualizarListaTarefas();
}

function concluirTarefa(id) {
  const atualizadas = obterTarefas().map(t =>
    t.id === id ? { ...t, concluida: true, incerta: false } : t
  );
  gravarTarefas(atualizadas);
  atualizarListaTarefas();
}

function removerTarefa(id) {
  if (!confirm("Deseja excluir esta tarefa?")) return;
  const restantes = obterTarefas().filter(t => t.id !== id);
  gravarTarefas(restantes);
  atualizarListaTarefas();
}

botoesFiltro.forEach((btn) => {
  btn.addEventListener("click", () => {
    botoesFiltro.forEach(b => b.classList.remove("ativo"));
    btn.classList.add("ativo");
    filtroAtual = btn.getAttribute("data-filtro");
    atualizarListaTarefas();
  });
});

if (campoBusca) {
  campoBusca.addEventListener("input", atualizarListaTarefas);
}

if (formTarefa) {
  formTarefa.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const titulo = document.getElementById("titulo").value.trim();
    const data = document.getElementById("data").value;
    const incerta = document.getElementById("incerta")
      ? document.getElementById("incerta").checked
      : false;

    if (!titulo || !data) return;

    const tarefas = obterTarefas();
    tarefas.push({
      id: Date.now(),
      titulo,
      data,
      concluida: false,
      incerta
    });

    gravarTarefas(tarefas);
    formTarefa.reset();
    atualizarListaTarefas();
  });

  atualizarListaTarefas();
}

// Calendário mensal e consulta por data
const dataCalendario = document.getElementById("data-calendario");
const listaCalendario = document.getElementById("lista-calendario");
const gradeCalendario = document.getElementById("grade-calendario");
const tituloMesAtual = document.getElementById("mes-atual");
const btnMesAnterior = document.getElementById("mes-anterior");
const btnProximoMes = document.getElementById("proximo-mes");

if (dataCalendario && listaCalendario && gradeCalendario && tituloMesAtual) {
  const hoje = new Date();
  let anoExibido = hoje.getFullYear();
  let mesExibido = hoje.getMonth();
  let dataSelecionada = "";

  function formatarDataISO(ano, mesZeroBased, dia) {
    const m = String(mesZeroBased + 1).padStart(2, "0");
    const d = String(dia).padStart(2, "0");
    return `${ano}-${m}-${d}`;
  }

  function mostrarTarefasDaData(dataISO) {
    dataSelecionada = dataISO;
    dataCalendario.value = dataISO;
    const filtradas = obterTarefas().filter(t => t.data === dataISO);
    listaCalendario.innerHTML = "";

    if (!dataISO) {
      const li = document.createElement("li");
      li.textContent = "Clique em um dia do calendário ou escolha uma data acima.";
      listaCalendario.appendChild(li);
      return;
    }

    if (filtradas.length === 0) {
      const li = document.createElement("li");
      li.textContent = `Nenhuma tarefa para ${dataISO}.`;
      listaCalendario.appendChild(li);
      return;
    }

    filtradas.forEach((t) => {
      const li = document.createElement("li");
      let status = "Confirmada";
      if (t.concluida) {
        status = "Concluída";
      } else if (t.incerta) {
        status = "A confirmar";
      }
      li.textContent = `${t.titulo} — ${t.data} (${status})`;
      listaCalendario.appendChild(li);
    });
  }

  function renderizarCalendario() {
    const tarefas = obterTarefas();
    const primeiroDiaMes = new Date(anoExibido, mesExibido, 1);
    const totalDiasMes = new Date(anoExibido, mesExibido + 1, 0).getDate();
    const diaSemanaInicio = primeiroDiaMes.getDay();

    const nomeMes = primeiroDiaMes.toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric"
    });
    tituloMesAtual.textContent = nomeMes;

    gradeCalendario.innerHTML = "";

    const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    diasSemana.forEach((nomeDia) => {
      const cab = document.createElement("div");
      cab.className = "dia-semana";
      cab.textContent = nomeDia;
      gradeCalendario.appendChild(cab);
    });

    for (let i = 0; i < diaSemanaInicio; i++) {
      const vazio = document.createElement("div");
      vazio.className = "dia-celula dia-vazio";
      gradeCalendario.appendChild(vazio);
    }

    for (let dia = 1; dia <= totalDiasMes; dia++) {
      const dataISO = formatarDataISO(anoExibido, mesExibido, dia);
      const tarefasDoDia = tarefas.filter(t => t.data === dataISO);

      const celula = document.createElement("div");
      celula.className = "dia-celula";
      if (tarefasDoDia.length > 0) celula.classList.add("dia-com-tarefa");
      if (dataISO === dataSelecionada) celula.classList.add("dia-selecionado");

      const numSpan = document.createElement("span");
      numSpan.className = "dia-numero";
      numSpan.textContent = dia;
      celula.appendChild(numSpan);

      if (tarefasDoDia.length > 0) {
        const badge = document.createElement("span");
        badge.className = "marcador-tarefa";
        badge.textContent = tarefasDoDia.length === 1 ? "1 tarefa" : `${tarefasDoDia.length} tarefas`;
        celula.appendChild(badge);
      }

      celula.addEventListener("click", () => {
        mostrarTarefasDaData(dataISO);
        renderizarCalendario();
      });

      gradeCalendario.appendChild(celula);
    }
  }

  dataCalendario.addEventListener("change", () => {
    const escolhida = dataCalendario.value;
    if (escolhida) {
      const [anoStr, mesStr] = escolhida.split("-");
      anoExibido = Number(anoStr);
      mesExibido = Number(mesStr) - 1;
    }
    mostrarTarefasDaData(escolhida);
    renderizarCalendario();
  });

  if (btnMesAnterior) {
    btnMesAnterior.addEventListener("click", () => {
      mesExibido--;
      if (mesExibido < 0) {
        mesExibido = 11;
        anoExibido--;
      }
      renderizarCalendario();
    });
  }

  if (btnProximoMes) {
    btnProximoMes.addEventListener("click", () => {
      mesExibido++;
      if (mesExibido > 11) {
        mesExibido = 0;
        anoExibido++;
      }
      renderizarCalendario();
    });
  }

  renderizarCalendario();
  mostrarTarefasDaData("");
}

// Lista de concluídas na página de concluídas
const listaConcluidas = document.getElementById("lista-concluidas");

if (listaConcluidas) {
  const concluidas = obterTarefas().filter(t => t.concluida);

  if (concluidas.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Nenhuma tarefa concluída.";
    listaConcluidas.appendChild(li);
  } else {
    concluidas.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = `${t.titulo} — ${t.data} (Concluída)`;
      listaConcluidas.appendChild(li);
    });
  }
}