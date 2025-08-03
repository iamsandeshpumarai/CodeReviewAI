import express from 'express'
import { resRoute } from '../controller/Aicontroller.js'
export const Router = express.Router()

Router.post('/get-review',resRoute)