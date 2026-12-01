import { WebSocket } from "ws";

type Color = "white" | "black";
type PieceType = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
type Piece = {
  type: PieceType;
  color: Color;
};

type Move = {
  from: string;
  to: string;
};

export class Game {
  public player1;
  public player2;
  private board: (Piece | null)[][];
  private moves: string[];
  private startTime: Date;

  constructor(player1: WebSocket, player2: WebSocket) {
    this.player1 = player1;
    this.player2 = player2;
    this.board = [[]];
    this.moves = [];
    this.startTime = new Date();
    this.createBoard();
  }

  createBoard() {
    this.board = [
      [
        { type: "rook", color: "black" },
        { type: "knight", color: "black" },
        { type: "bishop", color: "black" },
        { type: "queen", color: "black" },
        { type: "king", color: "black" },
        { type: "bishop", color: "black" },
        { type: "knight", color: "black" },
        { type: "rook", color: "black" },
      ],
      [
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
        { type: "pawn", color: "black" },
      ],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
        { type: "pawn", color: "white" },
      ],
      [
        { type: "rook", color: "white" },
        { type: "knight", color: "white" },
        { type: "bishop", color: "white" },
        { type: "queen", color: "white" },
        { type: "king", color: "white" },
        { type: "bishop", color: "white" },
        { type: "knight", color: "white" },
        { type: "rook", color: "white" },
      ],
    ];
  }

  parseSqaure(square: string) {
    if (!(typeof square === "string") || square.length != 2) return;
    const coloumn = square[0]?.toLowerCase();
    const rank = square[1];

    if (!coloumn || !"abcdefgh".includes(coloumn)) {
      return;
    }
    const col = coloumn.charCodeAt(0) - "a".charCodeAt(0); // guaranteed 0..7

    if (!rank || !"12345678".includes(rank)) {
      return;
    }
    const row: number = 8 - Number(rank);
    return { row, col };
  }

  makeMove(socket: WebSocket, move: Move) {
    //which  player turn? -> check from moves array
    //player 1 doesnt move player 2 peice
    //piece present on source square, and no piece of own color on destination square
  }
}
