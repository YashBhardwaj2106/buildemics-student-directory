const baseUrl = process.env.QA_BASE_URL || "http://localhost:3000";
const targetHost = new URL(baseUrl).host;
const targets = await fetch("http://localhost:9222/json/list").then((response) => response.json());
const page = targets.find((target) => target.type === "page" && target.url.includes(targetHost));
if (!page) throw new Error("QA browser page not found");

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let nextId = 1;
function command(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${method} timed out`)), 7000);
    const listener = (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== id) return;
      socket.removeEventListener("message", listener);
      clearTimeout(timer);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    };
    socket.addEventListener("message", listener);
    socket.send(JSON.stringify({ id, method, params }));
  });
}

const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const evaluate = async (expression) => {
  const result = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  return result.result.value;
};

await command("Page.navigate", { url: `${baseUrl}/login` });
await pause(2500);
const loginButtonFound = await evaluate("Boolean(document.querySelector('.auth-form .button-wide'))");
if (!loginButtonFound) throw new Error("Login button was not rendered");
await evaluate("localStorage.removeItem('buildemics-profile'); true");
await evaluate("document.querySelector('.auth-form .button-wide').click(); true");
await pause(1500);
const afterLogin = await evaluate("location.pathname");
if (afterLogin !== "/profile") throw new Error(`Expected /profile after login, received ${afterLogin}`);

const profileEditorFound = await evaluate("Boolean(document.querySelector('.consent-card input'))");
if (!profileEditorFound) throw new Error("Profile editor did not render");
await evaluate("document.querySelector('.consent-card input').click(); true");
await pause(250);
await evaluate("document.querySelector('.publish-row button').click(); true");
await pause(1500);
const outcome = await evaluate(`({
  pathname: location.pathname,
  consent: JSON.parse(localStorage.getItem('buildemics-profile') || '{}').consent,
  title: document.title
})`);

if (outcome.pathname !== "/students/yash-bhardwaj" || outcome.consent !== true) {
  throw new Error(`Publish flow failed: ${JSON.stringify(outcome)}`);
}

console.log(JSON.stringify({ login: "passed", consentAndPublish: "passed", ...outcome }, null, 2));
socket.close();
