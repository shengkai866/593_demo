import { useEffect } from 'react'
import { parseRef, RefChip, RichText } from './common.jsx'
import AskBox from './AskBox.jsx'
import NoProposals from './NoProposals.jsx'

export default function ExplanationPanel(props) {
  return props.view.proposals.length ? <Explanation {...props} /> : <NoProposals {...props} />
}

/** Understand My Code: only what the relevant code does and how the parts work together. */
function Explanation({ view, call, showRef, log, toChange, addFixGoal }) {
  const p = view.proposals[0]
  const hasFix = view.goal.goals.includes('fix')

  useEffect(() => {
    log('explanation_viewed', { proposal: p.id })
  }, [p.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const show = (r) => showRef(r, p.explanation_label)

  return (
    <div className="panel">
      <div className="panel-intro">
        Read the AI's explanation against the code on the left. Click a code reference to highlight that code.
      </div>

      <div className="explanation">
        <h3>AI explanation</h3>

        {p.code_explanation && (
          <>
            {p.code_refs?.length > 0 && (
              <div className="refers">
                <span className="refers-label">Refers to:</span>
                {p.code_refs.map((ref) => <RefChip key={ref} r={parseRef(ref)} onRef={show} />)}
              </div>
            )}
            <RichText text={p.code_explanation} onRef={show} />
          </>
        )}

        <div className="explanation-actions">
          {hasFix ? (
            <button className="btn btn-preview" onClick={() => toChange(p.id)}>Go to Fix My Code →</button>
          ) : (
            <button className="btn btn-secondary" onClick={addFixGoal}>Found a problem? Add "Fix My Code" →</button>
          )}
        </div>
      </div>

      <AskBox view={view} call={call} proposalId={p.id} showRef={showRef}
        title="Ask about this explanation"
        placeholder={p.code_refs?.[0] ? `e.g. Why does ${p.code_refs[0]} run before the rest?` : 'Ask a follow-up question…'} />
    </div>
  )
}
