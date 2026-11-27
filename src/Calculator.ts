import { InputBuffer } from "./InputBuffer";
import { CalcState } from "./CalcState";
import { Operation } from "./Operation";
import { Evaluator } from "./Evaluator";
import { NumberFormatter } from "./NumberFormatter";
import type { IDisplay } from "./IDisplay";
import type { KeyToken } from "./KeyToken";
import { MAX_DIGITS, ERROR_MESSAGE } from "./Config";

export class Calculator {
  private state: CalcState = CalcState.Ready;
  private left: number | null = null;
  private operator: Operation | null = null;
  private buffer: InputBuffer = new InputBuffer(MAX_DIGITS);
  private evaluator: Evaluator = new Evaluator();
  private formatter: NumberFormatter = new NumberFormatter(MAX_DIGITS);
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
    if (this.state === CalcState.OperatorEntered) {
      this.buffer.clear();
    }

    if (this.state === CalcState.ResultShown) {
      this.buffer.clear();

      this.state = CalcState.InputtingFirst;

      this.left = null;
      this.operator = null;
      this.display.renderHistory("");
    }

    if (this.state === CalcState.Error) {
      this.buffer.clear();

      this.state = CalcState.InputtingFirst;

      this.left = null;
      this.operator = null;
      this.display.renderHistory("");
    }

    this.buffer.pushDigit(d);
    this.display.render(this.buffer.getValue());

    if (this.state === CalcState.OperatorEntered) {
      this.state = CalcState.InputtingSecond;
    }

    if (this.state === CalcState.Ready) {
      this.state = CalcState.InputtingFirst;
    }
  }

  public handleDecimalPoint(): void {
    if (this.state === CalcState.OperatorEntered) {
      this.buffer.clear();

      this.state = CalcState.InputtingSecond;
    }

    if (this.state === CalcState.Ready) {
      this.state = CalcState.InputtingFirst;
    }

    if (this.state === CalcState.ResultShown) {
      this.buffer.clear();

      this.state = CalcState.InputtingFirst;

      this.left = null;
      this.operator = null;
      this.display.renderHistory("");
    }

    if (this.state === CalcState.Error) {
      this.buffer.clear();

      this.state = CalcState.InputtingFirst;

      this.left = null;
      this.operator = null;
      this.display.renderHistory("");
    }

    this.buffer.pushDecimal();
    this.display.render(this.buffer.getValue());
  }

  public handleOperator(op: Operation): void {
    if (this.state === CalcState.Error) {
      return;
    }

    if (this.buffer.getValue() === "-") {
      return;
    }

    if (this.state === CalcState.Ready) {
      if (op === Operation.Subtract) {
        this.buffer.pushMinus();
        this.display.render(this.buffer.getValue());
        this.state = CalcState.InputtingFirst;
      }
      return;
    }

    if (this.state === CalcState.OperatorEntered) {
      this.operator = op;
      this.display.renderHistory(this.left + " " + this.getOperatorText(op));
      return;
    }

    if (this.state === CalcState.InputtingSecond) {
      if (this.left === null) {
        return;
      }
      if (this.operator === null) {
        return;
      }

      try {
        this.left = this.evaluator.compute(
          this.left,
          this.operator,
          this.buffer.toNumber(),
        );

        this.display.render(this.formatter.formatForDisplay(this.left));
      } catch (error) {
        console.error(error);
        this.display.renderError(ERROR_MESSAGE);
        this.state = CalcState.Error;
        this.buffer.clear();
        return;
      }
    } else {
      if (this.state !== CalcState.ResultShown) {
        this.left = this.buffer.toNumber();
      }
    }

    this.operator = op;
    this.state = CalcState.OperatorEntered;

    const operatorText = this.getOperatorText(op);

    this.display.renderHistory(this.left + " " + operatorText);
  }

  public handleEqual(): void {
    if (this.left === null) {
      return;
    }

    if (this.operator === null) {
      return;
    }

    if (this.state !== CalcState.InputtingSecond) {
      return;
    }

    let operatorText = "";

    if (this.operator === Operation.Add) {
      operatorText = "+";
    }
    if (this.operator === Operation.Subtract) {
      operatorText = "-";
    }
    if (this.operator === Operation.Multiply) {
      operatorText = "×";
    }
    if (this.operator === Operation.Divide) {
      operatorText = "÷";
    }

    this.display.renderHistory(
      this.left + " " + operatorText + " " + this.buffer.getValue() + " =",
    );

    try {
      this.left = this.evaluator.compute(
        this.left,
        this.operator,
        this.buffer.toNumber(),
      );

      this.display.render(this.formatter.formatForDisplay(this.left));
      this.state = CalcState.ResultShown;
    } catch (error) {
      console.error(error);
      this.display.renderError(ERROR_MESSAGE);
      this.state = CalcState.Error;
      this.buffer.clear();
      return;
    }
  }

  private getOperatorText(op: Operation): string {
    if (op === Operation.Add) {
      return "+";
    }
    if (op === Operation.Subtract) {
      return "-";
    }
    if (op === Operation.Multiply) {
      return "×";
    }
    if (op === Operation.Divide) {
      return "÷";
    }
    return "";
  }

  public handleClear(): void {
    this.left = null;
    this.operator = null;
    this.buffer.clear();
    this.state = CalcState.Ready;
    this.display.render("0");
    this.display.renderHistory("");
  }
  public handleAllClear(): void {}
  public handleBackspace(): void {}
}
