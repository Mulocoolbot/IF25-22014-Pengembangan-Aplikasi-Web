import styles from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article className={styles.kartu}>
      <h2>{nama}</h2>
      <p>
        <span>{kode}</span> &middot;{" "}
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{sks} SKS</span>
      </p>
    </article>
  );
}
