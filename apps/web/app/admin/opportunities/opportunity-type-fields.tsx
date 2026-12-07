"use client";

import { useState } from "react";
import type { OpportunityType } from "@repo/database";
import { Field } from "../_components/form/form-fields";
import { OPPORTUNITY_TYPE_OTHER } from "./opportunity-type-constants";

type Props = {
  types: OpportunityType[];
  selectedTypeId?: string | null;
  selectedTypeSlug?: string | null;
};

export function OpportunityTypeFields({
  types,
  selectedTypeId,
  selectedTypeSlug,
}: Props) {
  const catalog = types.filter((t) => t.slug !== "other");
  const initial =
    selectedTypeSlug === "other"
      ? OPPORTUNITY_TYPE_OTHER
      : (selectedTypeId ?? "");
  const [typeId, setTypeId] = useState(initial);
  const isOther = typeId === OPPORTUNITY_TYPE_OTHER;

  return (
    <>
      <Field
        label="Type"
        full
        hint="Required. Choose Other (specify below) to create a custom type."
      >
        <select
          name="typeId"
          required
          value={typeId}
          onChange={(event) => setTypeId(event.target.value)}
        >
          <option value="" disabled>
            Select a type…
          </option>
          {catalog.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
          <option value={OPPORTUNITY_TYPE_OTHER}>Other (specify below)</option>
        </select>
      </Field>
      {isOther ? (
        <Field
          label="Custom type name"
          full
          hint="This creates a new type (or reuses one with the same name)."
        >
          <input
            name="newTypeName"
            required
            placeholder="e.g. Fellowship"
            maxLength={120}
          />
        </Field>
      ) : null}
    </>
  );
}
