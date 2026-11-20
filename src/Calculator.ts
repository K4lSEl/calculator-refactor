import { InputBuffer } from "./InputBuffer";
import { CalcState } from "./CalcState";
import { Operation } from "./Operation";
import { Evaluator } from "./Evaluator";
import { NumberFormatter } from "./NumberFormatter";
import type { IDisplay } from "./IDisplay";
import type { KeyToken } from "./KeyToken";

export class Calculator {
  private state: CalcState = CalcState.Ready;
  private left: number | null = null;
  private operator: Operation | null = null;
  private buffer: InputBuffer = new InputBuffer(8);
  private evaluator: Evaluator = new Evaluator();
  private formatter: NumberFormatter = new NumberFormatter(8);
  private display: IDisplay;
  constructor(display: IDisplay) {
    this.display = display;
  }

  public handle(token: KeyToken): void {
    if (token.kind === "digit") {
      this.handleDigit(token.value);
    }

    if (token.kind === "decimal") {
      this.handleDecimalPoint();
    }

    if (token.kind === "op") {
      this.handleOperator(token.value);
    }

    if (token.kind === "equal") {
      this.handleEqual();
    }

    if (token.kind === "clear") {
      this.handleClear();
    }
  }
  public handleDigit(d: number): void {
    this.buffer.pushDigit(d);
    this.display.render();
  }
  public handleDecimalPoint(): void {}
  public handleOperator(op: Operation): void {}
  public handleEqual(): void {}
  public handleClear(): void {}
  public handleAllClear(): void {}
  public handleBackspace(): void {}
}
