// Types text into an input or textarea and tells the page about it.

import { announce } from "./announce.ts";

export function putText(el: HTMLInputElement | HTMLTextAreaElement, value: string): string {
  if (el.maxLength >= 0 && value.length > el.maxLength) throw new Error(`Too long: this field takes ${el.maxLength} characters.`);
  const before = el.value;
  announce(el, () => {
    el.value = value;
    // The browser blanks a value that doesn't suit the field (letters in a time field, say).
    if (value !== "" && el.value === "") {
      el.value = before;
      throw new Error(`"${value}" doesn't fit a ${el.type} field.`);
    }
  });
  return value;
}
