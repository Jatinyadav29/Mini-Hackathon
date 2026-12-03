import { createReadStream } from "node:fs";

export type CsvRecord = Record<string, string>;

/**
 * Streams an RFC 4180 CSV (quoted fields, `""` escapes, newlines inside quotes, CRLF or LF)
 * and yields one object per row keyed by the header row. Reads in chunks, so a 100 MB+ export
 * never sits in memory. Rows shorter than the header get "" for the missing columns.
 */
export async function* readCsv(chunks: AsyncIterable<string | Buffer>): AsyncGenerator<CsvRecord> {
  let header: string[] | undefined;
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let quotePending = false; // saw a `"` inside quotes: either an escape (`""`) or the closing quote
  let skipLf = false; // last char was a CR that ended a row

  const endRow = (): CsvRecord | undefined => {
    row.push(field);
    field = "";
    const values = row;
    row = [];
    if (values.length === 1 && values[0] === "") return undefined; // blank line
    if (!header) {
      header = values.map((name, i) => (i === 0 ? name.replace(/^\uFEFF/, "") : name).trim());
      return undefined;
    }
    return Object.fromEntries(header.map((name, i) => [name, values[i] ?? ""]));
  };

  for await (const chunk of chunks) {
    const text = typeof chunk === "string" ? chunk : chunk.toString("utf8");
    for (const char of text) {
      if (skipLf) {
        skipLf = false;
        if (char === "\n") continue;
      }
      if (inQuotes) {
        if (quotePending) {
          quotePending = false;
          if (char === '"') {
            field += '"';
            continue;
          }
          inQuotes = false; // that was the closing quote; handle `char` as unquoted below
        } else if (char === '"') {
          quotePending = true;
          continue;
        } else {
          field += char;
          continue;
        }
      }
      if (char === '"' && field === "") inQuotes = true;
      else if (char === ",") {
        row.push(field);
        field = "";
      } else if (char === "\n" || char === "\r") {
        skipLf = char === "\r";
        const record = endRow();
        if (record) yield record;
      } else field += char;
    }
  }

  if (inQuotes && !quotePending) throw new Error("CSV ended inside a quoted field");
  if (field !== "" || row.length > 0) {
    const record = endRow();
    if (record) yield record;
  }
}

export function readCsvFile(path: string): AsyncGenerator<CsvRecord> {
  // `encoding` makes the stream yield strings, so multi-byte chars split across chunks stay whole.
  return readCsv(createReadStream(path, { encoding: "utf8" }));
}
