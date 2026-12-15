import { EmptyState } from "@/components/content-states";
import type { StaffMember } from "@/lib/staff-data";
import { StaffMemberCard } from "./staff-member";
import styles from "./staff-list.module.css";

type Props = {
  members: StaffMember[];
  emptyTitle?: string;
  emptyMessage?: string;
};

export function StaffList({
  members,
  emptyTitle = "No staff published yet",
  emptyMessage = "The directory will appear here when team members are published.",
}: Props) {
  if (members.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <ul className={styles.list}>
      {members.map((member) => (
        <StaffMemberCard key={member.id} member={member} />
      ))}
    </ul>
  );
}
