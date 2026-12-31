// The README's pictures and the family's thumbnails, taken from the built demo: pnpm pictures.
import process from "node:process";
import { takePictures } from "./readme-pictures-lib.mjs";

const drawn = async (page) => {
  await page.waitForSelector("#scene[data-shows][data-still]", { timeout: 90_000 });
  await page.waitForFunction(() => [...document.querySelectorAll("#kind img")].every((picture) => picture.complete));
  await page.waitForTimeout(500);
};
const only = (ids) => (page) =>
  page.evaluate(async (ids) => {
    const list = document.getElementById("to-scale");
    list.replaceChildren(...ids.map((id) => list.querySelector(`[data-value="${id}"]`)));
    await Promise.all([...list.querySelectorAll("img")].map((picture) => Object.assign(picture, { loading: "eager" }).decode()));
  }, ids);
const scene = (subject, url) => ({ subject, views: ["desk"], url, prepare: drawn, target: ".view" });
const names = process.argv.slice(2);

await takePictures({
  only: names.length ? names : undefined,
  shots: [
    { subject: "hero", views: ["desk", "phone"], url: "/titanic/?lang=en", height: 1064, prepare: drawn },
    scene("night", "/star-of-the-seas/?lang=en&night=1"),
    scene("drone", "/ocisly/?lang=en"),
    scene("bob", "/bob/?lang=en"),
    scene("stern", "/star-of-the-seas/?lang=en&view=stern"),
    scene("gabriella", "/gabriella/?lang=en"),
    { subject: "line-up", views: ["desk"], url: "/line-up/?lang=en", target: "#lineup", prepare: only(["star-of-the-seas", "titanic", "gabriella", "linghangzhe", "ocisly", "bob", "ms-tree"]) },
    { subject: "embed", views: ["desk"], url: "/use/?lang=en", ready: "#panel", target: "#panel" },
  ],
  thumbnail: {
    url: "/line-up/?lang=en&help=off",
    target: "#to-scale",
    label: "Fune Ships 船",
    prepare: async (page, { icon }) => {
      await only(icon ? ["titanic"] : ["star-of-the-seas", "titanic", "bob"])(page);
      await page.addStyleTag({ content: ".lineup li { border: 0 } .lineup li div { display: none !important } .lineup ul { gap: 26px }" });
    },
    icon: {
      url: "/titanic/?lang=en&help=off",
      target: '#cards [data-value="titanic"] img',
      prepare: async (page) => {
        await page.addStyleTag({ content: ".cards { overflow: visible !important } .cards button { border-color: transparent !important; box-shadow: none !important; outline: 0 !important; background: none !important }" });
        await page.locator('#cards [data-value="titanic"] img').evaluate((picture) => picture.decode());
      },
    },
  },
});
