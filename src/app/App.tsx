import { AnalyticsPreference } from '../components/AnalyticsPreference'
import { CodeViewer } from '../components/CodeViewer/CodeViewer'
import { ExampleSelector } from '../components/ExampleSelector/ExampleSelector'
import { ExecutionControls } from '../components/ExecutionControls/ExecutionControls'
import { MemoryVisualizer } from '../components/MemoryVisualizer/MemoryVisualizer'
import { ProgressIndicator } from '../components/ProgressIndicator/ProgressIndicator'
import { StepExplanation } from '../components/StepExplanation/StepExplanation'
import { useSimulation } from '../hooks/useSimulation'
import styles from './App.module.css'

export function App() {
  const { example, examples, select, snapshot, total, reset, previous, next } = useSimulation()
  const step = snapshot.stepIndex

  return (
    <div className={styles.page}>
      <header className={styles.brand}>
        <img src={`${import.meta.env.BASE_URL}branding/mark.svg`} width="36" height="36" alt="" />
        Let's Learn C++
        <h1>C++ Pointer Visualizer</h1>
      </header>
      <main>
        <div className={styles.lesson}>
          <div>
            <small>Lesson {examples.findIndex(item => item.id === example.id) + 1} of {examples.length}</small>
            <h2>{example.title}</h2>
          </div>
          <ExampleSelector examples={examples} selected={example.id} select={select} />
        </div>
        <p>{example.learningObjective}</p>
        <div className={styles.toolbar}>
          <ProgressIndicator step={step} total={total} />
          <ExecutionControls step={step} total={total} reset={reset} previous={previous} next={next} />
        </div>
        <div className={styles.workspace}>
          <CodeViewer lines={example.codeLines} active={snapshot.activeLineId} />
          <MemoryVisualizer snapshot={snapshot} />
        </div>
        <div className={styles.guide}>
          <StepExplanation
            snapshot={snapshot}
            total={total}
            lesson={example.title}
            lineNumber={example.codeLines.findIndex(line => line.id === snapshot.activeLineId) + 1}
          />
        </div>
        <p className={styles.notice}>Execution and memory addresses are simulated.</p>
      </main>
      <footer className={styles.privacy}><AnalyticsPreference /></footer>
    </div>
  )
}
