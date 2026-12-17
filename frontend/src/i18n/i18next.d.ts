import "i18next";
import type auth from "./locales/en/auth.json";
import type common from "./locales/en/common.json";

// English files are the source of truth for keys: t('missing.key') is a type error.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof common;
      auth: typeof auth;
    };
  }
}
