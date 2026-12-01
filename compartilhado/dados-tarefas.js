/* =====================================================
   DADOS DAS TAREFAS (usado pela tela Tarefas e pela Dashboard)

   >>> ESTE É O ÚNICO ARQUIVO QUE FALA COM O "BANCO" <<<
   Hoje os dados ficam no navegador (localStorage).
   No futuro, para usar um banco online, só as funções
   carregarTarefas() e salvarTarefas() precisam mudar.
   As telas continuam iguais. (Veja NOTAS_FUTURO.md)
   ===================================================== */
const CHAVE_TAREFAS = 'tarefas-v1';

function carregarTarefas() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_TAREFAS)) || [];
  } catch (e) {
    return []; // se os dados estiverem corrompidos, começa vazio
  }
}

function salvarTarefas(lista) {
  localStorage.setItem(CHAVE_TAREFAS, JSON.stringify(lista));
}

/* ---------- Funções de apoio (datas e status) ---------- */

// Converte uma data para texto "aaaa-mm-dd" (formato do <input type="date">).
// Textos nesse formato podem ser comparados direto: "2026-12-01" < "2026-12-02".
function dataISO(d = new Date()) {
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + mes + '-' + dia;
}

// Prazo sugerido: diária = hoje, semanal = próximo domingo, mensal = último dia do mês
function prazoPadrao(periodo) {
  let d = new Date();
  if (periodo === 'semanal') d.setDate(d.getDate() + (7 - d.getDay()) % 7);
  if (periodo === 'mensal') d = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  return dataISO(d);
}

// Atrasada = não concluída e com prazo antes de hoje
function estaAtrasada(t) {
  return !t.feita && t.prazo < dataISO();
}

function formatarData(iso) {
  const [ano, mes, dia] = iso.split('-');
  return dia + '/' + mes;
}

// Adia a tarefa: +1 dia (diária), +7 dias (semanal) ou +1 mês (mensal).
// A contagem parte de hoje se o prazo já passou.
function adiarPrazo(t) {
  const hoje = dataISO();
  const base = t.prazo > hoje ? t.prazo : hoje;
  const d = new Date(base + 'T00:00:00');
  if (t.periodo === 'diaria') d.setDate(d.getDate() + 1);
  if (t.periodo === 'semanal') d.setDate(d.getDate() + 7);
  if (t.periodo === 'mensal') d.setMonth(d.getMonth() + 1);
  t.prazo = dataISO(d);
}

function novoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Usada pela dashboard
function contarAtrasadas() {
  return carregarTarefas().filter(estaAtrasada).length;
}

function concluirTarefa(id) {
  const lista = carregarTarefas();
  const t = lista.find((x) => x.id === id);
  if (t) { t.feita = true; salvarTarefas(lista); }
}
