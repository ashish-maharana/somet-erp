import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  {
    ignores: [".next/**", "node_modules/**", "out/**", ".vercel/**", ".wrangler/**", ".open-next/**"]
  },
  ...nextVitals
];

export default config;
