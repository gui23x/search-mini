<div align="center">
  <img alt="Search Mini" src="./public/favicon.svg" width="180" />

  <br />

# Search Mini

**Um espaço de busca minimalista para web, música e seus favoritos.**

</div>

## Sobre

O Search Mini reúne diferentes formas de pesquisar e organizar conteúdo em uma interface compacta. Escolha um mecanismo de busca, monte uma playlist ou guarde atalhos no Workspace — com preferências e dados salvos localmente no navegador.

## Recursos

- **Busca na Web:** Google, DuckDuckGo, Brave e Bing em um único seletor.
- **Tradução em tempo real:** com a opção **Tradução automática** ativa no submenu **Web**, consultas em português são traduzidas para inglês e consultas em inglês para português. Clique na tradução para pesquisar com o texto traduzido ou copie o resultado.
- **Cálculos rápidos:** resolva soma, subtração, multiplicação, divisão, porcentagem e potências na barra Web. Sugestões de operações aparecem ao digitar um número; vírgulas decimais são aceitas e parênteses aninhados usam cores diferentes para indicar a hierarquia. O recurso fica ativado por padrão e pode ser desligado no submenu **Web**. O resultado também é expresso em inglês, por exemplo: `1 + 1 = 2` / “one plus one equals two”.
- **Conversão de moedas:** digite um valor em reais precedido por `$` ou `R$` na busca Web para consultar o equivalente em dólares, euros e libras. As cotações mais recentes são obtidas sem chave de API e a data informada pela fonte aparece junto aos valores.
- **Música:** crie uma playlist a partir de URLs do YouTube. Reordene faixas, controle a reprodução pela barra de progresso, use repetição e modo aleatório e organize a lista sem duplicatas. Para vídeos com várias músicas, cole a descrição para extrair e navegar pelos capítulos.
- **Workspace:** salve atalhos para seus sites. Digite `add: Nome do favorito` para criar um cartão; consultas comuns podem ser encaminhadas ao mecanismo de busca padrão.
- **Notas:** crie notas em texto puro, reorganize os cartões arrastando e escolha a altura dos campos entre 5, 8 ou 12 linhas. A pesquisa filtra títulos ou encaminha a consulta ao buscador web selecionado. No celular, os cartões rolam em uma área própria para manter a busca visível. Digitar `- ` no início de uma linha cria um marcador circular de tarefa; há um limite de duas notas vazias.
- **Temas:** Sistema, Claro, Escuro, Preto e Pastel, com transição suave ao trocar a aparência.
- **Personalização:** modo monocromático e opções de configuração para o Workspace.
- **Importação e exportação:** faça backup de configurações, cartões, playlist e outros dados do aplicativo em JSON.
- **Interface adaptável:** menus e submenus se ajustam a telas menores; em dispositivos touch, submenus podem ser abertos com um toque.

## Como usar

1. Use o seletor à esquerda da barra de pesquisa para escolher uma sessão ou mecanismo. Pesquisas Web (Google, DuckDuckGo, Brave ou Bing) abrem em uma nova guia, mantendo o Search Mini aberto para continuar tocando música.
2. No computador, passe o cursor sobre **Web**, **Tema** ou **Data** para abrir as opções. Em dispositivos touch, toque para expandir.
3. Para traduzir consultas Web automaticamente entre português e inglês, ative **Tradução automática** no submenu **Web**. A opção fica salva no dispositivo e acompanha a importação/exportação de dados.
4. Na sessão **Música**, cole uma URL de vídeo do YouTube na barra de pesquisa para adicionar uma faixa à playlist.
5. Na sessão **Workspace**, digite `add: Nome do favorito` para criar um cartão.
6. Na sessão **Notas**, use o botão `+` para criar notas, edite o título e o texto diretamente nos cartões e arraste-os pelo ícone de alça para reorganizar. O botão de configurações permite alterar a busca e o tamanho dos cards.
7. Abra **Data** no menu para exportar ou importar um backup.
8. Acesse os créditos no final do menu para encontrar o desenvolvedor nas redes sociais.

## Executar localmente

**Requisitos:** Node.js 16 ou superior e npm.

```bash
npm install
npm run dev
```

O servidor de desenvolvimento é iniciado na porta `3000`.

Comandos adicionais:

```bash
npm run lint   # Verificação de tipos TypeScript
npm run build  # Build de produção
npm run preview
```

## Extensão para Chromium e Firefox

As extensões oferecem um popup compacto no ícone, com tradução, cálculos rápidos, Notas e Workspace. A busca completa continua na homepage; a nova guia encaminha para `https://searchmini.vercel.app/`. Cada navegador tem um build próprio:

```bash
npm run build:extension  # Chromium: Chrome, Edge e Brave; gera dist/
npm run build:firefox    # Firefox; gera dist-firefox/
```

### Chrome, Edge ou Brave

1. Abra `chrome://extensions` (ou `edge://extensions`), ative **Modo do desenvolvedor** e clique em **Carregar sem compactação**.
2. Selecione a pasta `dist`. Abra uma nova guia para ver o Search Mini; clique no ícone da extensão para abrir o popup.

### Firefox (sem compactar)

1. Gere `dist-firefox/` com `npm run build:firefox`.
2. Abra `about:debugging#/runtime/this-firefox`, clique em **Carregar extensão temporária...** e selecione `dist-firefox/manifest.json`. Não precisa criar nem importar um ZIP.
3. Abra uma nova guia para testar. A extensão temporária é removida ao fechar o Firefox; carregue-a novamente após reiniciar.

### Notas e Workspace no popup

1. No popup, digite ou cole o texto no tradutor; o resultado é atualizado automaticamente. Cálculos podem ser digitados no campo **Matemática**.
2. **Notas** e **Workspace** ficam salvos no armazenamento local da extensão e podem ser acessados pelo popup sem abrir a homepage.
3. Para manter os dados da extensão e da homepage sincronizados, escolha **Ativar sincronização** e autorize o acesso opcional a `searchmini.vercel.app`. Na primeira sincronização, abra a homepage uma vez para importar os dados existentes; depois disso, Notas e Workspace ficam acessíveis no popup sem abrir o site. As alterações são sincronizadas automaticamente quando a homepage estiver aberta, e a edição mais recente prevalece.
4. Notas podem ser filtradas, criadas, editadas e excluídas; no Workspace, filtre os favoritos e abra-os em novas abas.

O popup não tem player de música; ele continua disponível na página normal do Search Mini. Tradução e cálculos funcionam sem conceder acesso ao site. A chave da API Gemini não é incluída nos builds de extensão.

## Tecnologias

- React e TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Motion
- LocalStorage na homepage e `storage.local` na extensão

## Desenvolvedor

**Gui23x**

- [GitHub](https://github.com/gui23x)
- [Instagram](https://www.instagram.com/dsngui)
- [LinkedIn](https://www.linkedin.com/in/guilherme-gomes-da-silva/?locale=en)
