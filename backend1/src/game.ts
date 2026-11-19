import { WebSocket } from "ws";

export class Game {
  public player1;
  public player2;
  private board: string;
  private moves: string[];
  private startTime: Date;

  constructor(player1: WebSocket, player2: WebSocket) {
    this.player1 = player1;
    this.player2 = player2;
    this.board = "pppppppprksqkskr";
    this.moves = [];
    this.startTime = new Date();
  }

  makeMove(socket: WebSocket, move: string) {}
}
