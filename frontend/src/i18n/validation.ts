import type en from "./locales/en/common.json";

/**
 * Keys under `validation` in common.json. Schemas use them as error messages;
 * the form bindings translate them. Type-only: no locale file reaches the bundle.
 */
export type ValidationKey = keyof typeof en.validation;
