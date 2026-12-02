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

  private createBoard() {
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

  private parseSquare(
    square: string,
  ): { row: number; col: number } | undefined {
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

  private isValidPawnMove(
    from: { row: number; col: number },
    to: { row: number; col: number },
    piece: Piece,
    dest: Piece | null | undefined,
  ): boolean {
    const dir = piece.color === "black" ? 1 : -1;
    const initRow = piece.color === "black" ? 1 : 6;
    const rowsMoved = to.row - from.row;
    const colMoved = to.col - from.col;

    //1 sqr up
    if (rowsMoved === dir && !dest && colMoved === 0) {
      return true;
    }

    //2 begin push
    if (
      rowsMoved === 2 * dir &&
      colMoved === 0 &&
      from.row === initRow &&
      !dest
    ) {
      const midRow = this.board[from.row + dir];
      if (midRow && !midRow[from.col]) {
        return true;
      }
    }

    //1 dignl cut
    if (
      rowsMoved === dir &&
      Math.abs(colMoved) == 1 &&
      dest &&
      dest.color !== piece.color
    ) {
      return true;
    }

    return false;
  }

  private isValidKnightMove(
    from: { row: number; col: number },
    to: { row: number; col: number },
  ): boolean {
    const rowsMoved = Math.abs(to.row - from.row);
    const colMoved = Math.abs(to.col - from.col);

    if (
      (rowsMoved === 1 && colMoved === 2) ||
      (rowsMoved === 2 && colMoved === 1)
    ) {
      return true;
    }
    return false;
  }

  private isValidRookMove(
    from: { row: number; col: number },
    to: { row: number; col: number },
  ): boolean {
    const rowsMoved = to.row - from.row;
    const colMoved = to.col - from.col;
    if ((rowsMoved && !colMoved) || (!rowsMoved && colMoved)) {
      const movement = !colMoved ? rowsMoved : colMoved;
      let step = movement * -1 > 0 ? -1 : 1;
      let a = step;
      while (Math.abs(a) < Math.abs(movement)) {
        if (
          (!colMoved && this.board[from.row + a]?.[from.col] !== null) ||
          (!rowsMoved && this.board[from.row]?.[from.col + a] !== null)
        ) {
          return false;
        }
        a += step;
      }
      return true;
    }
    return false;
  }

  public makeMove(socket: WebSocket, move: Move) {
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

    if (dest && dest.color === turn) return;

    let legal = false;
    if (piece.type === "pawn") {
      legal = this.isValidPawnMove(from, to, piece, dest);
    }
    if (piece.type === "knight") {
      legal = this.isValidKnightMove(from, to);
    }
    if (piece.type === "rook") {
      legal = this.isValidRookMove(from, to);
    }
    if (legal) {
      toRow[to.col] = piece;
      fromRow[from.col] = null;
      this.moves.push(move);
      console.log("moves: ", this.moves);
    }
    return;
  }
}
