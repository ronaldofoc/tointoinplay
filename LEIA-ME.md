# TointoinPlay — versão para hospedagem estática

Esta exportação contém o site completo da versão publicada (17/12/2026), incluindo HTML, CSS, JavaScript, imagens e a Política de Privacidade e Uso. Inclui os sete jogos e o timer animado.

## Abrir no computador
1. Extraia todos os arquivos do ZIP na mesma pasta.
2. Abra index.html no navegador. Para desenvolver, abra a pasta no VS Code e use um servidor local, como Live Server.
3. Mantenha a pasta assets ao lado do index.html. Não mova os arquivos JavaScript e CSS para outros caminhos sem ajustar as referências.

## Publicar em uma hospedagem estática
Envie todos os arquivos extraídos e a pasta assets para o diretório servido pelo seu provedor. O arquivo index.html deve estar na raiz do site. Não é necessário instalar Node.js, Firebase, banco de dados ou executar um build.

### GitHub Pages (opção)
Crie um repositório no GitHub, envie os arquivos extraídos (inclusive a pasta assets) para a raiz da branch que deseja publicar e habilite o GitHub Pages para essa branch e pasta raiz nas configurações do repositório. O site usa caminhos relativos e pode ser hospedado em um subdiretório, como o endereço de um projeto no GitHub Pages.

### Outros serviços
Em qualquer hospedagem estática, selecione a pasta que contém index.html como a pasta de publicação. O arquivo .nojekyll foi incluído para facilitar a publicação no GitHub Pages. Este README é apenas um guia e não faz parte da interface do site.

## Conteúdo
- index.html: página inicial, menu e telas dos jogos.
- styles.css: layout, responsividade e animações.
- app.js: navegação, jogo da memória, trilha das bolinhas e timer.
- new-games.js: ligue os pares e caça às baratas.
- puzzle.js: tabuleiro de encaixes.
- race.js: corrida de aventura (trânsito, mar e rio).
- drawing.js e draw-models.js: Lousa Mágica e seus 34 modelos.
- politica-de-privacidade.html: política de privacidade e uso.
- assets/: imagens e recursos locais.

O pacote não inclui credenciais de hospedagem, dados de jogadores, histórico ou configurações privadas da plataforma original. As preferências de som e os recordes da corrida permanecem no navegador; os desenhos são mantidos apenas durante a sessão. Revise a política de privacidade se mudar práticas de hospedagem ou adicionar publicidade. Nenhum serviço de publicidade está integrado nesta versão.

## Versão
Código fonte correspondente ao site TointoinPlay atual, commit 7b23409c94dda0326d1ac3ad4e5f7bd8aff75457.
