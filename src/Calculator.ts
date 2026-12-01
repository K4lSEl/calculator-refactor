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
    switch (token.kind) {
      case "digit":
        this.handleDigit(token.value);
        break;

      case "decimal":
        this.handleDecimalPoint();
        break;

      case "op":
        this.handleOperator(token.value);
        break;

      case "equal":
        this.handleEqual();
        break;

      case "clear":
        this.handleClear();
        break;
    }
  }

  public handleDigit(d: number): void {
    switch (this.state) {
      case CalcState.OperatorEntered:
        this.buffer.clear();
        break;

      case CalcState.ResultShown:
      case CalcState.Error:
        this.buffer.clear();
        this.state = CalcState.InputtingFirst;
        this.left = null;
        this.operator = null;
        this.display.renderHistory("");
        break;
    }

    this.buffer.pushDigit(d);
    this.display.render(this.buffer.getValue());

    switch (this.state) {
      case CalcState.OperatorEntered:
        this.state = CalcState.InputtingSecond;
        break;

      case CalcState.Ready:
        this.state = CalcState.InputtingFirst;
        break;
    }
  }

  public handleDecimalPoint(): void {
    switch (this.state) {
      case CalcState.OperatorEntered:
        this.buffer.clear();
        this.state = CalcState.InputtingSecond;
        break;

      case CalcState.Ready:
        this.state = CalcState.InputtingFirst;
        break;

      case CalcState.ResultShown:
      case CalcState.Error:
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

    switch (this.state) {
      case CalcState.Ready:
        if (op === Operation.Subtract) {
          this.buffer.pushMinus();
          this.display.render(this.buffer.getValue());
          this.state = CalcState.InputtingFirst;
        }
        return;

      case CalcState.OperatorEntered:
        this.operator = op;
        this.display.renderHistory(this.left + " " + this.getOperatorText(op));
        return;

      case CalcState.InputtingSecond:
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
        break;

      case CalcState.InputtingFirst:
        this.left = this.buffer.toNumber();
        break;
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

    const operatorText = this.getOperatorText(this.operator);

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
    switch (op) {
      case Operation.Add:
        return "+";

      case Operation.Subtract:
        return "-";

      case Operation.Multiply:
        return "×";

      case Operation.Divide:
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
