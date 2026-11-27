import type { IDisplay } from "./IDisplay";

export class DomDisplay implements IDisplay {
  private element: HTMLElement;
  private historyElement: HTMLElement;

  constructor(element: HTMLElement, historyElement: HTMLElement) {
    this.element = element;
    this.historyElement = historyElement;
  }

  public render(text: string): void {
    this.element.textContent = text;
  }

  public renderError(message: string): void {
    this.element.textContent = message;
  }

  public renderHistory(text: string): void {
    this.historyElement.textContent = text;
  }
}
