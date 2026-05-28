import { siteConfig } from "@/lib/site";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";

export function GET() {
  const base = siteConfig.url;

  const spec = {
    openapi: "3.1.0",
    info: {
      title: "Cero Fallos public site API",
      version: "1.0.0",
      description:
        "Public machine-readable description of Cero Fallos, a Spanish permiso B theory practice site. This is documentation of safe, public routes and endpoints only.",
    },
    servers: [{ url: base }],
    paths: {
      "/": {
        get: {
          summary: "Homepage",
          responses: {
            "200": {
              description: "OK",
              content: { "text/html": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/practice": {
        get: {
          summary: "Quick practice mode",
          responses: {
            "200": {
              description: "OK",
              content: { "text/html": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/test": {
        get: {
          summary: "30-question timed simulation",
          responses: {
            "200": {
              description: "OK",
              content: { "text/html": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/mistakes": {
        get: {
          summary: "Mistake review (saved locally in browser)",
          responses: {
            "200": {
              description: "OK",
              content: { "text/html": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/temas": {
        get: {
          summary: "Practice by topic index",
          responses: {
            "200": {
              description: "OK",
              content: { "text/html": { schema: { type: "string" } } },
            },
          },
        },
      },
      ...(JUGAR_PUBLIC_LINKS
        ? {
            "/jugar": {
              get: {
                summary: "Ruta de autoescuela game mode",
                responses: {
                  "200": {
                    description: "OK",
                    content: { "text/html": { schema: { type: "string" } } },
                  },
                },
              },
            },
          }
        : {}),
      "/guias": {
        get: {
          summary: "Guides index",
          responses: {
            "200": {
              description: "OK",
              content: { "text/html": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/permiso-b": {
        get: {
          summary: "Permiso B landing page",
          responses: {
            "200": {
              description: "OK",
              content: { "text/html": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/test-dgt": {
        get: {
          summary: "Test DGT landing page (practice positioning)",
          responses: {
            "200": {
              description: "OK",
              content: { "text/html": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/llms.txt": {
        get: {
          summary: "Short AI summary (llms.txt)",
          responses: {
            "200": {
              description: "OK",
              content: { "text/plain": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/llms-full.txt": {
        get: {
          summary: "Full AI context (llms-full.txt)",
          responses: {
            "200": {
              description: "OK",
              content: { "text/plain": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/sitemap.xml": {
        get: {
          summary: "Sitemap",
          responses: {
            "200": {
              description: "OK",
              content: { "application/xml": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/robots.txt": {
        get: {
          summary: "Robots rules",
          responses: {
            "200": {
              description: "OK",
              content: { "text/plain": { schema: { type: "string" } } },
            },
          },
        },
      },
      "/api/health": {
        get: {
          summary: "Health check",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: true,
                    properties: {
                      ok: { type: "boolean" },
                      app: { type: "string" },
                      supabaseConfigured: { type: "boolean" },
                      reportsConfigured: { type: "boolean" },
                    },
                    required: [
                      "ok",
                      "app",
                      "supabaseConfigured",
                      "reportsConfigured",
                    ],
                  },
                  examples: {
                    ok: {
                      value: {
                        ok: true,
                        app: "Cero Fallos",
                        supabaseConfigured: true,
                        reportsConfigured: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/question-reports": {
        post: {
          summary: "Submit a question report",
          description:
            "Public endpoint to report a question issue (best-effort). Do not send personal data. Notes are optional except for some reasons.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    questionId: { type: "string", maxLength: 64 },
                    reason: {
                      type: "string",
                      enum: [
                        "wrong_answer",
                        "confusing",
                        "typo",
                        "outdated",
                        "other",
                      ],
                    },
                    note: { type: "string", maxLength: 1000 },
                    sourceType: { type: "string", maxLength: 100 },
                    sourceTitle: { type: "string", maxLength: 300 },
                    pageUrl: { type: "string", maxLength: 500 },
                  },
                  required: ["questionId", "reason"],
                },
                examples: {
                  example: {
                    value: {
                      questionId: "own-batch-002-velocidad-distancias-003",
                      reason: "wrong_answer",
                      note: "Creo que la correcta es A por la señal S-28.",
                      sourceType: "practice",
                      sourceTitle: "Practicar",
                      pageUrl: `${base}/practice`,
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: false,
                    properties: { ok: { type: "boolean" } },
                    required: ["ok"],
                  },
                  examples: { ok: { value: { ok: true } } },
                },
              },
            },
            "400": {
              description: "Invalid report payload",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      ok: { type: "boolean" },
                      error: { type: "string" },
                    },
                    required: ["ok", "error"],
                  },
                  examples: {
                    invalid: { value: { ok: false, error: "invalid_report" } },
                  },
                },
              },
            },
            "429": {
              description: "Rate limited",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      ok: { type: "boolean" },
                      error: { type: "string" },
                    },
                    required: ["ok", "error"],
                  },
                  examples: {
                    rateLimited: {
                      value: { ok: false, error: "rate_limited" },
                    },
                  },
                },
              },
            },
            "503": {
              description: "Reports not configured",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      ok: { type: "boolean" },
                      error: { type: "string" },
                    },
                    required: ["ok", "error"],
                  },
                  examples: {
                    notConfigured: {
                      value: { ok: false, error: "reports_not_configured" },
                    },
                  },
                },
              },
            },
            "500": {
              description: "Server error",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      ok: { type: "boolean" },
                      error: { type: "string" },
                    },
                    required: ["ok", "error"],
                  },
                  examples: {
                    server: {
                      value: {
                        ok: false,
                        error: "could_not_save_report",
                      },
                    },
                  },
                },
              },
            },
          },
        },
        get: {
          summary: "Not supported",
          responses: {
            "405": {
              description: "Method not allowed",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      ok: { type: "boolean" },
                      error: { type: "string" },
                    },
                    required: ["ok", "error"],
                  },
                  examples: {
                    methodNotAllowed: {
                      value: { ok: false, error: "method_not_allowed" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  return new Response(JSON.stringify(spec, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=86400",
    },
  });
}

