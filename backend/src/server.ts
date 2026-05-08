declare const require: {
  (id: "dotenv"): typeof import("dotenv");
  (id: "./app"): {
    app: {
      listen: (
        port: number,
        callback: () => void,
      ) => {
        close: () => void;
      };
    };
  };
};
declare const process: {
  env: {
    PORT?: string;
  };
};

const dotenv = require("dotenv");
const { app } = require("./app");

dotenv.config({
  path: "./backend/.env",
});

const PORT = Number(process.env.PORT ?? "3000");

app.listen(PORT, () => {
  console.log(`Server dang chay tai http://localhost:${PORT}`);
});
