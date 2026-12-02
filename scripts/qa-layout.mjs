const targets = await fetch("http://localhost:9222/json/list").then((response) => response.json());
const page = targets.find((target) => target.type === "page" && target.url.includes("localhost:3000"));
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
    const timer = setTimeout(() => reject(new Error(`${method} timed out`)), 5000);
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

await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await command("Runtime.evaluate", { expression: "new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))", awaitPromise: true });

const expression = `(() => {
  const rect = (selector) => {
    const element = document.querySelector(selector);
    if (!element) return null;
    const value = element.getBoundingClientRect();
    return { left: value.left, right: value.right, width: value.width, text: element.textContent?.trim() };
  };
  return {
    innerWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
    headerShell: rect('.site-header .shell'),
    logo: rect('.site-header .logo'),
    heroShell: rect('.hero .shell'),
    heroParagraph: rect('.hero-copy > p'),
    primaryButton: rect('.hero-actions .button'),
    visual: rect('.hero-visual')
  };
})()`;

const evaluation = await command("Runtime.evaluate", { expression, returnByValue: true });
const result = evaluation.result.value;

console.log(JSON.stringify(result, null, 2));
socket.close();
