"use client";

import { useState } from "react";
import { LandingIcon } from "./LandingIcon";
import styles from "./landing.module.css";

type EventType = { id: string; label: string; allowed_roles: string[] };
const roleLabels: Record<string, string> = { dosen: "Dosen penguji", juri: "Juri lomba", profesional: "Profesional", teman_sebaya: "Teman sebaya" };

export function EventTypePicker({ eventTypes }: { eventTypes: EventType[] }) {
  const [selected, setSelected] = useState("");
  const current = eventTypes.find((event) => event.id === selected);
  return (
    <div className={styles.eventPicker}>
      <div><label htmlFor="jenis-acara" className={styles.eventLabel}>Setiap panggung, ada latihannya.</label><p>Kenali jenis acara dan penguji yang sesuai.</p></div>
      <div className={styles.eventField}>
        <div className={styles.selectWrap}>
          <select id="jenis-acara" value={selected} onChange={(event) => setSelected(event.target.value)} aria-describedby="penguji-sesuai">
            <option value="">Pilih jenis presentasimu</option>
            {eventTypes.map((event) => <option key={event.id} value={event.id}>{event.label}</option>)}
          </select>
          <LandingIcon name="chevron" size={18} />
        </div>
        <p id="penguji-sesuai" aria-live="polite" className={styles.eventHint}>{current ? `Penguji yang sesuai: ${current.allowed_roles.map((role) => roleLabels[role] ?? role).join(", ")}.` : "Dari seminar proposal hingga presentasi kelas."}</p>
      </div>
    </div>
  );
}
