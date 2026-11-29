// @ts-nocheck
// DON'T DO THIS
export class Interval {
  #duration;
  #callback;
  #intervalId;

  constructor(duration, callback) {
    this.#duration = duration;
    this.#callback = callback;

    $effect(() => {
      this.#intervalId = setInterval(this.#callback, this.#duration);
      return () => clearInterval(this.#intervalId);
    });
  }
}