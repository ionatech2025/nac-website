import { Building2, Handshake, UsersRound } from "lucide-react";
import {
  MEMBERSHIP_CATEGORIES,
  type MembershipCategoryInfo,
} from "@repo/database";
import styles from "./membership-landing.module.css";

const CATEGORY_ICONS = {
  FULL: Building2,
  ASSOCIATE: Handshake,
  YOUTH: UsersRound,
} as const;

export function MembershipLanding() {
  return (
    <>
      <section
        id="categories"
        className={styles.section}
        aria-labelledby="categories-heading"
      >
        <div className={styles.sectionHead}>
          <p className={styles.kicker}>Categories</p>
          <h2 id="categories-heading" className={styles.sectionTitle}>
            Membership categories &amp; benefits
          </h2>
          <p className={styles.sectionLead}>
            Choose the category that fits your organisation when you apply.
          </p>
        </div>
        <ul className={styles.catGrid}>
          {MEMBERSHIP_CATEGORIES.map((cat) => (
            <CategoryCard key={cat.value} category={cat} />
          ))}
        </ul>
      </section>

      <section
        id="directory"
        className={styles.section}
        aria-labelledby="directory-heading"
      >
        <div className={styles.sectionHead}>
          <p className={styles.kicker}>Directory</p>
          <h2 id="directory-heading" className={styles.sectionTitle}>
            Member organisations
          </h2>
          <p className={styles.sectionLead}>
            Browse organisations already published in the network.
          </p>
        </div>
      </section>
    </>
  );
}

function CategoryCard({ category }: { category: MembershipCategoryInfo }) {
  const Icon = CATEGORY_ICONS[category.value];
  return (
    <li className={styles.catCard}>
      <span className={styles.iconWrap} aria-hidden>
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <h3 className={styles.catTitle}>{category.name}</h3>
      <p className={styles.catSummary}>{category.summary}</p>
      <ul className={styles.benefits}>
        {category.benefits.map((benefit) => (
          <li key={benefit}>{benefit}</li>
        ))}
      </ul>
      <a
        className={styles.catApply}
        href={`/member-organisations?category=${category.value}#become-a-member`}
      >
        Apply as {category.name}
      </a>
    </li>
  );
}
