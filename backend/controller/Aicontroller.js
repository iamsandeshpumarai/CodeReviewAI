import { main } from "../Ai/ai.service.js";


export const resRoute = async(req,res)=>{
let prompt = req.body.code;

if(!prompt || prompt.length== 0){
    return res.status(200).json({message:`👋 Welcome, Sir!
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

`})
}
try {
  const response = await main(prompt)
  return res.status(200).json({ message: response })
} catch (error) {
  const limited = error?.status === 429
  return res.status(limited ? 429 : 502).json({
    message: limited ? "Review limit reached. Try again later." : "The AI service could not complete the review. Please try again."
  })
}
}
