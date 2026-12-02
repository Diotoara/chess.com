# Chess - built from scratch

A multiplayer chess backend written in TypeScript. The chess board, coordinate parser, turn handling, matchmaking, and move validation are implemented in this codebase from first principles - **no chess engine or rules library such as `chess.js` is used**.

The project keeps the game domain independent from the WebSocket server, making it a solid base for a complete chess platform that can scale in rules, clients, and concurrent games.

## Why build it yourself?

Using a ready-made chess library is convenient, but implementing the rules locally makes the game state and validation logic transparent and fully controllable. It also means new rules, game modes, persistence, ratings, clocks, and APIs can be added around a domain model the project owns.

`ws` is used only as the network transport. It does not provide any chess logic.

## What exists today

- A native 8x8 board model with typed pieces and colours
- Standard starting position generation
- Algebraic-square input parsing, such as `e2` to `e4`
- Server-authoritative alternating turns (white then black)
- Per-game player ownership checks, preventing a client from moving for its opponent
- Move validation for pawns, knights, and rooks, including blocked rook paths and pawn captures
- In-memory matchmaking: two clients requesting a game are paired into an isolated `Game`
- WebSocket server on port `8080`

## Architecture

```text
WebSocket client
      |  init_game / move
      v
GameManager -- pairs players and routes a message to its game
      v
Game -- owns board state, move history, turn validation, and chess rules
```

Each `Game` has its own board and move list, while `GameManager` owns the active-game collection. That separation makes the system straightforward to extend: expand `Game` for rules, and evolve `GameManager` for queues, game lookup, cleanup, and persistence.

## Getting started

Prerequisites: Node.js 18+ and npm.

```bash
cd backend1
npm install
npx tsc
node dist/index.js
```

The WebSocket server will listen at `ws://localhost:8080`.

## WebSocket protocol

Send JSON messages to the server.

Start or join a game:

```json
{ "type": "init_game" }
```

The first waiting client is assigned white; the next client is assigned black.

Make a move:

```json
{
  "type": "move",
  "move": { "from": "e2", "to": "e4" }
}
```

Squares use files `a`-`h` and ranks `1`-`8`. Invalid coordinates, moves made out of turn, moves of an opponent's piece, and moves onto a friendly piece are rejected.

## Scaling path

The current in-memory design is intentionally small and easy to reason about. To take it beyond a single server process, the next natural steps are:

- Use a game ID and a map/database rather than searching an array of games.
- Persist game state and move history so reconnects and restarts are recoverable.
- Publish game events through a shared broker when multiple WebSocket instances are running.
- Move matchmaking into a durable queue and clean up disconnected or completed games.
- Add rate limits, authentication, observability, and horizontal WebSocket deployment.

Because chess validation is encapsulated in `Game`, those infrastructure changes do not require a chess-library migration or place game rules in transport code.

## Roadmap

- Add bishops, queens, kings, castling, en passant, promotion, check, checkmate, and stalemate.
- Send board and move events to both players for a complete client experience.
- Add a frontend, game clocks, reconnection, spectator support, and persistence.
- Add unit tests for every legal and illegal move scenario.

## Project layout

```text
backend1/
  src/
    game.ts         # board state and from-scratch move rules
    GameManager.ts  # matchmaking and game routing
    index.ts        # WebSocket server entry point
    messages.ts     # protocol message names
```

## Current limitations

This is an early foundation rather than a complete chess implementation. Only pawn, knight, and rook movement is currently validated; the server does not yet broadcast moves or implement full game-end rules. Those limitations are deliberate opportunities for the project to grow while retaining its own chess implementation.
