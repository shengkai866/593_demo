import { useEffect, useRef, useState } from 'react'
import { PyLine, refLabel } from './common.jsx'

const LINE_HEIGHT = 21 // px; keep in sync with .ide-ln / .ide-hl-line / .ide-textarea line-height in styles.css
const SAVE_DELAY = 600 // ms of no typing before an edit autosaves

/**
 * An editable, IDE-like code pane: a line-numbered, syntax-highlighted textarea per file.
 * Edits autosave (debounced) via onEdit(file, text), on top of whatever the AI's suggested
 * change applied. Uploaded learning materials appear as extra, read-only tabs
 * (activeFile = "doc:<name>"). focus = {file, start, end, label}: scrolled into view and
 * highlighted.
 *
 * The gutter, the syntax-highlighted backdrop, and the (text-transparent) textarea the user
 * actually types into never scroll independently of each other: only the outer .ide-pane
 * scrolls, and every line is a plain block of a fixed, known height. That keeps the line
 * numbers lined up with the code no matter what is clicked or typed; an earlier version synced
 * two separate scroll positions by hand and could drift out of alignment.
 */
export default function CodeViewer({ files, fileOrder, docs = [], activeFile, setActiveFile, focus, modified, stateLabel, onClearFocus, onEdit }) {
  const isDoc = activeFile?.startsWith('doc:')
  const doc = isDoc ? docs.find((d) => `doc:${d.name}` === activeFile) : null
  const savedText = isDoc ? '' : (files[activeFile] || '')

  const [draft, setDraft] = useState(savedText)
  const lineRefs = useRef({})
  const saveTimer = useRef(null)
  const pending = useRef(null) // { file, text } not yet sent to the server

  const flush = () => {
    clearTimeout(saveTimer.current)
    if (pending.current) {
      const { file, text } = pending.current
      pending.current = null
      onEdit(file, text)
    }
  }

  // Switching files: flush any unsaved edit on the file we're leaving, then load the new one.
  useEffect(() => {
    setDraft(savedText)
    return () => flush()
  }, [activeFile]) // eslint-disable-line react-hooks/exhaustive-deps

  // The server's text changed from outside this pane (an AI change applied/undone, or the
  // autosave above landed) while we're not mid-edit: pick it up.
  useEffect(() => {
    if (!pending.current) setDraft(savedText)
  }, [savedText]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (focus && focus.file === activeFile) {
      lineRefs.current[focus.start]?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [focus, activeFile])

  const onChange = (e) => {
    const text = e.target.value
    setDraft(text)
    pending.current = { file: activeFile, text }
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(flush, SAVE_DELAY)
  }

  const lines = (isDoc ? '' : draft).replace(/\n$/, '').split('\n')
  const mod = new Set(modified?.[activeFile] || [])
  const inFocus = (n) => focus && focus.file === activeFile && n >= focus.start && n <= focus.end

  return (
    <div className="code-viewer">
      <div className="file-tabs">
        {fileOrder.map((f) => (
          <button key={f} className={`file-tab ${f === activeFile ? 'active' : ''}`}
            onClick={() => { flush(); setActiveFile(f) }}>
            {f}
            {modified?.[f]?.length > 0 && <span className="dot" title="Changed from your original code" />}
            {focus?.file === f && f !== activeFile && <span className="dot dot-focus" title="Referenced code is in this file" />}
          </button>
        ))}
        {docs.map((d) => (
          <button key={d.name} className={`file-tab doc-tab ${`doc:${d.name}` === activeFile ? 'active' : ''}`}
            onClick={() => { flush(); setActiveFile(`doc:${d.name}`) }} title="Learning material">
            📄 {d.name}
          </button>
        ))}
      </div>

      {doc ? (
        <>
          <div className="focus-bar doc-bar"><span>Learning material (read-only)</span></div>
          <div className="doc-body">{doc.text}</div>
        </>
      ) : (
        <>
          {focus && (
            <div className="focus-bar">
              <span>
                Showing <b>{refLabel(focus)}</b>
                {focus.label && <> · referenced by <b>{focus.label}</b></>}
              </span>
              <button className="btn-link small" onClick={onClearFocus}>Clear highlight</button>
            </div>
          )}
          <div className="ide-pane">
            <div className="ide-rows" style={{ height: lines.length * LINE_HEIGHT }}>
              <div className="ide-gutter">
                {lines.map((_, i) => {
                  const n = i + 1
                  return (
                    <div key={n} ref={(el) => (lineRefs.current[n] = el)}
                      className={`ide-ln ${mod.has(n) ? 'modified' : ''} ${inFocus(n) ? 'hl' : ''}`}>{n}</div>
                  )
                })}
              </div>
              <div className="ide-code">
                <div className="ide-highlight" aria-hidden="true">
                  {lines.map((l, i) => (
                    <div key={i + 1} className={`ide-hl-line ${inFocus(i + 1) ? 'hl' : ''}`}><PyLine text={l} /></div>
                  ))}
                </div>
                <textarea className="ide-textarea" value={draft} spellCheck={false} wrap="off"
                  onChange={onChange} />
              </div>
            </div>
          </div>
        </>
      )}
      <div className="code-state">
        <span className="muted small">Code state:</span> <b className="small">{stateLabel}</b>
        <span className="muted small">· You can edit the code directly here; edits save automatically.</span>
        {Object.values(modified || {}).some((a) => a.length) && (
          <span className="legend small"><span className="legend-mod" /> changed line</span>
        )}
      </div>
    </div>
  )
}
