import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypeScript,
  {
    ignores: [".next/**", "node_modules/**", "out/**", "build/**"],
  },
  {
    // Next 16 active les règles React Compiler par défaut. Le chargement de
    // données dans un effet (setState après fetch) reste volontairement
    // autorisé ici : on le signale sans bloquer le lint.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
    },
  },
];

export default eslintConfig;
