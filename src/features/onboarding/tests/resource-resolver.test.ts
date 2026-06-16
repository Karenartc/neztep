import { describe, expect, it } from "vitest";
import { resolveDemoResourceHref } from "../lib/resource-resolver";

describe("resolveDemoResourceHref", () => {
  it("returns /demo-resource/[slug] when slug is provided", () => {
    expect(resolveDemoResourceHref({ slug: "correo-institucional" })).toBe(
      "/demo-resource/correo-institucional",
    );
  });

  it("returns the url as-is when it is already an internal /demo-resource/ path", () => {
    expect(resolveDemoResourceHref({ url: "/demo-resource/portal-estudiante" })).toBe(
      "/demo-resource/portal-estudiante",
    );
  });

  it("extracts the slug from a full URL that contains /demo-resource/", () => {
    expect(
      resolveDemoResourceHref({ url: "https://demo.neztep.cl/demo-resource/becas-beneficios" }),
    ).toBe("/demo-resource/becas-beneficios");
  });

  it("maps portal keyword in neztep URL to portal-estudiante slug", () => {
    expect(
      resolveDemoResourceHref({ url: "https://demo.neztep.cl/umv/portal-academico" }),
    ).toBe("/demo-resource/portal-estudiante");
  });

  it("maps correo keyword in neztep URL to correo-institucional slug", () => {
    expect(
      resolveDemoResourceHref({ url: "https://demo.neztep.cl/umv/correo" }),
    ).toBe("/demo-resource/correo-institucional");
  });

  it("maps becas keyword in neztep URL to becas-beneficios slug", () => {
    expect(
      resolveDemoResourceHref({ url: "https://demo.neztep.cl/umv/becas" }),
    ).toBe("/demo-resource/becas-beneficios");
  });

  it("maps biblioteca keyword in neztep URL to biblioteca-digital slug", () => {
    expect(
      resolveDemoResourceHref({ url: "https://demo.neztep.cl/umv/biblioteca" }),
    ).toBe("/demo-resource/biblioteca-digital");
  });

  it("prefers slug over url when both are provided", () => {
    expect(
      resolveDemoResourceHref({
        slug: "certificados",
        url: "https://example.com/something-else",
      }),
    ).toBe("/demo-resource/certificados");
  });

  it("returns null when no slug or url is provided", () => {
    expect(resolveDemoResourceHref({})).toBeNull();
  });

  it("returns null for an arbitrary external URL that cannot be mapped", () => {
    expect(
      resolveDemoResourceHref({ url: "https://google.com/search?q=universidad" }),
    ).toBeNull();
  });

  it("returns null when url is undefined", () => {
    expect(resolveDemoResourceHref({ url: undefined })).toBeNull();
  });
});
