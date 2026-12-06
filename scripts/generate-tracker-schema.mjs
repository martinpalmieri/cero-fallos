// Emit the database's structural validator from the same Zod contract as the UI/API.
import { readFileSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { journeyStructure } from "../lib/mi-carnet/schema.ts";
const target = process.argv[2];
if (!target || !target.endsWith(".sql"))
  throw new Error(
    "Provide the CLI-generated migration path (or a local validation draft)",
  );
const schema = z.toJSONSchema(journeyStructure, { target: "draft-7" });
writeFileSync(
  target,
  readFileSync("docs/sql/private-tracker-template.sql", "utf8").replace(
    "__JOURNEY_JSON_SCHEMA__",
    JSON.stringify(schema),
  ),
);
