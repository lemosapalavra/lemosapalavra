import { describe, expect, it } from "vitest";
import { normalizeVideo } from "./videoEmbed";
describe("Normalização de vídeos", () => {
  it("habilita API do YouTube sem alterar o identificador", () => {
    const result = normalizeVideo("https://youtu.be/abcdefghijk");
    const url = new URL(result.embedUrl);
    expect(result.kind).toBe("youtube");
    expect(url.pathname).toBe("/embed/abcdefghijk");
    expect(url.searchParams.get("enablejsapi")).toBe("1");
    expect(url.searchParams.get("origin")).toBe(window.location.origin);
  });
  it("preserva reprodução local", () => {
    expect(normalizeVideo("/video.mp4").kind).toBe("mp4");
    expect(normalizeVideo("/video.mp4").embedUrl).toBe("/video.mp4");
  });
  it("preserva o player Vimeo", () => {
    expect(normalizeVideo("https://vimeo.com/12345").kind).toBe("vimeo");
  });
});
