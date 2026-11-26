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
    const upper: [string, string][] = [];
    const sets: [string, unknown[]][] = [];
    let action: "select" | "insert" | "update" | "upsert" | "delete" = "select";
    let payload: Row[] = [];
    let order: { column: string; ascending: boolean } | null = null;
    let limit = Infinity;

    const rows = () => (tables[name] ??= []);
    const matches = (row: Row) =>
      filters.every(([column, value]) => (row[column] ?? null) === value) &&
      sets.every(([column, values]) => values.includes(row[column])) &&
      upper.every(([column, value]) => String(row[column]) < value);
    const compare = (a: unknown, b: unknown) =>
      typeof a === "number" && typeof b === "number" ? a - b : String(a ?? "").localeCompare(String(b ?? ""));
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
      if (action === "delete") {
        tables[name] = rows().filter((row) => !matches(row));
        // Meniru cascade dari sessions: ulangan dan semua baris turunannya ikut terhapus.
        if (name === "sessions") {
          const gone = new Set(found.map((row) => row.id));
          for (const row of tables.sessions) if (gone.has(row.repeat_of as unknown)) gone.add(row.id);
          tables.sessions = tables.sessions.filter((row) => !gone.has(row.id));
          for (const key of Object.keys(tables)) tables[key] = tables[key].filter((row) => !gone.has(row.session_id));
        }
      }
      if (order) {
        const { column, ascending } = order;
        found.sort((a, b) => compare(a[column], b[column]) * (ascending ? 1 : -1));
      }
      return { data: structuredClone(found.slice(0, limit)), error: null };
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
      order(column: string, options?: { ascending?: boolean }) {
        order = { column, ascending: options?.ascending ?? true };
        return builder;
      },
      lt(column: string, value: string) {
        upper.push([column, value]);
        return builder;
      },
      in(column: string, values: unknown[]) {
        sets.push([column, values]);
        return builder;
      },
      limit(count: number) {
        limit = count;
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
    // Meniru create_session_with_quota (tanpa kuota).
    rpc: async (_name: string, args: Record<string, unknown>) => {
      const session = {
        id: `99999999-9999-4999-8999-${String(++counter).padStart(12, "0")}`,
        user_id: args.p_user_id,
        status: "draft",
        event_type_id: args.p_event_type_id,
        role_id: args.p_role_id,
        theme_id: args.p_theme_id,
        target_duration_sec: args.p_target_duration_sec,
        qa_question_target: args.p_qa_question_target,
        repeat_of: null,
        title: null,
        total_score: null,
        failed_stage: null,
        deck_override: false,
        created_at: new Date().toISOString(),
      };
      (tables.sessions ??= []).push(session);
      return { data: structuredClone(session), error: null };
    },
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
        // Meniru pengguna yang langsung mengunggah rekaman ke tautan yang diberikan.
        createSignedUploadUrl: async (path: string) => {
          storage.set(path, new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1, 2, 3, 4]));
          return { data: { signedUrl: "https://upload.example", token: "token-uji" }, error: null };
        },
      }),
    },
  };
  return { db, tables, storage };
}
