import styles from "../_components/inbox/detail.module.css";
import { saveMembershipNotes } from "./actions";

type Props = {
  id: string;
  adminNotes: string | null;
};

export function MembershipNotesForm({ id, adminNotes }: Props) {
  return (
    <form
      action={saveMembershipNotes.bind(null, id)}
      className={styles.card}
      style={{ marginTop: "1rem" }}
    >
      <label htmlFor="adminNotes">
        <strong>Admin notes</strong>
      </label>
      <textarea
        id="adminNotes"
        name="adminNotes"
        rows={4}
        defaultValue={adminNotes ?? ""}
        style={{ width: "100%", marginTop: "0.5rem" }}
      />
      <button type="submit" className={styles.btn} style={{ marginTop: "0.75rem" }}>
        Save notes
      </button>
    </form>
  );
}
