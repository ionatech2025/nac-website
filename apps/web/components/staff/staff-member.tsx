import Image from "next/image";
import { RichText } from "@/lib/rich-text-view";
import {
  staffInitials,
  staffPhotoSrc,
  type StaffMember as StaffMemberType,
} from "@/lib/staff-data";
import styles from "./staff-member.module.css";

type Props = {
  member: StaffMemberType;
};

function Avatar({
  member,
  className,
  photoClassName,
  initialsClassName,
  size = 160,
}: {
  member: StaffMemberType;
  className?: string;
  photoClassName?: string;
  initialsClassName?: string;
  size?: number;
}) {
  const photoSrc = staffPhotoSrc(member.photo);
  const alt = member.photo?.altText?.trim() || member.name;

  return (
    <div className={className} aria-hidden={photoSrc ? undefined : true}>
      {photoSrc ? (
        <Image
          src={photoSrc}
          alt={alt}
          width={member.photo?.width ?? size}
          height={member.photo?.height ?? size}
          className={photoClassName}
          sizes={`${size}px`}
        />
      ) : (
        <span className={initialsClassName}>{staffInitials(member.name)}</span>
      )}
    </div>
  );
}

export function StaffMemberCard({ member }: Props) {
  const bio = member.biography?.trim() ?? "";
  const interactive = Boolean(bio);

  return (
    <li
      className={interactive ? styles.itemInteractive : styles.item}
      tabIndex={interactive ? 0 : undefined}
    >
      <div className={styles.tile}>
        <Avatar
          member={member}
          className={styles.media}
          photoClassName={styles.photo}
          initialsClassName={styles.initials}
        />
        <div className={styles.copy}>
          <h2 className={styles.name}>{member.name}</h2>
          <p className={styles.role}>{member.roleTitle}</p>
          {interactive ? (
            <p className={styles.hint}>Hover or focus for bio</p>
          ) : null}
        </div>
      </div>

      {interactive ? (
        <div className={styles.popup}>
          <div className={styles.popupIdentity}>
            <Avatar
              member={member}
              className={styles.popupMedia}
              photoClassName={styles.photo}
              initialsClassName={styles.popupInitials}
              size={220}
            />
            <h3 className={styles.popupName}>{member.name}</h3>
            <p className={styles.popupRole}>{member.roleTitle}</p>
          </div>
          <div className={styles.popupBio}>
            <p className={styles.popupLabel}>About</p>
            <RichText text={bio} className={styles.bio} />
          </div>
        </div>
      ) : null}
    </li>
  );
}
