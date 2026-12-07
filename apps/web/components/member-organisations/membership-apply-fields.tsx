import {
  MEMBERSHIP_LIMITS,
  type MembershipFieldErrors,
} from "@/lib/membership-schema";
import styles from "./membership-apply-form.module.css";

type CategoryOption = { value: string; name: string };

type Props = {
  categories: readonly CategoryOption[];
  defaultCategory?: string;
  fieldErrors: MembershipFieldErrors;
};

export function MembershipApplyFields({
  categories,
  defaultCategory,
  fieldErrors,
}: Props) {
  return (
    <>
      <div className={styles.field}>
        <label htmlFor="membership-category">Membership category</label>
        <select
          id="membership-category"
          name="category"
          required
          defaultValue={defaultCategory ?? ""}
          aria-invalid={Boolean(fieldErrors.category)}
        >
          <option value="" disabled>
            Select a category…
          </option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.name}
            </option>
          ))}
        </select>
        {fieldErrors.category ? (
          <p className={styles.fieldError}>{fieldErrors.category}</p>
        ) : null}
      </div>

      <div className={styles.field}>
        <label htmlFor="membership-org">Organisation name</label>
        <input
          id="membership-org"
          name="organisationName"
          required
          maxLength={MEMBERSHIP_LIMITS.organisationName.max}
          aria-invalid={Boolean(fieldErrors.organisationName)}
        />
        {fieldErrors.organisationName ? (
          <p className={styles.fieldError}>{fieldErrors.organisationName}</p>
        ) : null}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="membership-contact">Contact name</label>
          <input
            id="membership-contact"
            name="contactName"
            required
            maxLength={MEMBERSHIP_LIMITS.contactName.max}
            aria-invalid={Boolean(fieldErrors.contactName)}
          />
          {fieldErrors.contactName ? (
            <p className={styles.fieldError}>{fieldErrors.contactName}</p>
          ) : null}
        </div>
        <div className={styles.field}>
          <label htmlFor="membership-email">Email</label>
          <input
            id="membership-email"
            name="email"
            type="email"
            required
            maxLength={MEMBERSHIP_LIMITS.email.max}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email ? (
            <p className={styles.fieldError}>{fieldErrors.email}</p>
          ) : null}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="membership-phone">
          Phone <span className={styles.optional}>(optional)</span>
        </label>
        <input
          id="membership-phone"
          name="phone"
          type="tel"
          maxLength={MEMBERSHIP_LIMITS.phone.max}
          aria-invalid={Boolean(fieldErrors.phone)}
        />
        {fieldErrors.phone ? (
          <p className={styles.fieldError}>{fieldErrors.phone}</p>
        ) : null}
      </div>

      <div className={styles.field}>
        <label htmlFor="membership-message">Why do you want to join NAC?</label>
        <textarea
          id="membership-message"
          name="message"
          required
          maxLength={MEMBERSHIP_LIMITS.message.max}
          aria-invalid={Boolean(fieldErrors.message)}
        />
        {fieldErrors.message ? (
          <p className={styles.fieldError}>{fieldErrors.message}</p>
        ) : null}
      </div>
    </>
  );
}
