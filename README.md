# Dead Z - MMO 2D

**Protótipo single-player** de um jogo de sobrevivência 2D no estilo anime, inspirado no Dead Maze (Atelier 801).

Feito com **Phaser 3** + TypeScript + Vite.

## Features atuais (MVP)

- **Criação de personagem** com opções de cabelo, roupa, gênero e distribuição de pontos de habilidade (Força, Agilidade, Sobrevivência, Craft)
- Mapa pequeno com tiles e obstáculos
- Movimento com WASD / setas
- Zumbis que perseguem o jogador
- Sistema de coleta de recursos (Madeira e Sucata)
- Crafting básico (2 Madeira + 1 Sucata = Faca)
- Ataque com Espaço (precisa de faca)
- Barras de HP e Fome
- Skills influenciam velocidade, vida máxima e dano

## Como rodar

```bash
npm install
npm run dev
```

Abra o navegador em `http://localhost:3000`

## Roadmap futuro

- [ ] Sprites anime reais (substituir placeholders)
- [ ] Mais opções de criação de personagem (olhos, acessórios, body type)
- [ ] Sistema de inventário visual + hotbar
- [ ] Mais itens e receitas de crafting
- [ ] Árvores de habilidades / skills ativas
- [ ] Mapa maior + áreas diferentes
- [ ] Multiplayer (futuro)
- [ ] Sons e música
- [ ] Salvamento local

## Controles

| Tecla | Ação |
|-------|------|
| WASD / Setas | Mover |
| Espaço | Atacar |
| Coletar | Andar por cima dos recursos |

---

Criado com ajuda do Grok (xAI)
