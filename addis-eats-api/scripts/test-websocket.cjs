
const { io } = require("socket.io-client");

const BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";
const API_URL = `${BASE_URL}/api/v1`;
const SOCKET_URL = `${BASE_URL}/orders`;
const PASSWORD = "Passw0rd!";

async function login(email) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });

  if (!response.ok) throw new Error(`Login failed: ${response.status}`);

  return (await response.json()).accessToken;
}

function connectAndAuthenticate(token) {
  return new Promise((resolve, reject) => {
    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket"],
      reconnection: false,
      timeout: 5000,
    });

    const timer = setTimeout(() => {
      socket.disconnect();
      reject(new Error("Authentication confirmation timed out"));
    }, 5000);

    socket.once("authenticated", (data) => {
      clearTimeout(timer);
      resolve({ socket, data });
    });

    socket.once("connect_error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    socket.once("disconnect", (reason) => {
      clearTimeout(timer);
      reject(new Error(`Disconnected before authentication: ${reason}`));
    });
  });
}

function watchOrder(socket, orderId) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      cleanup();
      resolve({ type: "timeout" });
    }, 4000);

    function cleanup() {
      clearTimeout(timer);
      socket.off("exception", onException);
    }

    function onException(error) {
      cleanup();
      resolve({ type: "exception", error });
    }

    socket.once("exception", onException);

    socket.emit("watchOrder", { orderId }, (response) => {
      cleanup();
      resolve({ type: "acknowledgement", response });
    });
  });
}

async function testInvalidToken() {
  return new Promise((resolve) => {
    const socket = io(SOCKET_URL, {
      auth: { token: "invalid-token" },
      transports: ["websocket"],
      reconnection: false,
    });

    let authenticated = false;

    socket.on("authenticated", () => {
      authenticated = true;
    });

    socket.on("disconnect", (reason) => {
      resolve(
        authenticated
          ? "FAILED: Invalid token was authenticated"
          : `REJECTED: ${reason}`,
      );
    });

    socket.on("connect_error", (error) => {
      resolve(`REJECTED: ${error.message}`);
    });

    setTimeout(() => {
      socket.disconnect();
      resolve("FAILED: No server rejection observed");
    }, 5000);
  });
}

async function main() {
  console.log("\n1. Logging in...");
  const token = await login("customer1@test.com");
  console.log("LOGIN SUCCESS");

  console.log("\n2. Connecting and waiting for authentication...");
  const { socket, data } = await connectAndAuthenticate(token);
  console.log("AUTHENTICATED:", data);

  console.log("\n3. Watching own order 1...");
  console.log(await watchOrder(socket, 1));

  console.log("\n4. Trying customer 2's order 2...");
  console.log(await watchOrder(socket, 2));

  console.log("\n5. Testing invalid token...");
  console.log(await testInvalidToken());

  socket.disconnect();
  console.log("\nTEST FINISHED");
}

main().catch((error) => {
  console.error("\nTEST FAILED:", error.message);
  process.exitCode = 1;
});
