import assert from "node:assert/strict";
import test from "node:test";

const { buildShareMetadata, shareImages } = await import("../lib/seo/shareMetadata.ts");
const { buildStudyPageMetadata, getStudyPages } = await import("../lib/seo/studyPages.ts");
const { buildSeoPageMetadata, getAllSeoPageConfigs } = await import("../lib/seo/permisoBPages.ts");
const { buildPermisoBEligibilityMetadata } = await import("../lib/permiso-b/metadata.ts");

function assertSharing(metadata, path, title, description) {
  const { openGraph, twitter } = metadata;
  assert.equal(openGraph.url, path);
  assert.equal(openGraph.siteName, "Cero Fallos");
  assert.equal(openGraph.title, title);
  assert.equal(openGraph.description, description);
  assert.equal(twitter.card, "summary_large_image");
  assert.equal(twitter.title, title);
  assert.equal(twitter.description, description);
  assert.deepEqual(twitter.images, openGraph.images);
  assert.equal(openGraph.images.length, 1);
  const [image] = openGraph.images;
  assert.equal(image.url.origin, "https://www.cerofallos.es");
  assert.deepEqual([image.width, image.height, image.type], [1200, 630, "image/png"]);
  assert.ok(image.alt);
}

test("all study and Permiso B landing pages have matching social metadata and a branded fallback image", () => {
  for (const [configs, build] of [
    [getStudyPages(), buildStudyPageMetadata],
    [getAllSeoPageConfigs(), buildSeoPageMetadata],
  ]) {
    for (const config of configs) {
      const metadata = build(config);
      const path = `/${config.slug}`;
      assert.equal(metadata.alternates.canonical, path);
      assertSharing(metadata, path, config.title, config.description);
      assert.equal(metadata.openGraph.images[0].url.pathname, shareImages.home.path);
    }
  }
});

test("eligibility keeps the article metadata alongside matching sharing images", () => {
  const metadata = buildPermisoBEligibilityMetadata();
  assertSharing(metadata, metadata.alternates.canonical, metadata.title.absolute, metadata.description);
  assert.equal(metadata.openGraph.type, "article");
  assert.ok(metadata.openGraph.modifiedTime);
});

test("a named card uses the same dedicated image in both sharing protocols", () => {
  const page = { title: "Guías", description: "Guías de estudio", path: "/guias", image: shareImages.guides };
  const metadata = buildShareMetadata(page);
  assertSharing(metadata, page.path, page.title, page.description);
  assert.equal(metadata.openGraph.images[0].url.pathname, shareImages.guides.path);
  assert.equal(metadata.openGraph.images[0].alt, shareImages.guides.alt);
});
