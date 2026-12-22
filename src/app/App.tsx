import styles from './App.module.css'

export function App() {
  return (
    <div className={styles.page}>
      <header className={styles.brand}>
        <img src={`${import.meta.env.BASE_URL}branding/mark.svg`} width="40" height="40" alt="" />
        Let's Learn C++
      </header>
      <main className={styles.intro}>
        <span>Coming soon</span>
        <h1>C++ Pointer Visualizer</h1>
        <p>
          Follow a pointer from one variable to another, one line at a time.
          Execution and memory addresses will be simulated.
        </p>
      </main>
    </div>
  )
}
