import styles from "./SkeletonCard.module.scss";

function SkeletonCard() {
  return (
    <article className={styles.skeleton}>
      <div className={styles.skeletonImage}></div>
      <div className={styles.skeletonBody}>
        <div className={styles.skeletonPills}>
          <div className={styles.skeletonPill}></div>
          <div className={styles.skeletonPill}></div>
        </div>
        <div className={styles.skeletonTitle}></div>
        <div className={styles.skeletonText}></div>
        <div className={styles.skeletonText} style={{ width: "70%" }}></div>
        <div className={styles.skeletonPrice}></div>
        <div className={styles.skeletonStock}></div>
      </div>
    </article>
  );
}

export default SkeletonCard;
