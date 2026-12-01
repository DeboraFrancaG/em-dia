# Notas para o futuro: versão com banco de dados
 
Estas anotações são para estudo. O projeto entregue usa `localStorage`
e não depende de nenhum serviço externo.
 
## 1. Como está hoje (versão da faculdade)
 
- Os dados ficam no navegador de quem usa (`localStorage`), na chave `tarefas-v1`.
- Custo: zero. Manutenção: nenhuma. Funciona no GitHub Pages.
- Limites:
  - Não sincroniza entre computador e celular.
  - Se a pessoa limpar os dados do navegador, as tarefas somem.
  - Cada pessoa só enxerga as próprias tarefas, no próprio aparelho.
- Dica para apresentação: use sempre o mesmo navegador e o mesmo endereço.
  O `localStorage` é separado por endereço (`localhost` e o link do GitHub
  Pages têm dados diferentes).
## 2. Como cada tarefa é guardada
 
```json
{
  "id": "lq3k9x2ab1c",
  "nome": "Conferir estoque",
  "periodo": "diaria",
  "prazo": "2026-12-01",
  "prioridade": "alta",
  "feita": false
}
```
 
- `periodo`: `diaria`, `semanal` ou `mensal`
- `prioridade`: `alta`, `media` ou `baixa`
- `prazo`: texto no formato `aaaa-mm-dd`
- Atrasada não é guardada: é calculada (`!feita` e `prazo` antes de hoje).
## 3. Onde mudar para usar um banco online
 
Todo o acesso aos dados está em `compartilhado/dados-tarefas.js`, nas funções
`carregarTarefas()` e `salvarTarefas()`. As telas (`tarefas.js` e
`dashboard.js`) não sabem onde os dados ficam.
 
Um ponto de atenção: um banco online responde de forma assíncrona
(`async/await`). Essas duas funções passariam a devolver "promessas", e as
telas precisariam de pequenos ajustes (`await`) onde chamam essas funções.
 
## 4. Banco online: opções
 
| Opção | Observações |
|---|---|
| Supabase | Banco SQL, tem login pronto. Plano gratuito disponível. |
| Firebase (Firestore) | Banco de documentos, tem login pronto. Plano gratuito disponível. |
 
Antes de decidir, confira na página de preços de cada serviço os limites e as
regras atuais do plano gratuito, porque mudam com o tempo. Alguns planos
gratuitos pausam projetos que ficam muito tempo sem uso.
 
## 5. Exemplo de tabela (Supabase / SQL)
 
Criada no site do Supabase (SQL Editor), e não no VS Code:
 
```sql
create table tarefas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users,
  nome text not null,
  periodo text not null check (periodo in ('diaria','semanal','mensal')),
  prazo date not null,
  prioridade text not null check (prioridade in ('alta','media','baixa')),
  feita boolean not null default false,
  criada_em timestamptz not null default now()
);
 
-- Cada usuário só vê e altera as próprias tarefas
alter table tarefas enable row level security;
create policy "dono acessa suas tarefas" on tarefas
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```
 
Confira a sintaxe na documentação atual do serviço antes de usar.
 
## 6. Segurança (importante)
 
- Num site hospedado no GitHub, a chave pública do banco fica visível no código.
  Isso é normal, mas só é seguro se as regras de acesso (as `policies` acima)
  estiverem ativas.
- Sem login e sem essas regras, qualquer pessoa poderia ler ou apagar dados.
- Nunca coloque no código do site a chave "secreta" (`service_role`).
## 7. Ideias para depois
 
- **Tarefas recorrentes:** campo `repete` ("toda segunda", "dia 5 de cada mês");
  ao concluir, criar a próxima automaticamente.
- **Vínculo com outras telas:** campos `pedido_id` e `produto_id` na tarefa,
  com link direto para o pedido ou item do estoque.
- **IA criando tarefas:** o assistente interpreta "me lembra de cobrar o João
  na sexta" e chama a mesma função que o formulário usa. Para isso, o
  JavaScript do formulário deveria ser separado em uma função reutilizável.
- **Exportar/importar backup:** botão que baixa as tarefas em um arquivo JSON,
  uma solução simples contra perda de dados mesmo sem banco.
- **Botão de IA em todas as telas:** hoje a função `iniciarIA()` está só no
  `dashboard.js`. Mover para `compartilhado/ia.js` e incluir em cada página.
- **Notificações:** avisar no navegador quando uma tarefa vencer.
 