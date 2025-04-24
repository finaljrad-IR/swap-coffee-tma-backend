import app from './app';
import bot from "./tg_bot";

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    await bot.launch();
    console.log(`Server is running on port ${PORT}`);
});

