import { AboutKeyFigures } from "@/components/about/about-key-figures";
import type { KeyFigureItem } from "@/lib/home-data";
import styles from "./key-figures.module.css";

type Props = {
  figures: KeyFigureItem[];
};

export function KeyFiguresStrip({ figures }: Props) {
  if (figures.length === 0) return null;

  return (
    <div className={styles.wrap}>
      <AboutKeyFigures figures={figures} className={styles.card} />
    </div>
  );
}
