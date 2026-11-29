// @ts-nocheck
import { createSubscriber } from 'svelte/reactivity';

export class Interval {
  #duration_input = () => 0;
  #subscribe;
  #update;
  #id;

  #duration = $derived(
    typeof this.#duration_input === 'function'
      ? this.#duration_input()
      : this.#duration_input,
  );
  #interval = $derived.by(() => {
    clearInterval(this.#id);
    return (this.#id = setInterval(() => this.#update?.(), this.#duration));
  });

  constructor(duration) {
    this.#duration_input = duration;

    this.#subscribe = createSubscriber((update) => {
      this.#update = update;
      return () => clearInterval(this.#interval);
    });
  }

  get current() {
    this.#interval;
    this.#subscribe();
    return new Date();
  }

  get duration() {
    return this.#duration;
  }

  set duration(value) {
    clearInterval(this.#interval);
    this.#duration_input = value;
  }
}