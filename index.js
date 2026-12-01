// ===== index.js: faz o cartão de tarefas funcionar =====

// 1. Pega os elementos da página
const checks = document.querySelectorAll(".tarefa input"); // todos os checkboxes
const barra = document.getElementById("barra");            // barra verde
const contador = document.getElementById("contador");      // texto "1 de 3..."

// 2. Função que recalcula a porcentagem
function atualizar() {
  const feitas = document.querySelectorAll(".tarefa input:checked").length;
  const total = checks.length;
  const porcentagem = Math.round((feitas / total) * 100);

  barra.style.width = porcentagem + "%";
  contador.textContent = feitas + " de " + total + " concluídas (" + porcentagem + "%)";
}

// 3. Chama a função sempre que alguém marca ou desmarca um check
checks.forEach(function (check) {
  check.addEventListener("change", atualizar);
});

// 4. Chama uma vez ao abrir a página
atualizar();
