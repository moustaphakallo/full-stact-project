import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

await connectDatabase();

const port = Number(process.env.PORT || 5000);

app.listen(port, () => {
  console.log(`API started on port ${port}`);
});
