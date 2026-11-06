import type { KeyToken } from "./KeyToken";
import { Operation } from "./Operation";

export class KeyMapper {
  private keyMap: Map<string, KeyToken> = new Map();

  constructor() {
    this.keyMap.set("0", { kind: "digit", value: 0 });
    this.keyMap.set("1", { kind: "digit", value: 1 });
    this.keyMap.set("2", { kind: "digit", value: 2 });
    this.keyMap.set("3", { kind: "digit", value: 3 });
    this.keyMap.set("4", { kind: "digit", value: 4 });
    this.keyMap.set("5", { kind: "digit", value: 5 });
    this.keyMap.set("6", { kind: "digit", value: 6 });
    this.keyMap.set("7", { kind: "digit", value: 7 });
    this.keyMap.set("8", { kind: "digit", value: 8 });
    this.keyMap.set("9", { kind: "digit", value: 9 });
    this.keyMap.set(".", { kind: "decimal" });
    this.keyMap.set("op:+", { kind: "op", value: Operation.Add });
    this.keyMap.set("op:-", { kind: "op", value: Operation.Subtract });
    this.keyMap.set("op:*", { kind: "op", value: Operation.Multiply });
    this.keyMap.set("op:/", { kind: "op", value: Operation.Divide });
    this.keyMap.set("eq", { kind: "equal" });
    this.keyMap.set("C", { kind: "clear" });
  }

  public resolve(target: EventTarget): KeyToken | null {
    if (target instanceof HTMLElement) {
      const inputValue = target.dataset.key;
      if (inputValue === undefined) {
        return null;
      }
      return this.keyMap.get(inputValue) ?? null;
    }
    return null;
  }
}
