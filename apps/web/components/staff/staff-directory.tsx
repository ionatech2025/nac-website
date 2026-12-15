"use client";

import { useId, useState } from "react";
import type { StaffByGroup, StaffMember } from "@/lib/staff-data";
import { StaffList } from "./staff-list";
import styles from "./staff-directory.module.css";

type TabId = "board" | "secretariat";

type Props = {
  groups: StaffByGroup;
};

const TABS: {
  id: TabId;
  label: string;
  intro: string;
  pick: (g: StaffByGroup) => StaffMember[];
}[] = [
  {
    id: "secretariat",
    label: "Secretariat",
    intro:
      "The people coordinating programmes, partnerships, and youth spaces.",
    pick: (g) => g.secretariat,
  },
  {
    id: "board",
    label: "Board members",
    intro: "Governance and strategic oversight for Network for Active Citizens.",
    pick: (g) => g.board,
  },
];

function defaultTab(available: { id: TabId }[]): TabId {
  if (available.some((tab) => tab.id === "secretariat")) return "secretariat";
  return available[0]?.id ?? "secretariat";
}

export function StaffDirectory({ groups }: Props) {
  const baseId = useId();
  const available = TABS.filter((tab) => tab.pick(groups).length > 0);
  const [active, setActive] = useState<TabId>(() => defaultTab(available));

  if (available.length === 0) {
    return (
      <StaffList
        members={[]}
        emptyTitle="No team members published yet"
        emptyMessage="Board and Secretariat profiles will appear here when published."
      />
    );
  }

  if (available.length === 1) {
    const only = available[0]!;
    const members = only.pick(groups);
    return (
      <section className={styles.section} aria-labelledby={`${baseId}-${only.id}`}>
        <header className={styles.sectionHead}>
          <h2 id={`${baseId}-${only.id}`} className={styles.sectionTitle}>
            {only.label}
          </h2>
          <p className={styles.sectionIntro}>{only.intro}</p>
        </header>
        <StaffList members={members} />
      </section>
    );
  }

  const current =
    available.find((tab) => tab.id === active) ??
    available.find((tab) => tab.id === "secretariat") ??
    available[0]!;
  const members = current.pick(groups);

  return (
    <div className={styles.directory}>
      <div className={styles.tabs} role="tablist" aria-label="Team groups">
        {available.map((tab) => {
          const selected = tab.id === current.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              className={selected ? styles.tabActive : styles.tab}
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
              <span className={styles.count}>{tab.pick(groups).length}</span>
            </button>
          );
        })}
      </div>

      <section
        className={styles.section}
        role="tabpanel"
        id={`${baseId}-panel-${current.id}`}
        aria-labelledby={`${baseId}-tab-${current.id}`}
      >
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>{current.label}</h2>
          <p className={styles.sectionIntro}>{current.intro}</p>
        </header>
        <StaffList members={members} />
      </section>
    </div>
  );
}
