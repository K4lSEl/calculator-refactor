import { DomDisplay } from "./DomDisplay";
import { KeyMapper } from "./KeyMapper";
import { Calculator } from "./Calculator";

const display = new DomDisplay(
  document.getElementById("screen")!,
  document.getElementById("history")!,
);
const calculator = new Calculator(display);
const mapper = new KeyMapper();

document.querySelectorAll(".keys > button").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const token = mapper.resolve(e.target as HTMLElement);
    if (token) {
      calculator.handle(token);
    }
  });
});
