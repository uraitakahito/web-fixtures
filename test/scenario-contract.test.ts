import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildFixture } from "../src/fixture.js";
import { LOGIN_SUBMIT } from "../src/login-echo.js";
import { scenarios } from "../src/scenarios.js";

// Preserve accepted inputs across releases. Each URL is injected locally,
// including the cross-origin cases. Nothing connects to a second server.
describe("browser scenario input compatibility", () => {
  const RESPELLED = 'MARK p@ss+9z&é"<';

  let app: ReturnType<typeof buildFixture>;

  beforeEach(() => {
    app = buildFixture();
  });

  afterEach(async () => {
    await app.close();
  });

  it.each([
    ["largeBody at 2 MiB", scenarios.largeBody(2 * 1024 * 1024)],
    ["blockMainThread 6s held, 20s repeated", scenarios.blockMainThread(6000, 20_000)],
    ["failsThenSucceeds(2)", scenarios.failsThenSucceeds(2, "e2e")],
    ["httpStatus(404)", scenarios.httpStatus(404)],
    ["asset below.svg", scenarios.asset("below.svg")],
    ["cookieAndStorage with a tag", scenarios.cookieAndStorage("mark")],
    ["largeStorage at 3 MiB", scenarios.largeStorage(3 * 1024 * 1024)],
    ["fetchLate 5s past the consumer's deadline", scenarios.fetchLate(0, 5000)],
    ["fetchLate 500ms inside it", scenarios.fetchLate(0, 500)],
    ["ticker with the defaults", scenarios.ticker()],
    ["ticker for 1.5s, then still", scenarios.ticker(250, 1500)],
    ["blockMainThread 100ms held, 1.2s repeated", scenarios.blockMainThread(100, 1200)],
    ["fetchStorm 5 MB, three every 40 ms", scenarios.fetchStorm(5_000_000, 40, 3)],
    ["compressibleBody as the storm asks for it", `${scenarios.compressibleBody(5_000_000)}&i=3000`],
    ["warcRollover 8 images of 250,000 bytes", scenarios.warcRollover(8, 250_000)],
    ["warcNoise as that page asks for it", scenarios.warcNoise(250_000, 8)],
    ["streamedDocument with the defaults", scenarios.streamedDocument()],
    ["streamedDocument through a 302", scenarios.streamedDocument({ via: "redirect" })],
    ["streamedDocument through a script", scenarios.streamedDocument({ via: "script" })],
    ["slowResponse as that page asks for its images", `${scenarios.slowResponse(1000)}&i=5`],
    ["markedPage secret", scenarios.markedPage("secret", "e7")],
    ["markedPage public embedding secret", scenarios.markedPage("public", "e13", "secret")],
    ["markedPopup secret", scenarios.markedPopup("secret", "d6")],
    ["markedOpener by window.open", scenarios.markedOpener("w5-open", "w5", { way: "open" })],
    ["markedOpener by a modifier click", scenarios.markedOpener("w5-modifier", "w5", { way: "modifier" })],
    [
      "markedOpener asking from another site",
      scenarios.markedOpener("w9", "w9", { embedOrigin: "http://fixture-secondary-3-b.site.test:8080" }),
    ],
    ["markedKinds secret", scenarios.markedKinds("secret", "d9")],
    ["markedWorker secret", scenarios.markedWorker("secret", "d10")],
    ["markedAsset worker.js", scenarios.markedAsset("worker.js", "secret", "d10")],
    ["markedWebSocket secret", scenarios.markedWebSocket("secret", "d12")],
    ["markedSocket secret", scenarios.markedSocket("secret", "d12")],
    [
      "markedPage public embedding secret from another site",
      scenarios.markedPage("public", "s2", "secret", { embedOrigin: "http://fixture-secondary-3-b.site.test:8080" }),
    ],
    ["markedServerRedirect 2 hops", scenarios.markedServerRedirect(2, "secret", "e8")],
    ["markedScriptRedirect", scenarios.markedScriptRedirect("secret", "e11")],
    ["markedText", scenarios.markedText("secret", "e12")],
    ["markedAsset pixel.svg", scenarios.markedAsset("pixel.svg", "secret", "e7")],
    ["markedAsset data.json", scenarios.markedAsset("data.json", "secret", "e7")],
    ["markedSearch public", scenarios.markedSearch("public", "sn1")],
    ["markedSearchResult public", scenarios.markedSearchResult("public", "sn1")],
    ["markedSearchAnswer with what a script types", scenarios.markedSearchAnswer("public", "sn1", "個人 情報")],
    ["markedSearch secret", scenarios.markedSearch("secret", "sn4")],
    [
      "markedConsole writes, its iframe from another site",
      scenarios.markedConsole("writes", "public", "c1", { embedOrigin: "http://fixture-secondary-3-b.site.test:8080" }),
    ],
    [
      "markedConsole silent, its iframe from another site",
      scenarios.markedConsole("silent", "public", "c2", { embedOrigin: "http://fixture-secondary-3-b.site.test:8080" }),
    ],
    ["markedConsole writes, the page a policy withholds", scenarios.markedConsole("writes", "secret", "c3")],
    ["markedConsoleFrame writes", scenarios.markedConsoleFrame("writes", "public", "c1")],
    ["markedConsoleWorker writes", scenarios.markedConsoleWorker("writes", "public", "c1")],
    ["loginForm", scenarios.loginForm],
    ["loginAfter", scenarios.loginAfter],
    ["echoText with a value that encoding respells", scenarios.echoText(RESPELLED)],
    ["echoJson with a value that encoding respells", scenarios.echoJson(RESPELLED)],
    ["echoRedirect with a value that encoding respells", scenarios.echoRedirect(RESPELLED)],
    [
      "randomFrameOther, its iframe from another site",
      scenarios.randomFrameOther("http://fixture-secondary-3-b.site.test:8080"),
    ],
    ["randomBusy a million draws before the pick", scenarios.randomBusy(1_000_000)],
    [
      "markedPage a → b → a, as BrowserHive's recording-scope e2e asks for it",
      scenarios.markedPage("public", "rs2", "middle", {
        embedOrigin: "http://fixture-secondary-3-b.site.test:8080",
        innerEmbed: "secret",
        innerEmbedOrigin: "http://fixture-secondary-3-a.site.test:8080",
      }),
    ],
    [
      "markedWorker started in an iframe from another site",
      scenarios.markedWorker("public", "rs4", { embedOrigin: "http://fixture-secondary-3-b.site.test:8080" }),
    ],
    ["markedSharedWorker public", scenarios.markedSharedWorker("public", "rs5")],
    ["markedAsset shared-worker.js", scenarios.markedAsset("shared-worker.js", "public", "rs5")],
    ["markedServiceWorker late-frame", scenarios.markedServiceWorker("late-frame", "public", "rs6")],
    ["markedServiceWorkerScript late-frame", scenarios.markedServiceWorkerScript("late-frame", "public", "rs6")],
  ])("%s is not refused", async (name, path) => {
    // 404, 503 and 302 are all legitimate answers; 400 means a bound is too
    // tight and the submodule bump would break the downstream suite.
    expect((await app.inject(path)).statusCode, `${name} → ${path}`).not.toBe(400);
  });

  // These two need more than a path, so they cannot be rows above.
  it("echoBytes with a value that encoding respells in its header is not refused", async () => {
    const res = await app.inject({ url: scenarios.echoBytes, headers: { "x-api-key": RESPELLED } });
    expect(res.statusCode).not.toBe(400);
  });

  it("LOGIN_SUBMIT with a value that encoding respells in its body is not refused", async () => {
    const res = await app.inject({
      method: "POST",
      url: LOGIN_SUBMIT.path,
      headers: { "content-type": LOGIN_SUBMIT.type },
      payload: new URLSearchParams({ user: "e2e", password: RESPELLED, note: RESPELLED }).toString(),
    });
    expect(res.statusCode).not.toBe(400);
  });
});

describe("crawl seed compatibility", () => {
  let app: ReturnType<typeof buildFixture>;

  beforeEach(() => {
    app = buildFixture();
  });

  afterEach(async () => {
    await app.close();
  });

  it.each([
    ["linkFanOut(50) — over capture-ledger's default maxPages of 30", scenarios.linkFanOut(50)],
    ["linkJsLate(250) — inside any settle window", scenarios.linkJsLate(250)],
    ["linkJsLate(60000) — past every settle window", scenarios.linkJsLate(60_000)],
    ["linkLeaf(1)", scenarios.linkLeaf(1)],
    ["linkCycle a", scenarios.linkCycle("a")],
    ["linkRules", scenarios.linkRules],
  ])("%s is not refused", async (name, path) => {
    expect((await app.inject(path)).statusCode, `${name} → ${path}`).not.toBe(400);
  });
});
