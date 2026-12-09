import run from "./views.mjs";

export default async function seed(ui) {
  await ui.settle(1500);
  await ui.click("Explore with sample data instead");
  await ui.settle(5000);
  await run(ui);
}
