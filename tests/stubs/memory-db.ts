// Tiruan klien Supabase di memori: cukup untuk menguji alur yang membaca dan menulis beberapa tabel.
type Row = Record<string, unknown>;
type Result = { data: unknown; error: { code?: string; message: string } | null };

const DEFAULTS: Record<string, Row> = {
  recordings: { status: "pending_upload", deleted_at: null },
  qa_turns: { status: "asked", parent_turn_id: null },
  idempotency_keys: { response_status: null, response_body: null },
};
const PRIMARY_KEYS: Record<string, string[]> = {
  idempotency_keys: ["user_id", "key"],
  deck_reviews: ["session_id"],
  presentation_analyses: ["session_id"],
};

export function memoryDb(initial: Record<string, Row[]> = {}, files: Record<string, Uint8Array<ArrayBuffer>> = {}) {
  const tables: Record<string, Row[]> = structuredClone(initial);
  const storage = new Map(Object.entries(files));
  let counter = 0;

  function from(name: string) {
    const filters: [string, unknown][] = [];
    let action: "select" | "insert" | "update" | "upsert" | "delete" = "select";
    let payload: Row[] = [];
    let order: string | null = null;

    const rows = () => (tables[name] ??= []);
    const matches = (row: Row) => filters.every(([column, value]) => row[column] === value);
    const sameKey = (a: Row, b: Row) => PRIMARY_KEYS[name]?.every((key) => a[key] === b[key]) ?? false;
    const stamp = () => new Date().toISOString();
    const create = (value: Row) => ({
      id: `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`,
      created_at: stamp(),
      updated_at: stamp(),
      ...DEFAULTS[name],
      ...value,
    });

    function run(): Result {
      if (action === "insert") {
        if (payload.some((value) => rows().some((row) => sameKey(row, value)))) {
          return { data: null, error: { code: "23505", message: "duplicate" } };
        }
        const created = payload.map(create);
        rows().push(...created);
        return { data: created, error: null };
      }
      if (action === "upsert") {
        for (const value of payload) {
          const existing = rows().find((row) => sameKey(row, value));
          if (existing) Object.assign(existing, value);
          else rows().push(create(value));
        }
        return { data: null, error: null };
      }
      const found = rows().filter(matches);
      if (action === "update") {
        for (const row of found) Object.assign(row, payload[0], { updated_at: stamp() });
      }
      if (action === "delete") tables[name] = rows().filter((row) => !matches(row));
      if (order) found.sort((a, b) => Number(a[order!]) - Number(b[order!]));
      return { data: structuredClone(found), error: null };
    }

    const write = (next: typeof action) => (values?: Row | Row[]) => {
      action = next;
      payload = values ? [values].flat() : [];
      return builder;
    };
    const builder = {
      select: () => builder,
      insert: write("insert"),
      update: write("update"),
      upsert: write("upsert"),
      delete: write("delete"),
      eq(column: string, value: unknown) {
        filters.push([column, value]);
        return builder;
      },
      order(column: string) {
        order = column;
        return builder;
      },
      maybeSingle: async () => {
        const result = run();
        return { data: (result.data as Row[] | null)?.[0] ?? null, error: result.error };
      },
      then: (resolve: (value: Result) => void) => resolve(run()),
    };
    return builder;
  }

  const db = {
    from,
    storage: {
      from: () => ({
        download: async (path: string) => {
          const bytes = storage.get(path);
          return bytes ? { data: new Blob([bytes]), error: null } : { data: null, error: { message: "not found" } };
        },
        remove: async (paths: string[]) => {
          for (const path of paths) storage.delete(path);
          return { data: [], error: null };
        },
      }),
    },
  };
  return { db, tables, storage };
}
