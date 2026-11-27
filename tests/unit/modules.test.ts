import { describe, expect, it } from "vitest";

import { buildContent, content, GROUP_IDS, publicModules, rawContent } from "@/lib/modules";

const clone = () => structuredClone(rawContent);

describe("modul-penilaian", () => {
  it("memuat 11 aspek, 6 jenis acara, 4 role, dan 6 tema", () => {
    expect(content.rubric.aspects).toHaveLength(11);
    expect(content.eventTypes).toHaveLength(6);
    expect(content.roles).toHaveLength(4);
    expect(content.themes).toHaveLength(6);
  });

  it("memberi total bobot aspek tepat 100% untuk setiap jenis acara", () => {
    for (const eventType of content.eventTypes) {
      const weights = content.rubric.weights_by_event[eventType.id];
      const total = content.rubric.aspects.reduce((sum, a) => sum + weights[a.group] * a.weight_in_group, 0);
      expect(total).toBeCloseTo(1, 9);
    }
    expect(content.rubric.groups.map((g) => g.id)).toEqual([...GROUP_IDS]);
  });

  it("menolak bobot jenis acara yang tidak berjumlah 1", () => {
    const raw = clone();
    raw.rubric.weights_by_event.sidang.slide = 0.5;
    expect(() => buildContent(raw)).toThrow("sidang");
  });

  it("menolak bobot dalam kelompok yang tidak berjumlah 1", () => {
    const raw = clone();
    raw.rubric.aspects[0].weight_in_group = 0.9;
    expect(() => buildContent(raw)).toThrow("tanya_jawab");
  });

  it("menolak role yang tidak dikenal", () => {
    const raw = clone();
    raw.eventTypes[0].allowed_roles = ["rektor"];
    expect(() => buildContent(raw)).toThrow();
  });

  it("tidak mengirim persona atau bobot ke browser", () => {
    const sent = JSON.stringify(publicModules());
    expect(sent).not.toContain("persona");
    expect(sent).not.toContain("weights");
    expect(sent).not.toContain("role_guidance");
    expect(sent).not.toContain("guardrails");
  });

  it("menolak pasangan acara dan role tanpa arahan", () => {
    const raw = clone();
    Reflect.deleteProperty(raw.eventTypes[0].role_guidance, "dosen");
    expect(() => buildContent(raw)).toThrow("arahan dosen");
  });

  it("menolak role pemberi sanggahan tanpa cara menyanggah", () => {
    const raw = clone();
    raw.roles[0].challenge_style = null;
    expect(() => buildContent(raw)).toThrow("cara sanggahan dosen");
  });

  it("hanya mengizinkan dosen untuk sidang", () => {
    const sidang = publicModules().event_types.find((e) => e.id === "sidang");
    expect(sidang?.allowed_roles).toEqual(["dosen"]);
  });
});
