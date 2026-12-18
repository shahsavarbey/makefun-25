import { VIEW, LAYOUT, SAVE_KEY, inRect } from './config.js';
import { newGame, startMatch, addLog, playCard, attackWith, endTurn, updateGame, serializeGame, deserializeGame } from './engine.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import { OPPONENTS, CARD_BY_ID } from './data.js';

try {
  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      try {
        const canvas = document.getElementById('game');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Load save from localStorage SAVE_KEY via deserializeGame if present else newGame
        let game = null;
        try {
          const savedJson = localStorage.getItem(SAVE_KEY);
          if (savedJson) {
            game = deserializeGame(savedJson);
          }
        } catch (e) {}

        if (!game) {
          game = newGame(12345);
        }
        game.screen = 'title';

        // Shot mode check: location.search 'shot'
        const params = new URLSearchParams(window.location.search);
        const shotName = params.get('shot');
        const seedParam = params.get('seed');
        if (shotName) {
          const seedVal = seedParam ? parseInt(seedParam, 10) || 7 : 7;
          game = newGame(seedVal);
          stageShot(shotName, game);
          drawScene(ctx, game);
          window.__shotReady = true;
          return;
        }

        const input = createInput(canvas);
        const audio = createAudio();
        game.soundOn = audio.isOn();

        let lastTime = performance.now();

        function handleClicks(clicks, game) {
          if (!clicks || clicks.length === 0) return;
          for (let i = 0; i < clicks.length; i++) {
            const c = clicks[i];
            if (c.up) continue; // Ignore up:true clicks
            const x = c.x;
            const y = c.y;

            const screen = game.screen || 'title';
            const btns = LAYOUT.BUTTONS;

            if (screen === 'title') {
              if (game.showHowto) {
                game.showHowto = false;
                audio.click();
                continue;
              }
              if (inRect(x, y, btns.play)) {
                audio.start();
                audio.click();
                // Duel the next unbeaten unlocked champion: first i with !beaten[i] && i<unlockedOpp, else oppIdx
                let targetOpp = game.oppIdx || 0;
                for (let idx = 0; idx < (game.unlockedOpp || 1); idx++) {
                  if (idx < 12 && (!game.beaten || !game.beaten[idx])) {
                    targetOpp = idx;
                    break;
                  }
                }
                startMatch(game, targetOpp);
                saveGame(game);
              } else if (inRect(x, y, btns.titleCollection)) {
                audio.click();
                game.screen = 'collection';
                game.returnScreen = 'title';
              } else if (inRect(x, y, btns.howto)) {
                audio.click();
                game.showHowto = !game.showHowto;
              } else {
                // Check ladder nodes for i < unlockedOpp
                for (let idx = 0; idx < (game.unlockedOpp || 1); idx++) {
                  const nr = LAYOUT.ladderNodeRect(idx);
                  if (inRect(x, y, nr)) {
                    audio.start();
                    audio.click();
                    startMatch(game, idx);
                    saveGame(game);
                    break;
                  }
                }
              }
            } else if (screen === 'collection') {
              if (inRect(x, y, btns.back)) {
                audio.click();
                game.screen = game.returnScreen || 'title';
              } else if (inRect(x, y, btns.pagePrev)) {
                audio.click();
                game.collectionPage = Math.max(0, (game.collectionPage || 0) - 1);
              } else if (inRect(x, y, btns.pageNext)) {
                audio.click();
                game.collectionPage = Math.min(5, (game.collectionPage || 0) + 1);
              }
            } else if (screen === 'table') {
              const match = game.match;
              if (!match || match.turn !== 'player') {
                // Not player turn, check buttons like sound/campaign
                if (inRect(x, y, btns.campaign)) {
                  audio.click();
                  game.screen = 'title';
                } else if (inRect(x, y, btns.sound)) {
                  audio.click();
                  game.soundOn = audio.toggle();
                  saveGame(game);
                }
                continue;
              }

              // Check rail buttons first
              if (inRect(x, y, btns.endTurn)) {
                audio.click();
                endTurn(game);
                audio.draw();
                saveGame(game);
                continue;
              } else if (inRect(x, y, btns.collection)) {
                audio.click();
                game.returnScreen = 'table';
                game.screen = 'collection';
                continue;
              } else if (inRect(x, y, btns.campaign)) {
                audio.click();
                game.screen = 'title';
                continue;
              } else if (inRect(x, y, btns.restart)) {
                audio.click();
                startMatch(game, game.oppIdx);
                saveGame(game);
                continue;
              } else if (inRect(x, y, btns.sound)) {
                audio.click();
                game.soundOn = audio.toggle();
                saveGame(game);
                continue;
              }

              // Check OPP_HERO click
              if (inRect(x, y, LAYOUT.OPP_HERO)) {
                if (game.selectedBoard >= 0) {
                  // Attack opp hero with selected board creature
                  if (attackWith(game, game.selectedBoard, { kind: 'hero', side: 'opp' })) {
                    audio.attack();
                    saveGame(game);
                  }
                } else if (game.selectedHand >= 0) {
                  // Play spell targeting enemy hero
                  const cardId = match.player.hand[game.selectedHand];
                  const card = CARD_BY_ID[cardId];
                  if (card && card.type === 'spell') {
                    if (playCard(game, game.selectedHand, { kind: 'hero', side: 'opp' })) {
                      audio.play();
                      saveGame(game);
                    }
                  }
                }
                continue;
              }

              // Check PLAYER_HERO click
              if (inRect(x, y, LAYOUT.PLAYER_HERO)) {
                if (game.selectedHand >= 0) {
                  const cardId = match.player.hand[game.selectedHand];
                  const card = CARD_BY_ID[cardId];
                  if (card && card.type === 'spell') {
                    if (playCard(game, game.selectedHand, { kind: 'hero', side: 'player' })) {
                      audio.play();
                      saveGame(game);
                    }
                  }
                }
                continue;
              }

              // Check Enemy board creature clicks (opp slots 0..4)
              let clickedEnemyCreature = false;
              for (let idx = 0; idx < 5; idx++) {
                const slot = LAYOUT.boardSlotRect('opp', idx);
                if (inRect(x, y, slot)) {
                  clickedEnemyCreature = true;
                  if (game.selectedBoard >= 0) {
                    if (attackWith(game, game.selectedBoard, { kind: 'creature', side: 'opp', index: idx })) {
                      audio.attack();
                      saveGame(game);
                    }
                  } else if (game.selectedHand >= 0) {
                    const cardId = match.player.hand[game.selectedHand];
                    const card = CARD_BY_ID[cardId];
                    if (card && card.type === 'spell') {
                      if (playCard(game, game.selectedHand, { kind: 'creature', side: 'opp', index: idx })) {
                        audio.play();
                        saveGame(game);
                      }
                    }
                  }
                  break;
                }
              }
              if (clickedEnemyCreature) continue;

              // Check Player board creature clicks (player slots 0..4)
              let clickedPlayerCreature = false;
              for (let idx = 0; idx < 5; idx++) {
                const slot = LAYOUT.boardSlotRect('player', idx);
                if (inRect(x, y, slot)) {
                  clickedPlayerCreature = true;
                  const creature = match.player.board[idx];
                  if (creature && creature.canAttack && match.turn === 'player') {
                    if (game.selectedBoard === idx) {
                      game.selectedBoard = -1;
                    } else {
                      game.selectedBoard = idx;
                      game.selectedHand = -1;
                      audio.click();
                    }
                  } else if (game.selectedHand >= 0) {
                    // Spell targeting player creature
                    const cardId = match.player.hand[game.selectedHand];
                    const card = CARD_BY_ID[cardId];
                    if (card && card.type === 'spell') {
                      if (playCard(game, game.selectedHand, { kind: 'creature', side: 'player', index: idx })) {
                        audio.play();
                        saveGame(game);
                      }
                    }
                  }
                  break;
                }
              }
              if (clickedPlayerCreature) continue;

              // Check Hand card click (handCardRect)
              const hand = match.player.hand || [];
              let clickedHandCard = false;
              for (let idx = 0; idx < hand.length; idx++) {
                const hr = LAYOUT.handCardRect(idx, hand.length);
                if (inRect(x, y, hr)) {
                  clickedHandCard = true;
                  const cardId = hand[idx];
                  const card = CARD_BY_ID[cardId];
                  if (game.selectedHand === idx && card && (card.type === 'creature' || card.type === 'relic')) {
                    // Play creature/relic if clicked again
                    if (playCard(game, idx, null)) {
                      audio.play();
                      saveGame(game);
                    }
                  } else if (card && card.type === 'spell' && game.selectedHand === idx) {
                    // Spell second click defaults to enemy hero
                    if (playCard(game, idx, { kind: 'hero', side: 'opp' })) {
                      audio.play();
                      saveGame(game);
                    }
                  } else {
                    game.selectedHand = idx;
                    game.selectedBoard = -1;
                    audio.click();
                  }
                  break;
                }
              }
              if (clickedHandCard) continue;

              // Clicked empty felt space: clear selections
              game.selectedHand = -1;
              game.selectedBoard = -1;

            } else if (screen === 'win') {
              if (inRect(x, y, LAYOUT.BUTTONS.winNext)) {
                audio.click();
                const nextOpp = Math.min(11, (game.oppIdx || 0) + 1);
                startMatch(game, nextOpp);
                saveGame(game);
              } else if (inRect(x, y, LAYOUT.BUTTONS.winCampaign)) {
                audio.click();
                game.screen = 'title';
              }
            } else if (screen === 'loss') {
              if (inRect(x, y, LAYOUT.BUTTONS.lossRetry)) {
                audio.click();
                startMatch(game, game.oppIdx);
                saveGame(game);
              } else if (inRect(x, y, LAYOUT.BUTTONS.lossCampaign)) {
                audio.click();
                game.screen = 'title';
              }
            }
          }
        }

        function handleKeys(keys, game) {
          if (!keys || keys.length === 0) return;
          for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            const screen = game.screen || 'title';

            if (k === 'Escape') {
              if (game.showHowto) {
                game.showHowto = false;
              } else if (screen === 'table' || screen === 'collection') {
                game.screen = 'title';
              } else {
                game.selectedHand = -1;
                game.selectedBoard = -1;
              }
            } else if (screen === 'title') {
              if (k === ' ' || k === 'Enter') {
                audio.start();
                let targetOpp = game.oppIdx || 0;
                for (let idx = 0; idx < (game.unlockedOpp || 1); idx++) {
                  if (idx < 12 && (!game.beaten || !game.beaten[idx])) {
                    targetOpp = idx;
                    break;
                  }
                }
                startMatch(game, targetOpp);
                saveGame(game);
              } else if (k === 'c' || k === 'C') {
                game.screen = 'collection';
                game.returnScreen = 'title';
              } else if (k === 's' || k === 'S') {
                game.soundOn = audio.toggle();
                saveGame(game);
              }
            } else if (screen === 'table') {
              const match = game.match;
              if (k === 'e' || k === 'E') {
                if (match && match.turn === 'player') {
                  endTurn(game);
                  audio.draw();
                  saveGame(game);
                }
              } else if (k === 'c' || k === 'C') {
                game.returnScreen = 'table';
                game.screen = 'collection';
              } else if (k === 'm' || k === 'M') {
                game.screen = 'title';
              } else if (k === 'r' || k === 'R') {
                startMatch(game, game.oppIdx);
                saveGame(game);
              } else if (k === 's' || k === 'S') {
                game.soundOn = audio.toggle();
                saveGame(game);
              } else if (match && match.turn === 'player') {
                // Number keys '1'..'8': select or play hand card
                const num = parseInt(k, 10);
                if (!isNaN(num) && num >= 1 && num <= 8) {
                  const handIdx = num - 1;
                  const hand = match.player.hand || [];
                  if (handIdx < hand.length) {
                    if (game.selectedHand === handIdx) {
                      // Play card
                      const cardId = hand[handIdx];
                      const card = CARD_BY_ID[cardId];
                      if (card && (card.type === 'creature' || card.type === 'relic')) {
                        if (playCard(game, handIdx, null)) {
                          audio.play();
                          saveGame(game);
                        }
                      } else if (card && card.type === 'spell') {
                        if (playCard(game, handIdx, { kind: 'hero', side: 'opp' })) {
                          audio.play();
                          saveGame(game);
                        }
                      }
                    } else {
                      game.selectedHand = handIdx;
                      game.selectedBoard = -1;
                      audio.click();
                    }
                  }
                } else if (k === 'ArrowLeft') {
                  const hand = match.player.hand || [];
                  if (hand.length > 0) {
                    game.selectedHand = game.selectedHand <= 0 ? hand.length - 1 : game.selectedHand - 1;
                    audio.click();
                  }
                } else if (k === 'ArrowRight') {
                  const hand = match.player.hand || [];
                  if (hand.length > 0) {
                    game.selectedHand = (game.selectedHand + 1) % hand.length;
                    audio.click();
                  }
                }
              }
            } else if (screen === 'win') {
              if (k === ' ' || k === 'Enter') {
                const nextOpp = Math.min(11, (game.oppIdx || 0) + 1);
                startMatch(game, nextOpp);
                saveGame(game);
              }
            } else if (screen === 'loss') {
              if (k === ' ' || k === 'Enter') {
                startMatch(game, game.oppIdx);
                saveGame(game);
              }
            }
          }
        }

        function saveGame(gameObj) {
          try {
            const json = serializeGame(gameObj);
            localStorage.setItem(SAVE_KEY, json);
          } catch (e) {}
        }

        // rAF loop dt capped 0.05
        function loop(timestamp) {
          const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
          lastTime = timestamp;

          try {
            const inputState = input.poll();
            game.mouse = inputState.mouse;

            handleClicks(inputState.clicks, game);
            handleKeys(inputState.keys, game);

            updateGame(game, dt);

            // Draw scene
            ctx.clearRect(0, 0, VIEW.w, VIEW.h);
            drawScene(ctx, game);
          } catch (e) {
            console.error(e);
          }

          requestAnimationFrame(loop);
        }

        requestAnimationFrame(loop);

      } catch (err) {
        console.error(err);
      }
    });
  }
} catch (e) {}
