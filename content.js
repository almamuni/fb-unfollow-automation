(() => {
  if (window.__fbBulkUnfollowLoaded) return;
  window.__fbBulkUnfollowLoaded = true;

  const state = { running: false, done: 0, target: 0, text: "Ready." };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (minS, maxS) => (minS + Math.random() * (maxS - minS)) * 1000;

  const UNFOLLOW_WORDS = ["unfollow", "আনফলো"];
  const matchUnfollow = (t) => {
    t = (t || "").trim().toLowerCase();
    return UNFOLLOW_WORDS.some((w) => t === w || t.startsWith(w));
  };

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  const MORE_RE = /(more|options|আরও|আরো)/;

  function isMoreBtn(b) {
    const label = (b.getAttribute("aria-label") || "").toLowerCase();
    return MORE_RE.test(label);
  }

  // Shudhu list card er "..." button; header/tab er gulo bad
  function findMoreButtons() {
    const main = document.querySelector('[role="main"]') || document.body;
    const all = [...main.querySelectorAll('[role="button"][aria-label]')].filter(isMoreBtn);
    const out = [];
    for (const b of all) {
      if (b.dataset.fbbuDone || !isVisible(b)) continue;
      // card = prothom ancestor jar bhitore link ache
      let card = b.parentElement;
      while (card && card !== main && !card.querySelector('a[href]')) card = card.parentElement;
      if (!card || card === main) continue;
      // card e shudhu ekta "..." thakbe, na hole eta boro container (header)
      const inCard = [...card.querySelectorAll('[role="button"][aria-label]')].filter(isMoreBtn);
      if (inCard.length !== 1) continue;
      out.push(b);
    }
    out.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top ||
                       a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    return out;
  }

  async function waitFor(fn, timeout = 3000, step = 100) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    return null;
  }

  function findUnfollowItem() {
    const items = document.querySelectorAll('[role="menuitem"], [role="menu"] [role="button"]');
    for (const it of items) {
      if (isVisible(it) && matchUnfollow(it.innerText)) return it;
    }
    return null;
  }

  function blocked() {
    const txt = (document.body.innerText || "").toLowerCase();
    return txt.includes("temporarily blocked") ||
           txt.includes("try again later") ||
           txt.includes("you can't use this feature right now");
  }

  function closeMenu() {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true }));
  }

  // Jodi confirm dialog ashe
  async function confirmDialogIfAny() {
    await sleep(500);
    const dlg = document.querySelector('[role="dialog"]');
    if (!dlg) return;
    const btns = dlg.querySelectorAll('[role="button"]');
    for (const b of btns) {
      if (matchUnfollow(b.innerText)) { b.click(); return; }
    }
  }

  async function run(count, minDelay, maxDelay) {
    state.running = true;
    state.done = 0;
    state.target = count;
    let emptyScrolls = 0;

    while (state.running && state.done < state.target) {
      if (blocked()) {
        state.text = `Facebook temporary block dekhacche. Thamano holo. Done: ${state.done}`;
        state.running = false;
        return;
      }

      const buttons = findMoreButtons();
      if (buttons.length === 0) {
        window.scrollBy({ top: Math.round(window.innerHeight * 0.7) });
        state.text = `Notun item load hocche... Done: ${state.done}/${state.target}`;
        await sleep(2000);
        if (++emptyScrolls > 8) {
          state.text = `Aar item pawa jaay nai. Done: ${state.done}`;
          state.running = false;
          return;
        }
        continue;
      }
      emptyScrolls = 0;

      const btn = buttons[0];
      btn.dataset.fbbuDone = "1";
      const r = btn.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 20) {
        btn.scrollIntoView({ block: "nearest" });
        await sleep(400);
      }
      btn.click();

      const item = await waitFor(findUnfollowItem, 2500);
      if (!item) {
        closeMenu();       // Unfollow option nai (jemon already unfollowed)
        await sleep(400);
        continue;
      }
      item.click();
      await confirmDialogIfAny();

      state.done++;
      state.text = `Unfollowed: ${state.done}/${state.target}`;
      await sleep(rand(minDelay, maxDelay));
    }

    state.text = state.done >= state.target
      ? `Shesh! Total unfollowed: ${state.done}`
      : `Thamano holo. Unfollowed: ${state.done}`;
    state.running = false;
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === "start" && !state.running) {
      run(msg.count, msg.minDelay, msg.maxDelay);
      sendResponse({ ok: true });
    } else if (msg.type === "stop") {
      state.running = false;
      sendResponse({ ok: true });
    } else if (msg.type === "status") {
      sendResponse({ text: state.text });
    } else {
      sendResponse({ ok: false });
    }
    return true;
  });
})();
