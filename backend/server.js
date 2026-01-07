import cors from 'cors';
import { config } from 'dotenv';
import express from 'express';
import path from 'path';
import connectDb from './config/db.js';
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
config();
const app = express();
const PORT = process.env.PORT || 3001;

//middlewares

app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

//Routes

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
// app.use('/api/report', reportRoutes);



// start server and connect to db

connectDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running at PORT: ${PORT}`);
    })
});


// handle uncaught promises

process.on('uncaughtException', (err) => {
    console.error("error occured: ", err);
})
