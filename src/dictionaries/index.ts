import "server-only";

export type Locale = "en" | "kn";
export const locales: Locale[] = ["en", "kn"];
export const defaultLocale: Locale = "en";

export function hasLocale(lang: string): lang is Locale {
  return locales.includes(lang as Locale);
}

const dictionaries = {
  en: () => import("./en.json").then((m) => m.default),
  kn: () => import("./kn.json").then((m) => m.default),
};

export type Dictionary = Awaited<ReturnType<typeof dictionaries.en>>;

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
