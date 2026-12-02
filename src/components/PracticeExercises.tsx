import { CODING_EXERCISES, type CodingExercise } from "@/lib/exercises"

interface PracticeExercisesProps {
  selectedId?: string
  onSelect: (exercise: CodingExercise) => void
}

export function PracticeExercises({ selectedId, onSelect }: PracticeExercisesProps) {
  return (
    <section className="site-width practice-section" id="practice" aria-labelledby="practice-title" tabIndex={-1}>
      <div className="practice-heading">
        <h2 id="practice-title">Pick a problem to work through</h2>
        <p>Try a solution first. If you get stuck, send what you have and use the feedback to decide what to try next.</p>
      </div>
      <ul className="practice-grid">
        {CODING_EXERCISES.map((exercise) => (
          <li key={exercise.id} className="practice-card">
            <p className="practice-topic">{exercise.topic}</p>
            <h3>{exercise.title}</h3>
            <p className="practice-task">{exercise.task}</p>
            <a className="text-action" href="#workspace"
              aria-label={"Open exercise, " + exercise.title}
              aria-current={selectedId === exercise.id || undefined}
              onClick={() => onSelect(exercise)}>
              Open exercise
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

interface ExerciseBriefProps {
  exercise: CodingExercise
  showStarterAction: boolean
  onLoadStarter: () => void
  onLeave: () => void
}

export function ExerciseBrief({ exercise, showStarterAction, onLoadStarter, onLeave }: ExerciseBriefProps) {
  return (
    <section className="site-width exercise-brief" aria-labelledby="active-exercise-title">
      <div>
        <p className="practice-topic">Current exercise</p>
        <h3 id="active-exercise-title">{exercise.title}</h3>
        <p>{exercise.task}</p>
        <p className="exercise-tip">{exercise.tip}</p>
      </div>
      <div className="exercise-examples">
        <h4>Inputs to try</h4>
        <ul>
          {exercise.cases.map(({ call, expected }) => (
            <li key={call}><code>{call}</code> returns <code>{expected}</code></li>
          ))}
        </ul>
        <div className="exercise-actions">
          {showStarterAction && (
            <button type="button" className="text-action" onClick={onLoadStarter} title="Replace the editor contents with the JavaScript starter">
              Load JS starter
            </button>
          )}
          <button type="button" className="text-action" onClick={onLeave}>Leave exercise</button>
        </div>
      </div>
    </section>
  )
}
