import js from "@eslint/js";
import tseslint from "typescript-eslint";
export default tseslint.config(
  { ignores: ["dist"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { languageOptions: { globals: { chrome: "readonly", document: "readonly", window: "readonly", Image: "readonly", HTMLCanvasElement: "readonly", requestAnimationFrame: "readonly", cancelAnimationFrame: "readonly", fetch: "readonly", setTimeout: "readonly", clearTimeout: "readonly", URL: "readonly", console: "readonly", crypto: "readonly" } } }
);
