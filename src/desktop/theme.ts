import type { ThemeChoice } from "../lib/types";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
let choice: ThemeChoice = "system";

function apply() {
  const dark = choice === "dark" || (choice === "system" && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

/** Follow the system theme until the user picks Light or Dark in Settings. */
export function setThemeChoice(next: ThemeChoice) {
  choice = next;
  apply();
}

darkQuery.addEventListener("change", apply);
apply();
