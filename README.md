# CIPA Ativa — app instalável (PWA)

App da CIPA da Minalba Brasil, Unidade Belém/PA. Funciona no celular como app instalado, com login por e-mail e senha e dados compartilhados entre os cipeiros (Supabase). Abre mesmo sem internet (os registros novos precisam de conexão para salvar).

## O que tem na pasta
- `index.html`, `style.css`, `app.js`: o app.
- `platform.js`: login, banco de dados (Supabase ou local) e download de arquivos.
- `config.js`: **o único arquivo que você precisa editar** (endereço e chave do Supabase).
- `supabase/schema.sql`: cria as tabelas e as regras de acesso.
- `manifest.webmanifest`, `sw.js`, `icons/`: o que faz o app ser instalável e abrir offline.
- `vendor/`: bibliotecas (Supabase, PDF, QR Code) já incluídas, não depende de internet para carregar.

## Passo a passo

### 1. Criar o banco no Supabase (grátis)
1. Entre em https://supabase.com e crie um projeto (região: South America, São Paulo).
2. Em **SQL Editor > New query**, cole todo o `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication > Sign In / Providers (ou Settings)**, **desligue** a opção de novos cadastros ("Allow new users to sign up"). Assim só entra quem você criar.
4. Em **Authentication > Users > Add user**, crie o usuário de cada cipeiro (e-mail e senha, marcando "Auto confirm user").
5. Rode no SQL Editor a última linha do `schema.sql` (a que está comentada), com o seu e-mail, para ser o administrador. Administradores podem excluir registros, cadastrar outros membros e desvincular acessos.

### 2. Preencher o config.js
Em **Project Settings > API**, copie a **Project URL** e a chave **anon public** e cole em `config.js`:

```js
window.CIPA_CONFIG = {
  SUPABASE_URL: "https://xxxxx.supabase.co",
  SUPABASE_ANON_KEY: "eyJ..."
};
```
A chave anon é pública por definição. Quem protege os dados é o login e as regras do `schema.sql`. **Nunca** coloque a chave `service_role` aqui.

### 3. Publicar (precisa ser HTTPS)
Qualquer hospedagem de site estático serve. A mais simples:
- **Netlify**: entre em https://app.netlify.com/drop e arraste a pasta inteira. Em segundos você recebe um endereço `https://...netlify.app`.
- Alternativas: Cloudflare Pages, Vercel ou GitHub Pages.

Depois, no Supabase em **Authentication > URL Configuration**, coloque o endereço publicado em **Site URL** (isso faz o link de "Esqueci minha senha" voltar para o app).

### 4. Instalar no celular
- **Android (Chrome)**: abra o endereço, menu (três pontinhos) > **Instalar app**. Também aparece o botão em **Mais > Instalar no celular**.
- **iPhone (Safari)**: abra o endereço, **Compartilhar > Adicionar à Tela de Início**.

## Primeiro acesso
1. Entre com o e-mail e a senha criados no passo 1.
2. Em **Mais > Cipeiros**, cadastre os membros.
3. Cada cipeiro entra com a própria conta e toca em **Vincular agora** para ligar o nome dele ao acesso.

## Atualizar o app depois
Troque os arquivos na hospedagem e aumente o número em `sw.js` (`const VERSAO = 'cipa-ativa-v2'`). Quem já tem o app instalado recebe a nova versão na segunda abertura.

## Limitações conhecidas
- Registros feitos sem internet não são enviados depois. O app precisa de conexão para salvar.
- Fotos ficam guardadas no próprio banco, comprimidas. Para uso muito intenso, o ideal é migrar para o Storage do Supabase.
- As restrições por perfil (só administrador exclui) são garantidas pelo banco. As demais, como "só editor cadastra outros membros", valem no app.
- Os lembretes de reunião aparecem dentro do app. Não há notificação no celular.
- Sem `config.js` preenchido, o app roda em modo local (dados só no aparelho), útil só para testar.
