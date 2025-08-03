import React, { useEffect, useRef, useState } from 'react';
import 'prismjs/themes/prism-tomorrow.css';
import Editor from 'react-simple-code-editor';
import prism from 'prismjs';
import './App.css';
import Markdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import "highlight.js/styles/github-dark.css";
import axios from 'axios';

const App = () => {
  const scrollRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  const handleScroll = () => {
    if (scrollRef.current) {
      setScrolled(scrollRef.current.scrollTop > 0);
    }
  };

  useEffect(() => {
    prism.highlightAll();
  }, []);

  const [code, setCode] = useState(`sample: import express from "express";
import { Router } from "./routes/Airoutes.js";
const port = 9000;
import cors from 'cors';
const app = express()
app.use(cors())
app.use(express.json())

app.use('/ai',Router)

app.listen(port,()=>{
    console.log('listening')
})`);
  const [review, setReview] = useState(``);

  async function reviewCode() {
    const getRes = await axios.post('http://localhost:9000/ai/get-review', { code });
    setReview(getRes.data.message);
  }

  return (
    <div>
      <main className='h-screen w-screen p-1 flex gap-1 bg-gray-600 '>
        <div className='left bg-black h-full w-1/3 rounded-md relative'>


          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="thin-scrollbar h-full overflow-auto"
            style={{ border: "1px solid #ddd", borderRadius: "5px" }}
          >
            <Editor
              value={code}
              onValueChange={setCode}
              highlight={code => prism.highlight(code, prism.languages.javascript, "javascript")}
              padding={20}
              style={{
                fontFamily: '"Fira code", "Fira Mono", monospace',
                fontSize: 16,
                minHeight: '100%',
                outline: 'none',
                color: 'white',
                backgroundColor: 'black',
                whiteSpace: 'pre-wrap',
                wordWrap: 'break-word',
              }}
            />
          </div>

          <span className={`absolute right-5 top-0 text-white transition-opacity duration-300 ${scrolled ? 'opacity-0' : 'opacity-100'}`}>
            Text length: {code.length}
          </span>

          <div onClickCapture={reviewCode} className="review relative">
            <button className='absolute top-[-120px] right-[12px] bg-white text-black rounded-md p-2 font-semibold cursor-pointer select-none'>
              Review
            </button>
          </div>
        </div>

        <div
          className={`thin-scrollbar scroll-y right h-full w-2/3 text-white bg-[#343434] rounded-md p-8 text-base ${review.length > 150 ? "overflow-scroll" : ""}`}
        >
          {review.length === 0 && `👋 Welcome, Sir!
Thank you for visiting our AI Code Reviewer, proudly built by Mr. Sandesh Puma Rai.
There is currently no code prompt submitted.\n \n

🔧 To get started:
Please provide your code snippet above so our AI reviewer can analyze it for quality, performance, security, and best practices.
\n \n
📁 Explore more projects:
Feel free to check out other repositories by Mr. Sandesh Puma Rai on GitHub:
🔗 https://github.com/iamsandeshpumarai?tab=repositories
\n \n
📩 For queries or collaborations:
Contact: pumasandeshrai@gmail.com

`}
          <Markdown rehypePlugins={[rehypeHighlight]}>
            {review}
          </Markdown>
        </div>
      </main>
    </div>
  );
};

export default App;
