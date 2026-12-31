import {useState, useRef} from 'react'
import Editor from 'react-simple-code-editor'
import prism from 'prismjs'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-json'
import Markdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import axios from 'axios'
import './App.css'

const sample = `import express from "express";
import cors from "cors";
import { Router } from "./routes/Airoutes.js";

const app = express();
const port = 9000;

app.use(cors());
app.use(express.json());

app.use("/ai", Router);

app.listen(port, () => {
  console.log("Listening on port " + port);
});`

const icons = {
  code: 'M7 6 1 12l6 6M17 6l6 6-6 6M14 3l-4 18',
  copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  spark: 'M10 3Q10 12 1 13Q10 14 10 23Q11 14 19 13Q11 12 10 3ZM19 1v7m-3.5-3.5h7',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  moon: 'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
  alert: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v6m0 4v-.3',
  link: 'M6 18 18 6M7 6h11v11',
}
function Icon({name}) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg>
}

function Copy({value, label}) {
  const [notice, setNotice] = useState('')
  const timer = useRef()
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setNotice('Copied')
    } catch {
      setNotice('Copy failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setNotice(''), 2200)
  }
  return <button onClick={copy} disabled={!value} aria-label={label} title={label}>
    <Icon name="copy"/><span role="status">{notice}</span>
  </button>
}

function extractText(node) {
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (typeof node === 'string') return node
  return node?.props ? extractText(node.props.children) : ''
}

function Block({children}) {
  const language = children.props?.className?.match(/language-([\w+#-]+)/)?.[1]
  return <div className="block"><div>{language || 'Code'}
    <Copy value={extractText(children)} label="Copy code block"/>
  </div><pre>{children}</pre></div>
}

function Illustration() {
  return <div className="art" aria-hidden="true">
    <svg width="112" height="104" viewBox="0 0 112 104" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="23" y="14" width="60" height="76" rx="9" transform="rotate(-12 53 52)" fill="var(--panel)" opacity=".45"/>
      <rect x="29" y="12" width="60" height="76" rx="9" fill="var(--panel)"/>
      <path d="M49 27l-7 6 7 6m15-12 7 6-7 6m-5-14-5 16M42 53h33M42 62h20M42 71h13"/>
      <circle cx="83" cy="75" r="17" fill="var(--panel)" strokeWidth="3"/>
      <path d="m96 88 10 10" strokeWidth="5"/><path d="m76 75 5 5 9-10M9 11v10M4 16h10m85 14v8m-4-4h8"/>
    </svg>
  </div>
}

function failure(err) {
  const status = err.response?.status
  const message = err.response?.data?.message
  if (err.code === 'ECONNABORTED') return 'The review timed out. Try a smaller snippet.'
  if (!status) return 'Cannot reach the review server. Check your connection and make sure the backend is running.'
  if (status === 413) return 'This snippet is too large. Try reviewing a smaller section.'
  return typeof message === 'string' && message.trim() ? message : 'Review failed (HTTP ' + status + '). Please try again.'
}

const languages = ['JavaScript','TypeScript','Python','JSON','CSS','Markup','Plain']
export default function App() {
  const [code, setCode] = useState(sample)
  const [language, setLanguage] = useState('JavaScript')
  const [light, setLight] = useState(false)
  const [review, setReview] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const output = useRef()
  const lines = code.split('\n').length

  function edit(value) {
    setCode(value)
    setError('')
    setReview('')
  }

  async function run() {
    if (loading) return
    setReview('')
    setError('')
    output.current.scrollTop = 0
    output.current.scrollIntoView({block:'nearest'})
    if (!code.trim()) return setError('Enter some code in the editor before starting a review.')
    setLoading(true)
    try {
      const {data} = await axios.post(import.meta.env.VITE_REVIEW_URL || 'http://localhost:9000/ai/get-review', {code}, {timeout: 90000})
      if (typeof data?.message !== 'string' || !data.message.trim()) {
        setError('The service returned an empty review. Please try again.')
      } else setReview(data.message)
    } catch (err) {
      setError(failure(err))
    } finally {
      setLoading(false)
    }
  }

  return <div className={light ? 'app light' : 'app'} onKeyDown={e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      run()
    }
  }}>
    <header><nav>
      <strong><i><Icon name="code"/></i>CodeReview <b>AI</b></strong>
      <a href="https://github.com/iamsandeshpumarai?tab=repositories">GitHub <Icon name="link"/></a>
      <button aria-label={light ? 'Use dark theme' : 'Use light theme'} onClick={() => setLight(!light)}><Icon name={light ? 'moon' : 'sun'}/></button>
    </nav></header>
    <main>
      <div className="intro">
        <div><h1>Code review</h1><p>Get AI feedback on bugs, security, and code quality.</p></div>
        <button className="primary" onClick={run} disabled={loading} aria-keyshortcuts="Control+Enter Meta+Enter">
          {loading ? <span className="spinner"/> : <Icon name="spark"/>}
          {loading ? 'Reviewing…' : 'Review code'}<kbd>{/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} ↵</kbd>
        </button>
      </div>
      <div className="workspace">
        <section>
          <div className="bar">
            <h2><Icon name="code"/><label htmlFor="source">Code editor</label></h2>
            <select aria-label="Highlight language" value={language} onChange={e => setLanguage(e.target.value)}>
              {languages.map(l => <option key={l}>{l}</option>)}
            </select>
            <Copy value={code} label="Copy source"/>
            <button title="Clear editor" aria-label="Clear editor" disabled={loading || !code} onClick={() => edit('')}><Icon name="trash"/></button>
          </div>
          <div className="editor">
            <div aria-hidden="true" className="numbers">{Array.from({length:lines},(_,i)=>i+1).join('\n')}</div>
            <Editor textareaId="source" ignoreTabKey readOnly={loading} value={code} onValueChange={edit}
              placeholder="Paste your code here…" padding={18}
              highlight={text => prism.highlight(text, prism.languages[language.toLowerCase()], language.toLowerCase())}/>
          </div>
          <div className="info">{lines} {lines === 1 ? 'line' : 'lines'} · {code.length} characters
            <button disabled={loading || code === sample} onClick={() => {edit(sample); setLanguage('JavaScript')}}>Load sample</button>
          </div>
        </section>
        <section>
          <div className="bar"><h2><Icon name="spark"/>AI review</h2>
            <span className="badge" role="status">{loading ? 'Reviewing' : error ? 'Failed' : review ? 'Complete' : 'Idle'}</span>
            {review && <Copy label="Copy review" value={review}/>}
          </div>
          <div className="result" ref={output} tabIndex={0} role="region" aria-label="Review results" aria-busy={loading}>
            {review ? <article><Markdown rehypePlugins={[rehypeHighlight]} components={{pre:Block,img:()=>null}}>{review}</Markdown></article> :
              <div className="empty">
                {error ? <div role="alert"><Icon name="alert"/><h3>Review failed</h3><p>{error}</p>
                  {code.trim() && <button onClick={run}>Try again</button>}</div> :
                  <><Illustration/><h3>{loading ? 'Reviewing your code…' : 'Ready to review'}</h3>
                    <p>{loading ? 'Checking for issues and preparing suggestions.' : 'Click “Review code” to see findings and suggested fixes here.'}</p></>}
              </div>}
          </div>
        </section>
      </div>
      <footer>Built by <a href="mailto:pumasandeshrai@gmail.com">Sandesh Puma Rai</a></footer>
    </main>
  </div>
}

