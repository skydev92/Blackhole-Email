const SETTINGS_TABS = ["Profiles", "Accounts", "Signatures", "Templates", "Calendar", "Privacy", "AI Agents & +ai", "Appearance", "Shortcuts", "Updates"];

export default async function run(ui) {
  const clickIn = (scope, text) => ui.evaluate(`(() => {
    const root = document.querySelector(${JSON.stringify(scope)});
    if (!root) return false;
    const want = ${JSON.stringify(text)};
    const el = [...root.querySelectorAll('button,[role=button],[role=tab],a')].find((e) => e.textContent.trim() === want || (e.getAttribute('aria-label') || '').trim() === want);
    if (!el) return false;
    el.click();
    return true;
  })()`);
  const step = async (name, action, ms = 2500) => {
    await action();
    await ui.settle(ms);
    await ui.shot(name);
  };
  const hideNowLine = () => ui.evaluate(`(() => {
    const label = [...document.querySelectorAll('span[aria-hidden]')].find((e) => /^\\d{1,2}:\\d{2} (AM|PM)$/.test(e.textContent.trim()) && getComputedStyle(e).position === 'absolute');
    if (!label) return 0;
    let grid = label.parentElement;
    while (grid && !/(auto|scroll)/.test(getComputedStyle(grid).overflowY)) grid = grid.parentElement;
    if (!grid) return 0;
    const y = label.getBoundingClientRect().top + label.getBoundingClientRect().height / 2;
    let hidden = 0;
    for (const e of grid.querySelectorAll('div,span')) {
      const r = e.getBoundingClientRect();
      if (r.height <= 20 && r.height > 0 && Math.abs(r.top + r.height / 2 - y) <= 4) { e.style.visibility = 'hidden'; hidden += 1; }
    }
    return hidden;
  })()`);
  const calendarStep = async (name, action) => {
    await action();
    await ui.settle(3500);
    await hideNowLine();
    await ui.settle(300);
    await ui.shot(name);
  };
  const escape = async () => {
    await ui.key("Escape");
    await ui.settle(800);
  };

  await ui.settle(2500);
  await step("01-inbox", async () => {});
  await step("02-thread-actions", () => ui.click("Select Conversations"), 1500);
  await escape();
  await step("03-home", () => ui.click("Home"));
  await calendarStep("04-calendar", () => ui.click("Calendar"));
  await step("05-ai-agents", () => ui.click("AI Agents"));
  await ui.click("Settings & accounts");
  await ui.waitFor(`!!document.querySelector('[role=dialog]')`);
  for (const [i, tab] of SETTINGS_TABS.entries()) {
    await step(`06-settings-${String(i).padStart(2, "0")}-${tab.replace(/[^A-Za-z]+/g, "-").toLowerCase()}`, async () => {
      if (!(await clickIn("[role=dialog]", tab))) throw new Error(`no settings tab ${tab}`);
    }, 1800);
  }
  await escape();
  await step("07-inbox-again", () => ui.click("Inbox"), 2000);
  await step("08-compose", () => ui.click("Compose New Email"), 2500);
  await escape();
  await step("09-command-palette", () => ui.click("Open Quick Command Menu"), 1500);
  await escape();
  await step("10-dark-inbox", () => ui.click("Switch to Dark Theme"), 2500);
  await calendarStep("11-dark-calendar", () => ui.click("Calendar"));
  await ui.click("Switch to Light Theme");
  await ui.settle(1500);
}
