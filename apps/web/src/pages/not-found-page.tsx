import { Link } from 'react-router-dom';
import styles from './not-found-page.module.css';

export function NotFoundPage() {
  return (
    <main className={styles.wrap}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>这个页面还没有被朗读过</h1>
      <Link className={styles.link} to="/">
        回到首页
      </Link>
    </main>
  );
}
