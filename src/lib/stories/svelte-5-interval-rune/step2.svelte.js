// @ts-nocheck
import { createSubscriber } from 'svelte/reactivity';
export class Interval {
  #duration_fn;
  #subscribe;

  constructor(duration) {
    this.#duration_fn = duration;

    this.#subscribe = createSubscriber((update) => {
      const actualDuration =
        typeof this.#duration_fn === 'function'
          ? this.#duration_fn()
          : this.#duration_fn;

      const intervalId = setInterval(() => update(), actualDuration);
      return () => clearInterval(intervalId);
    });
  }

  get current() {
    this.#subscribe();
    return new Date();
  }
}