import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        nivo: {
          lime: "#B7FF75",
          forest: "#063B2F",
          cloud: "#FAFFF7",
          ink: "#151B18",
          muted: "#75827A",
          line: "#E6EDE3"
        }
      },
      boxShadow: { soft: "0 16px 45px rgba(6, 59, 47, 0.07)" }
    }
  },
  plugins: []
};
export default config;
