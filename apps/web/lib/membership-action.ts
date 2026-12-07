"use server";

import { formDataToRecord } from "./submit-inquiry";
import {
  type SubmitMembershipResult,
  submitMembershipApplication,
} from "./submit-membership";

export type MembershipFormState = SubmitMembershipResult | null;

/** Server action for Become a Member (ISSUE-009 / ISSUE-013). */
export async function submitMembershipAction(
  _prev: MembershipFormState,
  formData: FormData,
): Promise<MembershipFormState> {
  return submitMembershipApplication(formDataToRecord(formData));
}
