import { describe, expect, it, vi } from "vitest";

const { factorySpy, getDbSpy, setThreadIdSpy } = vi.hoisted(() => ({
  factorySpy: vi.fn(),
  getDbSpy: vi.fn(),
  setThreadIdSpy: vi.fn(),
}));

vi.mock("../logger/index");
vi.mock("../env.js", () => ({
  appPort: 3000,
  appVersion: "1.0.0",
  webhookDoNotWait: false,
  enableSSL: false,
  enableSnapshotCapture: false,
  providers: { main: "WITAI", advanced: "WITAI" },
  dbPostgres: { user: "", password: "", host: "", database: "", port: 5432, cert: "" },
  dbPostgres2: { user: "", password: "", host: "", database: "", port: 5432, cert: "" },
  stripeToken: "",
  telegramBotApi: "bot-token",
  telegramBotAppId: 12345,
  telegramBotAppHash: "app-hash",
  useMTProto: true,
  authorTelegramAccount: "@author",
  selfUrl: "https://example.com",
  ngRokToken: "",
  launchTime: 1000,
}));
vi.mock("../monitoring/sentry/index.js", () => ({
  prepareSentryInstance: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("../monitoring/newrelic.js", () => ({
  trackApplicationErrors: vi.fn(),
  trackApplicationHealth: vi.fn(),
  trackRecognitionProviderHealth: vi.fn(),
}));
vi.mock("../engines/index.js", () => ({
  getRuntimeEngineType: () => ({ engine: "node", version: "24.0.0" }),
}));
vi.mock("../recognition/index.js", () => ({
  getVoiceProviders: () => ({ main: "WITAI", advanced: "WITAI" }),
  getVoiceConverterInstances: vi.fn().mockResolvedValue({}),
}));
vi.mock("../db/index.js", () => ({
  getDb: getDbSpy.mockReturnValue({
    init: vi.fn().mockResolvedValue(undefined),
  }),
}));
vi.mock("../donate/stripe.js", () => ({
  StripePayment: class MockStripePayment {},
}));
vi.mock("./tunnel.js", () => ({
  getHostName: vi.fn().mockResolvedValue("https://example.com"),
}));
vi.mock("./bot-server.js", () => ({
  BotServer: class MockBotServer {
    public setSelfUrl = vi.fn().mockReturnThis();
    public setBots = vi.fn().mockReturnThis();
    public setStat = vi.fn().mockReturnThis();
    public setThreadId = setThreadIdSpy.mockReturnThis();
    public setRuntimeVersion = vi.fn().mockReturnThis();
  },
}));
vi.mock("../telegram/bot.js", () => ({
  TelegramBotModel: {
    factory: factorySpy.mockResolvedValue({
      setAuthor: vi.fn().mockReturnThis(),
      setHostLocation: vi.fn().mockReturnThis(),
      setPayment: vi.fn().mockReturnThis(),
    }),
  },
}));

import { prepareInstance } from "./boot.js";

describe("[boot]", () => {
  it("passes threadId to TelegramBotModel.factory when preparing an instance", async () => {
    await prepareInstance(5);

    expect(getDbSpy).toHaveBeenCalledWith([], 5);
    expect(factorySpy).toHaveBeenCalledWith(
      "bot-token",
      12345,
      "app-hash",
      true,
      {},
      expect.any(Object),
      5,
    );
    expect(setThreadIdSpy).toHaveBeenCalledWith(5);
  });
});
