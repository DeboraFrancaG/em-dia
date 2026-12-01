/* =====================================================
   TELA DE TAREFAS
   Depende de ../compartilhado/dados-tarefas.js (carregar/salvar, datas, status)
   ===================================================== */
let tarefas = carregarTarefas();
let filtro = 'todas';
let excluida = null;   // guarda a última tarefa excluída para o "Desfazer"
let tempoAviso = null;

const PERIODOS = ['diaria', 'semanal', 'mensal'];
const ROTULO_PRIORIDADE = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
const ORDEM_PRIORIDADE = { alta: 0, media: 1, baixa: 2 };
const ROTULO_STATUS = { feita: 'Concluída', atrasada: 'Atrasada', 'no-prazo': 'No prazo' };

const $ = (id) => document.getElementById(id);

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto; // textContent evita injetar HTML digitado pelo usuário
  return el;
}

/* ---------- Regras ---------- */
function statusDe(t) {
  if (t.feita) return 'feita';
  return estaAtrasada(t) ? 'atrasada' : 'no-prazo';
}

function passaFiltro(t) {
  const s = statusDe(t);
  if (filtro === 'pendentes') return s !== 'feita';
  if (filtro === 'atrasadas') return s === 'atrasada';
  if (filtro === 'concluidas') return s === 'feita';
  return true;
}

// Ordem: atrasadas primeiro, depois pendentes (por prioridade e prazo), concluídas por último
function ordenar(a, b) {
  const peso = (t) => (t.feita ? 2 : estaAtrasada(t) ? 0 : 1);
  return peso(a) - peso(b)
    || ORDEM_PRIORIDADE[a.prioridade] - ORDEM_PRIORIDADE[b.prioridade]
    || a.prazo.localeCompare(b.prazo);
}

function salvar() {
  salvarTarefas(tarefas);
  render();
}

/* ---------- Desenho da tela ---------- */
function criarLinha(t) {
  const s = statusDe(t);
  const linha = criar('div', 'linha' + (s === 'no-prazo' ? '' : ' ' + s));

  const check = criar('input');
  check.type = 'checkbox';
  check.checked = t.feita;
  check.setAttribute('aria-label', 'Concluir: ' + t.nome);
  check.addEventListener('change', () => { t.feita = check.checked; salvar(); });

  const acoes = criar('div', 'acoes');
  const adiar = criar('button', '', 'Adiar');
  adiar.type = 'button';
  adiar.disabled = t.feita;
  adiar.addEventListener('click', () => { adiarPrazo(t); salvar(); });
  const excluir = criar('button', '', 'Excluir');
  excluir.type = 'button';
  excluir.addEventListener('click', () => excluirTarefa(t));
  acoes.append(adiar, excluir);

  linha.append(
    check,
    criar('span', 'nome', t.nome),
    criar('span', 'prazo', formatarData(t.prazo)),
    criar('span', 'prio prio-' + t.prioridade, ROTULO_PRIORIDADE[t.prioridade]),
    criar('span', 'status', ROTULO_STATUS[s]), // texto além da cor (ajuda quem não distingue verde/vermelho)
    acoes
  );
  return linha;
}

function renderResumo() {
  const total = tarefas.length;
  const feitas = tarefas.filter((t) => t.feita).length;
  const atrasadas = tarefas.filter(estaAtrasada).length;
  $('resumo-texto').textContent = total ? feitas + ' de ' + total + ' concluídas' : 'Nenhuma tarefa ainda';
  $('barra-progresso').style.width = total ? (feitas / total * 100) + '%' : '0';
  $('resumo-atrasadas').textContent = atrasadas
    ? atrasadas + (atrasadas === 1 ? ' tarefa atrasada' : ' tarefas atrasadas')
    : '';
}

function render() {
  PERIODOS.forEach((p) => {
    const lista = $('lista-' + p);
    lista.innerHTML = '';
    const itens = tarefas.filter((t) => t.periodo === p && passaFiltro(t)).sort(ordenar);
    if (itens.length === 0) {
      lista.appendChild(criar('p', 'vazio-lista', 'Nenhuma tarefa aqui.'));
    } else {
      itens.forEach((t) => lista.appendChild(criarLinha(t)));
    }
  });
  renderResumo();
}

/* ---------- Excluir com desfazer ---------- */
function excluirTarefa(t) {
  excluida = { tarefa: t, indice: tarefas.indexOf(t) };
  tarefas = tarefas.filter((x) => x.id !== t.id);
  salvar();
  $('aviso-texto').textContent = 'Tarefa excluída.';
  $('aviso').hidden = false;
  clearTimeout(tempoAviso);
  tempoAviso = setTimeout(() => { $('aviso').hidden = true; excluida = null; }, 6000);
}

$('aviso-desfazer').addEventListener('click', () => {
  if (!excluida) return;
  tarefas.splice(excluida.indice, 0, excluida.tarefa);
  excluida = null;
  $('aviso').hidden = true;
  salvar();
});

/* ---------- Formulário ---------- */
$('f-periodo').addEventListener('change', () => {
  $('f-prazo').value = prazoPadrao($('f-periodo').value); // sugere o prazo conforme o campo
});

$('form-tarefa').addEventListener('submit', (e) => {
  e.preventDefault();
  const nome = $('f-nome').value.trim();
  if (!nome) return;
  const periodo = $('f-periodo').value;
  tarefas.push({
    id: novoId(),
    nome: nome,
    periodo: periodo,
    prazo: $('f-prazo').value || prazoPadrao(periodo),
    prioridade: $('f-prioridade').value,
    feita: false
  });
  $('f-nome').value = '';
  $('f-nome').focus();
  salvar();
});

/* ---------- Filtros ---------- */
document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    filtro = chip.dataset.filtro;
    document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    render();
  });
});

/* ---------- Início ---------- */
$('f-prazo').value = prazoPadrao($('f-periodo').value);
render();
