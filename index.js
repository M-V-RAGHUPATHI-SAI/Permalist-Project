import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "permalist",
  password: "Sai@2006",
  port: 5432,
});
db.connect();

let items = [];
currentId = 1;

app.get("/", async (req, res) => {
  const result = await db.query("SELECT * FROM items WHERE id = $1;", [currentId]);
  const Today = await db.query("SELECT day FROM days WHERE id = $1;", [currentId]);
  items = result.rows;
  res.render("index.ejs", {
    listTitle: Today.rows[0].day,
    listItems: items,
  });
});

app.post("/add", async (req, res) => {
  const item = req.body.newItem;
  const ans = await db.query("INSERT INTO items (title) VALUES ($1) RETURNING *;", [item]);
  items.push(ans.rows[0]);
  res.redirect("/");
});

app.post("/edit", async (req, res) => {
  const itemId = req.body.updatedItemId;
  const newTitle = req.body.updatedItemTitle;
  await db.query("UPDATE items SET title = $1 WHERE id = $2;", [newTitle  , itemId]);
  res.redirect("/");
});

app.post("/delete", (req, res) => {
  const itemId = req.body.deleteItemId;
  db.query("DELETE FROM items WHERE id = $1;", [itemId]);
  res.redirect("/");
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
