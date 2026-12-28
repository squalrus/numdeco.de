import { CheckIcon, CrossIcon } from '../shell/icons'

/** The badge that says whether the last answer was right. */
export function Verdict({ correct, children }: { correct: boolean; children: string }) {
  return (
    <span className={correct ? 'verdict right' : 'verdict wrong'}>
      {correct ? <CheckIcon /> : <CrossIcon />}
      <span>{children}</span>
    </span>
  )
}
