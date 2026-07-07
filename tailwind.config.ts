import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        joynet: {
          magenta: "#e10082",
          pink: "#ff4bad",
          rose: "#ff7895",
          coral: "#ff6a55",
          cyan: "#18b8bc",
          jade: "#44bd8a",
          ink: "#2a1830"
        }
      },
      fontFamily: {
        arbel: ["Arbel", "Assistant", "Heebo", "Arial", "system-ui", "sans-serif"]
      },
      borderRadius: {
        joy: "8px"
      }
    }
  }
};

export default config;
