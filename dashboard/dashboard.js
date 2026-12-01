// Caminho da pasta de ícones, a partir da pasta da tela (dashboard/)
const PASTA_ICONES = '../compartilhado/icons/';


/* ---------- Dados (troque pelos dados reais / sua API) ---------- */
// As tarefas vêm de ../compartilhado/dados-tarefas.js (carregarTarefas)

const resumoFinanceiro = {
  vendidoValor: 0,
  vendidoQtd: 0,
  faltaVender: 0,
  faltaReceber: 0
};

const paginas = [
  { nome: 'Estoque',  icone: 'estoque',  link: '../estoque/estoque.html' },
  { nome: 'Finanças', icone: 'financas', link: '../financas/financas.html' },
  { nome: 'Pedidos',  icone: 'pedidos',  link: '../pedidos/pedidos.html' },
  { nome: 'Tarefas',  icone: 'tarefas',  link: '../tarefas/tarefas.html' }
];

/* ---------- Utilidades ---------- */
const moeda = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}

/* ---------- Dashboard ---------- */
function renderData() {
  const el = document.getElementById('data-hoje');
  if (!el) return;
  const txt = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  el.textContent = txt.charAt(0).toUpperCase() + txt.slice(1);
}

function renderResumo() {
  const r = resumoFinanceiro;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('vendido-valor', moeda(r.vendidoValor));
  set('vendido-qtd', r.vendidoQtd + (r.vendidoQtd === 1 ? ' produto' : ' produtos'));
  set('falta-vender', moeda(r.faltaVender));
  set('falta-receber', moeda(r.faltaReceber));
}

function renderTarefas() {
  const lista = document.getElementById('lista-tarefas');
  const contador = document.getElementById('contador-tarefas');
  if (!lista) return;
  lista.innerHTML = '';

  // Tarefas do dia: não concluídas com prazo de hoje ou já vencido
  const hoje = dataISO();
  const doDia = carregarTarefas()
    .filter((t) => !t.feita && t.prazo <= hoje)
    .sort((a, b) => a.prazo.localeCompare(b.prazo));

  if (doDia.length === 0) {
    contador.textContent = '';
    const vazio = criar('div', 'vazio');
    vazio.appendChild(criar('p', '', 'Nada agendado para hoje.'));
    const btn = criar('button', 'btn-planejar', 'Planejar tarefas semanais');
    btn.addEventListener('click', () => { window.location.href = '../tarefas/tarefas.html'; });
    vazio.appendChild(btn);
    lista.appendChild(vazio);
    return;
  }

  contador.textContent = doDia.length + ' a fazer';
  doDia.forEach((t) => {
    const label = criar('label', 'tarefa' + (estaAtrasada(t) ? ' atrasada' : ''));
    const check = criar('input');
    check.type = 'checkbox';
    check.addEventListener('change', () => { concluirTarefa(t.id); renderTarefas(); renderNavegacao(); });
    label.appendChild(check);
    label.appendChild(criar('span', '', t.nome));
    if (estaAtrasada(t)) label.appendChild(criar('em', 'etiqueta-atrasada', 'Atrasada'));
    lista.appendChild(label);
  });
}

function renderNavegacao() {
  const nav = document.getElementById('navegacao');
  if (!nav) return;
  nav.innerHTML = '';
  const atrasadas = contarAtrasadas();
  paginas.forEach((p) => {
    const a = criar('a', 'nav-card');
    a.href = p.link;
    const img = criar('img');
    img.src = PASTA_ICONES + p.icone + '.svg';
    img.alt = '';
    a.appendChild(img);
    a.appendChild(criar('span', '', p.nome));
    if (p.icone === 'tarefas' && atrasadas > 0) {
      a.appendChild(criar('b', 'bolinha', String(atrasadas)));
    }
    nav.appendChild(a);
  });
}

/* ---------- IA: botão flutuante em TODAS as telas ----------
   Inclua este script (e o CSS) em cada página para o botão aparecer em todas. */
function iniciarIA() {
  if (document.querySelector('.ia-botao')) return;

  const painel = criar('aside', 'ia-painel');
  painel.setAttribute('aria-label', 'Assistente de IA');
  painel.appendChild(criar('h3', '', 'Assistente de IA'));
  const msgs = criar('div', 'ia-mensagens');
  msgs.appendChild(criar('p', '', 'Olá! Como posso ajudar no seu negócio hoje?'));
  painel.appendChild(msgs);

  const form = criar('form', 'ia-form');
  const campo = criar('input');
  campo.type = 'text';
  campo.placeholder = 'Pergunte algo...';
  campo.setAttribute('aria-label', 'Mensagem para a IA');
  const enviar = criar('button', '', 'Enviar');
  enviar.type = 'submit';
  form.appendChild(campo);
  form.appendChild(enviar);
  painel.appendChild(form);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (!texto) return;
    msgs.appendChild(criar('p', 'eu', texto));
    // TODO: chamar sua API de IA aqui e exibir a resposta
    msgs.appendChild(criar('p', '', 'Conecte aqui a sua API de IA para responder.'));
    campo.value = '';
    msgs.scrollTop = msgs.scrollHeight;
  });

  const botao = criar('button', 'ia-botao');
  botao.type = 'button';
  botao.setAttribute('aria-label', 'Abrir assistente de IA');
  const icone = criar('img');
  icone.src = PASTA_ICONES + 'ia.svg';
  icone.alt = '';
  botao.appendChild(icone);
  botao.addEventListener('click', () => {
    painel.classList.toggle('aberto');
    if (painel.classList.contains('aberto')) campo.focus();
  });

  document.body.appendChild(painel);
  document.body.appendChild(botao);
}

/* ---------- Início ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderData();
  renderResumo();
  renderTarefas();
  renderNavegacao();
  iniciarIA();
});
