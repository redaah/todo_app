import styles from './lanes-app.module.css'

export function LanesApp() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Lanes</h1>
        <p className={styles.tagline}>A kanban board that lives in your browser.</p>
      </header>
    </main>
  )
}
