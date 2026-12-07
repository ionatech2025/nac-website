"use client";

import { useActionState, useMemo, useState, type FormEvent } from "react";
import {
  submitMembershipAction,
  type MembershipFormState,
} from "@/lib/membership-action";
import {
  MEMBERSHIP_HONEYPOT_FIELD,
  membershipApplicationSchema,
  membershipFieldErrors,
  type MembershipFieldErrors,
} from "@/lib/membership-schema";
import { MembershipApplyFields } from "./membership-apply-fields";
import styles from "./membership-apply-form.module.css";

const initial: MembershipFormState = null;

type Props = {
  categories: readonly { value: string; name: string }[];
  defaultCategory?: string;
  compact?: boolean;
};

export function MembershipApplyForm({
  categories,
  defaultCategory,
  compact = false,
}: Props) {
  const [state, action, pending] = useActionState(
    submitMembershipAction,
    initial,
  );
  const [clientErrors, setClientErrors] = useState<MembershipFieldErrors>({});

  const fieldErrors = useMemo(() => {
    if (state && !state.ok && state.error === "validation") {
      return state.fieldErrors;
    }
    return clientErrors;
  }, [state, clientErrors]);

  const banner = useMemo(() => {
    if (!state) return null;
    if (state.ok) {
      return {
        tone: "success" as const,
        message:
          "Thank you — your membership application was received. NAC will review it and follow up by email.",
      };
    }
    if (state.error === "rate-limited") {
      return {
        tone: "error" as const,
        message: `Too many submissions. Please try again in about ${state.retryAfterSeconds} seconds.`,
      };
    }
    if (state.error === "server") {
      return {
        tone: "error" as const,
        message: "Something went wrong. Please try again.",
      };
    }
    return {
      tone: "error" as const,
      message: "Please correct the highlighted fields and try again.",
    };
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const parsed = membershipApplicationSchema.safeParse({
      ...data,
      phone:
        typeof data.phone === "string" && data.phone.trim() === ""
          ? undefined
          : data.phone,
    });
    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(membershipFieldErrors(parsed.error));
      return;
    }
    setClientErrors({});
  }

  const shell = compact
    ? `${styles.form} ${styles.formElevated} ${styles.formCompact}`
    : `${styles.form} ${styles.formElevated}`;

  if (state?.ok) {
    return (
      <div className={`${styles.success} ${styles.formElevated}`} role="status">
        <h2 className={styles.heading}>Application received</h2>
        <p>{banner?.message}</p>
      </div>
    );
  }

  return (
    <form
      id="become-a-member"
      className={shell}
      action={action}
      onSubmit={onSubmit}
      noValidate
    >
      <h2 className={styles.heading}>Become a Member</h2>
      <p className={styles.lead}>
        Staff review applications — membership is not automatic.
      </p>

      {banner ? (
        <p
          className={
            banner.tone === "error" ? styles.errorBanner : styles.successBanner
          }
          role="alert"
        >
          {banner.message}
        </p>
      ) : null}

      <label className={styles.honeypot} htmlFor="membership-website">
        Website
        <input
          id="membership-website"
          name={MEMBERSHIP_HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </label>

      <MembershipApplyFields
        categories={categories}
        defaultCategory={defaultCategory}
        fieldErrors={fieldErrors}
      />

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Sending…" : "Submit application"}
      </button>
    </form>
  );
}
