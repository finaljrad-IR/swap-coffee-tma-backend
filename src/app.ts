import express, {Express} from 'express';
import proofRouter from "./routes/proof";
import userRouter from "./routes/user";

const app: Express = express();

app.use(express.json());

app.use('/api', proofRouter);
app.use('/api', userRouter);
export default app;