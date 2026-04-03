import { execSync, spawn } from "node:child_process";

const port = 3001;

function killPortWindows(targetPort) {
  try {
    const output = execSync(`netstat -ano -p tcp | findstr :${targetPort}`, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });

    const pids = new Set(
      output
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .filter((line) => line.includes("LISTENING"))
        .map((line) => line.split(/\s+/).pop())
        .filter((pid) => pid && /^\d+$/.test(pid))
    );

    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
        console.log(`[dev] Processo ${pid} finalizado para liberar a porta ${targetPort}.`);
      } catch {
        // Ignore failures to kill unrelated or protected processes.
      }
    }
  } catch {
    // No process is listening on the port.
  }
}

function killPortUnix(targetPort) {
  try {
    const output = execSync(`lsof -ti :${targetPort}`, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });

    const pids = output
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    for (const pid of pids) {
      try {
        process.kill(Number(pid), "SIGKILL");
        console.log(`[dev] Processo ${pid} finalizado para liberar a porta ${targetPort}.`);
      } catch {
        // Ignore failures to kill unrelated or protected processes.
      }
    }
  } catch {
    // No process is listening on the port or lsof is unavailable.
  }
}

if (process.platform === "win32") {
  killPortWindows(port);
} else {
  killPortUnix(port);
}

const child = spawn(`next dev --port ${port}`, {
  stdio: "inherit",
  shell: true,
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
