import { beforeEach, describe, expect, it, vi } from "vitest";

const { telegramClientOptions, startMock, destroyMock } = vi.hoisted(() => ({
  telegramClientOptions: [] as { storage?: string }[],
  startMock: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
  destroyMock: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
}));

vi.mock("@mtcute/node", () => ({
  TelegramClient: class MockTelegramClient {
    constructor(opts: { storage?: string }) {
      telegramClientOptions.push(opts);
    }
    public start = startMock;
    public destroy = destroyMock;
    public downloadToFile = vi.fn();
    public sendMedia = vi.fn();
  },
}));

vi.mock("../../logger/index");

import { getMTProtoApi } from "./tgMTProtoApi.js";
import { TelegramApi } from "./tgapi.js";
import { TelegramBotModel } from "../bot.js";
import type { VoiceConverters } from "../../recognition/types.js";
import type { getDb } from "../../db/index.js";

describe("[tgMTProtoApi]", () => {
  beforeEach(() => {
    telegramClientOptions.length = 0;
    vi.clearAllMocks();
  });

  it("uses default threadId 0 in session storage path", () => {
    getMTProtoApi(12345, "app-hash", "bot-token");

    expect(telegramClientOptions).toHaveLength(1);
    expect(telegramClientOptions[0].storage).toBe("file-temp/client-0.session");
  });

  it("uses unique session storage path per worker threadId", () => {
    getMTProtoApi(12345, "app-hash", "bot-token", 1);
    getMTProtoApi(12345, "app-hash", "bot-token", 2);

    expect(telegramClientOptions).toHaveLength(2);
    expect(telegramClientOptions[0].storage).toBe("file-temp/client-1.session");
    expect(telegramClientOptions[1].storage).toBe("file-temp/client-2.session");
  });

  it("forwards threadId from TelegramApi to MTProto client", async () => {
    const api = new TelegramApi("bot-token", 12345, "app-hash", true, 3);
    await api.init();

    expect(telegramClientOptions).toHaveLength(1);
    expect(telegramClientOptions[0].storage).toBe("file-temp/client-3.session");
    expect(startMock).toHaveBeenCalledTimes(1);
  });

  it("forwards threadId from TelegramBotModel.factory to MTProto client", async () => {
    const converters = {} as VoiceConverters;
    const db = {} as ReturnType<typeof getDb>;

    await TelegramBotModel.factory("bot-token", 12345, "app-hash", true, converters, db, 4);

    expect(telegramClientOptions).toHaveLength(1);
    expect(telegramClientOptions[0].storage).toBe("file-temp/client-4.session");
    expect(startMock).toHaveBeenCalledTimes(1);
  });
});
