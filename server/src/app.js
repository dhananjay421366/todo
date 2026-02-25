import express from 'express';
import cors from 'cors';
const app = express();

import todoRoutes from "./routes/todoRoutes.js"
import userRoutes from "./routes/userRoutes.js"
// Middlewares
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://iccst.netlify.app"
  ],
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/todos', todoRoutes);
app.use('/api/user',userRoutes );

// 404 handler (optional but good practice)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler (basic)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

export {app}