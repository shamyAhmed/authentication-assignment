import "server-only";
import { createServerI18next } from "next-i18next/server";
import i18nConfig from "./config";

// One server i18next instance for the whole app. getT() reads the [lng] root
// param, which doesn't opt routes out of static prerendering.
export const { getT, getResources, generateI18nStaticParams } = createServerI18next(i18nConfig);
