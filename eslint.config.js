const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

module.exports = [
  ...compat.extends("@remix-run/eslint-config", "@remix-run/eslint-config/node"),
  {
    ignores: ["node_modules", "public/build", "server/build", "netlify/functions/server"],
  },
];
