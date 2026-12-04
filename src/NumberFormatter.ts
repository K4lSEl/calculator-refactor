export class NumberFormatter {
  // 桁数の上限を覚える
  constructor(private readonly maxDigits: number) {}

  // 計算結果を文字列で返す
  public formatForDisplay(result: number): string {
    let resultText = String(result);

    if (resultText.includes("e-")) {
      const exponentParts = resultText.split("e-");
      const exponent = Number(exponentParts[1]);
      const digits = exponentParts[0].replace("-", "").replace(".", "");
      const zeros = "0".repeat(exponent - 1);
      let sign = "";

      if (result < 0) {
        sign = "-";
      }
      resultText = sign + "0." + zeros + digits;
    }
    const parts = resultText.split(".");
    const integerDigits = parts[0].replace("-", "").length;
    const decimalDigits = this.maxDigits - integerDigits;

    if (integerDigits > this.maxDigits) {
      const exponentialText = result.toExponential();
      // 指定した文字を区切りにして、文字列を分ける処理
      const parts = exponentialText.split("e");
      // 不要な「0」を消す
      const mantissa = Number(parts[0]);

      return mantissa + "e" + parts[1];
    }

    if (parts[1] !== undefined) {
      const decimalText = parts[1].slice(0, decimalDigits);
      if (Number(decimalText) === 0) {
        if (parts[0] === "-0") {
          return "0";
        }
        return parts[0];
      }
      return parts[0] + "." + decimalText;
    }
    return resultText;
  }

  // 受け取った数値が最大桁数に収まるか
  public fits(n: number): boolean {
    const resultText = String(n);
    if (resultText.replace(/[.\-]/g, "").length <= this.maxDigits) {
      return true;
    } else {
      return false;
    }
  }
}
