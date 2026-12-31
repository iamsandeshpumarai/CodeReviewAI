import express from "express";
import { Router } from "./routes/Airoutes.js";
const port = 9000;
import cors from 'cors';
const app = express()
app.use(cors())
app.use(express.json())

app.use('/ai',Router)


app.listen(port,()=>{
    console.log('listening on' ,port)
})