/* ==================================  Local Storage ============================*/
/* função responsável por buscar os dados na local Storage */
const getData = (key) => JSON.parse(localStorage.getItem(key)) || [];

/* função responsável por incluir novos dados na local Storage */
const setData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

/* ================================== SALAS ===================================== */
function criarSala() {
    /* Pega o elemento input com id nomeSala */
    const nome = document.getElementById("nomeSala").value.trim();

    /* Verifica se o nome que foi inserido é válido */
    if (!nome) return alert("Digite um nome válido!");

    /* cria a constante e armazena os dados da local Storage*/
    const salas = getData("salas");

    // Procura se já existe uma sala com o mesmo nome (ignorando maiúsculas)
    const salaExistente = salas.find(s => s.nome.toLowerCase() === nome.toLowerCase());

    // Se encontrou, avisa o usuário e para o código aqui
    if (salaExistente) { return alert("Já existe uma sala com esse nome"); }

    /* Alimenta o Array de salas com o novo registro */
    salas.push({ id: Date.now(), nome });

    /* Inclui no local Storage o novo valor substituindo o antigo */
    setData("salas", salas);

    /* Atualiza o select do cadastro alunos */
    atualizarSelectSala();
    /* Atualiza o select do registro de chamada */
    atualizarFiltroSala();
}

/* ======================== SELECTS ====================================== */
function atualizarSelectSala() {
    /* cria a constante e salva o valor buscado na local Storage */
    const salas = getData("salas");
    /* Pega o select com id selectSala */
    const select = document.getElementById("selectSala");

    /* inclui o HTML option dentro do select */
    select.innerHTML = `<option value="" selected disabled>Selecione uma sala</option>`;
    /* inclui um option para cada elemento do local Storage */
    salas.forEach(element => {
        select.innerHTML += `<option value="${element.id}">${element.nome}</option>`
    });
}

function atualizarFiltroSala() {
    /* cria a constante e salva o valor buscado na local Storage */
    const salas = getData("salas");
    /* Pega o select com id filtroSala */
    const select = document.getElementById("filtroSala");

    /* inclui o HTML option dentro do select */
    select.innerHTML = `<option value="" selected disabled>Selecione uma sala</option>`;
    /* inclui um option para cada elemento do local Storage */
    salas.forEach(element => {
        select.innerHTML += `<option value="${element.id}">${element.nome}</option>`
    });
}

/* ========================== ALUNO ======================================= */
function cadastrarAlunos() {
    /* pega elemento valor do input com id nomeAluno */
    const nome = document.getElementById("nomeAluno").value;
    /* pega elemento valor do select com id selectSala */
    const selectId = document.getElementById("selectSala").value;

    /* verifica se o nome foi preenchido corretamente */
    if (!nome.trim()) return alert("Digite um nome válido");

    /* Verificar se a sala foi selecionada */
    if (!selectId) return alert("A sala deve ser solicitada");

    /* cria constante que guarda valores do local Storage */
    const alunos = getData("alunos");

    /* inclui no array os dados do novo aluno registrado */
    alunos.push({ id: Date.now(), nome, selectId });

    /* Atualiza os dados da local Storage */
    setData("alunos", alunos);

    /* função que atualiza a lista de alunos */
    listarAlunos();
}

function listarAlunos() {
    /* busca dados do local Storage dos alunos */
    const alunos = getData("alunos");
    /* busca dados do local Storage das salas */
    const salas = getData("salas");
    /* busca elemento ul com id listaAlunos */
    const lista = document.getElementById("listaAlunos");

    // Limpa a visualização antes de atualizar
    lista.innerHTML = ``;
    
    // Para cada aluno, cria um item <li> com botões de editar e excluir
    alunos.forEach(a => {
        // Busca o objeto da sala que tem o mesmo ID salvo no aluno
        const sala = salas.find(s => s.id == a.selectId);
        
        lista.innerHTML += `
            <li class="list-group-item">
                <div>
                    ${a.nome}
                    <span class="badge bg-secondary">${sala?.nome || 'sem sala'}</span>
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-warning" onclick="editarAluno(${a.id})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="excluirAluno(${a.id})">Excluir</button>
                </div>
            </li>`;
    });
}

/* ============================== CHAMADAS ==================================== */
function carregarChamada() {
    /* busca dados do local Storage dos alunos */
    const alunos = getData("alunos");
    /* busca dados do local Storage das presenças */
    const presencas = getData("presencas");

    /* busca elemento select com id filtroSala */
    const salaId = document.getElementById("filtroSala").value;
    /* busca elemento input com id dataChamada */
    const data = document.getElementById("dataChamada").value;
    /* busca elemento div com id chamada */
    const container = document.getElementById("chamada");

    /* verifica se a sala não foi selecionada */
    if (!salaId) return alert("Preencha qual é a sala");
    /* verifica se a data foi preencida */
    if (!data) return alert("Preencha a data da chamada");

    /* Filtra o array alunos com os dados dos alunos que possuem selectId igual ao salaId */
    const alunosSala = alunos.filter(a => a.selectId == salaId);

    container.innerHTML = ``;

    alunosSala.forEach(a => {
        const registro = presencas.find(p => p.alunoId == a.id && p.data == data);

        // Pega a última ação do histórico (para saber o estado atual)
        const ultimoRegistro = registro?.historico[ registro.historico.length - 1 ];

        const checked = registro?.presente ? "checked" : "";
        const classe = registro ? (registro.presente) ? "presente" : "ausente" : "";

        container.innerHTML += `
            <div class="d-flex justify-content-between align-items-center border p-2 mb-2 rounded ${classe}">
                ${a.nome}
                <input type="checkbox" ${checked} onchange="marcarPresenca(${a.id}, this)">
            </div>
        `;
    });
}

/* ============================= PRESENÇA ===================================*/

function marcarPresenca(alunoId, checkbox) {
    /* cria constante e pega o elemento com id dataChamada */
    const data = document.getElementById("dataChamada").value;
    const justificativa = document.getElementById("justificativa").value.trim();

    /* cria variável local e pega os dados das presenças no local Storage */
    let presencas = getData("presencas");

    /* busca as presenças existentes para o aluno na determinada data */
    const existente = presencas.find(p => p.alunoId == alunoId && p.data == data);

    // Lógica para bloquear alterações retroativas sem justificativa
    const hoje = new Date();
    const dataAtual = hoje.toISOString().split("T")[0];
    const alteracaoForaPrazo = data < dataAtual;

    if (alteracaoForaPrazo && !justificativa) {
        // Desfaz o clique do usuário no checkbox
        checkbox.checked = !checkbox.checked;
        return alert("Alterações após o dia precisam de justificativa");
    }

    // Cria o novo ponto no histórico com data/hora e o status do checkbox
    const novoHistorico = {
        presente: checkbox.checked,
        timestamp: new Date().toISOString(),
        justificativa: justificativa || null
    };

    // Se já tinha registro, adiciona ao histórico; se não, cria o registro do zero
    if (existente) {
        existente.historico.push(novoHistorico);
    } else {
        presencas.push({ alunoId, data, historico: [novoHistorico] });
    }

    // Salva a nova lista de presenças
    setData("presencas", presencas);

    // Atualiza a cor da linha (verde/vermelho) imediatamente na tela
    const linha = checkbox.parentElement;
    linha.classList.remove("presente", "ausente");
    linha.classList.add(checkbox.checked ? "presente" : "ausente");
}


/* ================= RELATÓRIOS (Cálculos e Estatísticas) ================= */

function gerarRelatorios() {
    const alunos = getData("alunos");
    const salas = getData("salas");
    const presencas = getData("presencas");
    const dataInicial = document.getElementById("dataInicial").value;
    const dataFinal = document.getElementById("dataFinal").value;
    const container = document.getElementById("relatorios");

    container.innerHTML = "";

    alunos.forEach(aluno => {
        // Filtra todas as presenças registradas para este aluno específico
        let registros = presencas.filter(p => p.alunoId == aluno.id);

        // Se o usuário definiu um período, filtra as datas dentro dele
        if (dataInicial && dataFinal) {
            registros = registros.filter(r => r.data >= dataInicial && r.data <= dataFinal);
        }

        const total = registros.length;

        // Conta quantas vezes o último status do histórico foi "presente"
        const presencasAluno = registros.filter(r => {
            const ultimo = r.historico[r.historico.length - 1];
            return ultimo.presente;
        }).length;

        const faltas = total - presencasAluno;

        // Calcula a porcentagem de presença (evita erro de divisão por zero)
        const percentual = total ? ((presencasAluno / total) * 100).toFixed(1) : 0;

        // Procura a data mais recente em que o aluno esteve presente
        const ultimoDiaPresente = registros.filter(r => {
            const ultimo = r.historico[r.historico.length - 1];
            return ultimo.presente;
        }).pop();

        const sala = salas.find(s => s.id == aluno.selectId);

        // Renderiza o card de resumo do aluno
        container.innerHTML += `
            <div class="relatorio-card">
                <h6>${aluno.nome}</h6>
                <p><strong>Sala:</strong> ${sala?.nome}</p>
                <p><strong>Presença:</strong> ${percentual}%</p>
                <p><strong>Faltas:</strong> ${faltas}</p>
                <p><strong>Último dia presente:</strong> ${ultimoDiaPresente?.data || "Nenhum"}</p>
            </div>`;
    });
}


/* ================= EXPORTAÇÃO E EDIÇÃO ================= */

function exportarRelatorio() {
    // Cria um objeto contendo todos os dados do sistema
    const dados = {
        salas: getData("salas"),
        alunos: getData("alunos"),
        presencas: getData("presencas")
    };

    // Transforma os dados em um arquivo de texto para download
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "relatorio-escolar.json";
    link.click(); // Simula o clique no link para baixar o arquivo
}

function excluirAluno(id) {
    if (!confirm("Deseja realmente excluir este aluno?")) return;

    // Filtra a lista mantendo apenas quem NÃO tem o ID clicado
    let alunos = getData("alunos");
    alunos = alunos.filter(a => a.id != id);

    setData("alunos", alunos);
    listarAlunos();
}

function editarAluno(id) {
    const alunos = getData("alunos");
    const aluno = alunos.find(a => a.id == id);

    // Abre uma janelinha para o usuário digitar o novo nome
    const novoNome = prompt("Digite o novo nome do aluno:", aluno.nome);

    if (!novoNome || !novoNome.trim()) return alert("Nome inválido");

    aluno.nome = novoNome.trim();
    setData("alunos", alunos);
    listarAlunos();
}

function listarSalas() {
    // Mostra as salas cadastradas em uma lista simples (geralmente usada para gestão)
    const salas = getData("salas");
    const lista = document.getElementById("listaSalas");
    if (!lista) return; // Segurança caso o elemento não exista no HTML

    lista.innerHTML = "";
    salas.forEach(sala => {
        lista.innerHTML += `
            <li class="list-group-item">
                ${sala.nome}
                <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-warning" onclick="editarSala(${sala.id})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="excluirSala(${sala.id})">Excluir</button>
                </div>
            </li>`;
    });
}

function editarSala(id) {
    const salas = getData("salas");
    const sala = salas.find(s => s.id == id);
    const novoNome = prompt("Digite o novo nome da sala:", sala.nome);

    if (!novoNome || !novoNome.trim()) return alert("Nome inválido");

    // Verifica se o novo nome já não está sendo usado por outra sala
    const duplicada = salas.find(s => s.nome.toLowerCase() == novoNome.toLowerCase() && s.id != id);
    if (duplicada) return alert("Já existe uma sala com esse nome");

    sala.nome = novoNome.trim();
    setData("salas", salas);

    // Atualiza tudo que depende do nome da sala
    listarSalas();
    atualizarSelectSala();
    atualizarFiltroSala();
    listarAlunos();
}

function excluirSala(id) {
    const alunos = getData("alunos");
    // Impede a exclusão se houver alunos vinculados a esta sala (Integridade dos dados)
    const possuiAlunos = alunos.some(a => a.selectId == id);

    if (possuiAlunos) return alert("Não é possível excluir uma sala com alunos");

    if (!confirm("Deseja excluir esta sala?")) return;

    let salas = getData("salas");
    salas = salas.filter(s => s.id != id);

    setData("salas", salas);
    listarSalas();
    atualizarSelectSala();
    atualizarFiltroSala();
}


/* ================= INIT (Inicialização Automática) ================= */

// Roda essas funções assim que o arquivo JS é carregado para preencher a tela
atualizarSelectSala();
atualizarFiltroSala();
listarAlunos();
listarSalas();