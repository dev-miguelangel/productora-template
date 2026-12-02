import { describe, expect, it } from "vitest";
import { parseYouTubeId, youTubeEmbedUrl } from "./youtube";

const ID = "aqz-KE-bpKQ";

describe("parseYouTubeId", () => {
  it.each([
    [`https://www.youtube.com/watch?v=${ID}`],
    [`https://youtube.com/watch?v=${ID}&t=42s`],
    [`https://m.youtube.com/watch?feature=share&v=${ID}`],
    [`https://music.youtube.com/watch?v=${ID}`],
    [`https://youtu.be/${ID}`],
    [`https://youtu.be/${ID}?si=abc123`],
    [`https://www.youtube.com/shorts/${ID}`],
    [`https://www.youtube.com/shorts/${ID}?feature=share`],
    [`https://www.youtube.com/embed/${ID}`],
    [`https://www.youtube-nocookie.com/embed/${ID}`],
    [`https://www.youtube.com/live/${ID}`],
    [`youtube.com/watch?v=${ID}`],
    [`  ${ID}  `],
  ])("extrae el id de %s", (url) => {
    expect(parseYouTubeId(url)).toBe(ID);
  });

  it.each([
    [""],
    ["no es una url"],
    ["https://vimeo.com/123456"],
    ["https://www.youtube.com/watch?v=corto"],
    ["https://www.youtube.com/channel/UC123"],
    ["https://evil.com/watch?v=aqz-KE-bpKQ"],
  ])("rechaza %s", (url) => {
    expect(parseYouTubeId(url)).toBeNull();
  });
});

describe("youTubeEmbedUrl", () => {
  it("usa youtube-nocookie con autoplay", () => {
    const url = new URL(youTubeEmbedUrl(ID));
    expect(url.hostname).toBe("www.youtube-nocookie.com");
    expect(url.pathname).toBe(`/embed/${ID}`);
    expect(url.searchParams.get("autoplay")).toBe("1");
  });
});
