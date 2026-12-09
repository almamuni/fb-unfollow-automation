const $ = (id) => document.getElementById(id);

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function send(msg) {
  const tab = await activeTab();
  try {
    return await chrome.tabs.sendMessage(tab.id, msg);
  } catch (e) {
    $("status").textContent = "Facebook page ta reload (F5) kore abar try koro.";
    return null;
  }
}

$("start").addEventListener("click", async () => {
  const count = parseInt($("count").value, 10);
  const minDelay = parseFloat($("minDelay").value);
  const maxDelay = Math.max(minDelay, parseFloat($("maxDelay").value));
  if (!count || count < 1) { $("status").textContent = "Sothik number dao."; return; }
  await send({ type: "start", count, minDelay, maxDelay });
});

$("stop").addEventListener("click", () => send({ type: "stop" }));

setInterval(async () => {
  const s = await send({ type: "status" });
  if (s) $("status").textContent = s.text;
}, 1000);
