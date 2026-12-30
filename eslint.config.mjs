import next from "eslint-config-next";

const config = [
  ...next,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      // Images are served unoptimised on purpose (same build on Vercel and Cloudflare).
      "@next/next/no-img-element": "off",
    },
  },
  { ignores: [".next/**", ".open-next/**", "node_modules/**", "next-env.d.ts", "postcss.config.mjs"] },
];
export default config;
