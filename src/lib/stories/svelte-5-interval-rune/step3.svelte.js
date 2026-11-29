// @ts-nocheck
import { createSubscriber } from 'svelte/reactivity';

export class Interval {
  #duration_fn = () => 0;
  #subscribe;
  #update;
  #interval = $derived(
    setInterval(
      () => this.#update?.(),
      typeof this.#duration_fn === 'function'
        ? this.#duration_fn()
        : this.#duration_fn,
    ),
  );

  constructor(duration) {
    this.#duration_fn = duration;

    this.#subscribe = createSubscriber((update) => {
      this.#update = update;
      return () => clearInterval(this.#interval);
    });
  }

  get current() {
    this.#interval; // Access the derived value to subscribe to changes
    this.#subscribe();
    return new Date();
  }

  get duration() {
    return typeof this.#duration_fn === 'function'
      ? this.#duration_fn()
      : this.#duration_fn;
  }

  set duration(value) {
    clearInterval(this.#interval);
    this.#duration_fn = value;
  }
}