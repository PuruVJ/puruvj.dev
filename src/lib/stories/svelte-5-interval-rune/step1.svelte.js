// @ts-nocheck
import { createSubscriber } from 'svelte/reactivity';

export class Interval {
  #duration;
  #subscribe;

  constructor(duration) {
    this.#duration = duration;

    this.#subscribe = createSubscriber((update) => {
      const intervalId = setInterval(() => update(), this.#duration);
      return () => clearInterval(intervalId);
    });
  }

  get current() {
    this.#subscribe();
    return new Date();
  }
}