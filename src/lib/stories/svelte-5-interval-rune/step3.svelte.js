// @ts-nocheck
import { createSubscriber } from 'svelte/reactivity';

export class Interval {
  #duration_fn = $state(() => 0);
  #subscribe;
  #update;
  #id;
  #interval = $derived.by(() => {
    clearInterval(this.#id);
    return (this.#id = setInterval(
      () => this.#update?.(),
      typeof this.#duration_fn === 'function'
        ? this.#duration_fn()
        : this.#duration_fn,
    ));
  });

  constructor(duration) {
    this.#duration_fn = duration;

    this.#subscribe = createSubscriber((update) => {
      this.#update = update;
      return () => clearInterval(this.#id);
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
    this.#duration_fn = value;
  }
}
