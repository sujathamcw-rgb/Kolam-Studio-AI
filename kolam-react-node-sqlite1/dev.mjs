import { spawn } from "node:child_process";

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

function startProcess(name, args) {
  const proc = spawn(npmCmd, args, {
    stdio: "inherit",
    shell: isWin,
  });
  proc.on("exit", (code) => {
    if (code !== 0 && code !== null) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return proc;
}

const server = startProcess("server", ["--prefix", "server", "run", "dev"]);
const client = startProcess("client", ["--prefix", "client", "run", "dev"]);

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
