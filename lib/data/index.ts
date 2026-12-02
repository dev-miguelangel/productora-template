import { appMode } from "@/lib/mode";
import type { DataProvider } from "./types";

export type { DataProvider } from "./types";
export { ValidationError } from "./types";

let provider: Promise<DataProvider> | null = null;

/**
 * Devuelve el provider según el modo. Firebase se importa de forma diferida
 * para que el prototipo no cargue su SDK.
 */
export function getDataProvider(): Promise<DataProvider> {
  provider ??= (async () => {
    if (appMode === "firebase") {
      const [{ getDb }, { FirebaseProvider }] = await Promise.all([
        import("@/lib/firebase"),
        import("./firebase-provider"),
      ]);
      return new FirebaseProvider(getDb());
    }
    const { DemoProvider } = await import("./demo-provider");
    return new DemoProvider();
  })();
  return provider;
}
