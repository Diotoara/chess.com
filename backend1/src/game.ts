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
  private board: (Piece | null)[][] = [];
  private moves: Move[];
  private startTime: Date;

  constructor(player1: WebSocket, player2: WebSocket) {
    this.player1 = player1; //white
    this.player2 = player2; //black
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

  parseSquare(square: string): { row: number; col: number } | undefined {
    if (!(typeof square === "string") || square.length != 2) return;
    const coloumn = square[0]?.toLowerCase();
    const rank = square[1];

    if (!coloumn || !"abcdefgh".includes(coloumn)) {
      //can be optimised later as directly do indexat(coloumn) to get the col.
      return;
    }
    const col = coloumn.charCodeAt(0) - "a".charCodeAt(0);

    if (!rank || !"12345678".includes(rank)) {
      return;
    }
    const row: number = 8 - Number(rank);
    return { row, col };
  }

  makeMove(socket: WebSocket, move: Move) {
    const from = this.parseSquare(move.from);
    const to = this.parseSquare(move.to);
    if (!from || !to || (from.row === to.row && from.col === to.col)) return;
    const turn: Color = this.moves.length % 2 === 0 ? "white" : "black";

    const expectedSocket = turn === "white" ? this.player1 : this.player2;
    if (expectedSocket !== socket) return;

    const fromRow = this.board[from.row];
    const toRow = this.board[to.row];
    if (!fromRow || !toRow) return;
    let piece = fromRow[from.col];
    let dest = toRow[to.col];
    if (!piece || piece.color !== turn) return;

    if (!dest || dest.color !== turn) {
      toRow[to.col] = piece;
      fromRow[from.col] = null;
      this.moves.push(move);
    }
  }
}
