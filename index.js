import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

// PostgreSQL Connection
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "book_notes",
  password: "Sai@36728", // Change this
  port: 5432,
});

db.connect();

// =========================
// HOME PAGE (READ + SORT)
// =========================
app.get("/", async (req, res) => {
  try {
    const sort = req.query.sort || "title";

    let query = "";

    if (sort === "rating") {
      query = "SELECT * FROM books ORDER BY rating DESC";
    } else if (sort === "recent") {
      query = "SELECT * FROM books ORDER BY date_read DESC";
    } else {
      query = "SELECT * FROM books ORDER BY title ASC";
    }

    const result = await db.query(query);

    res.render("index", {
      books: result.rows,
    });
  } catch (err) {
    console.log(err);
    res.send("Error loading books.");
  }
});

// =========================
// SHOW ADD PAGE
// =========================
app.get("/add", (req, res) => {
  res.render("add");
});

// =========================
// ADD BOOK (CREATE)
// =========================
app.post("/add", async (req, res) => {
  try {
    await db.query(
      `INSERT INTO books
      (title, author, isbn, rating, review, date_read)
      VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        req.body.title,
        req.body.author,
        req.body.isbn,
        req.body.rating,
        req.body.review,
        req.body.date_read,
      ]
    );

    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.send("Error adding book.");
  }
});

// =========================
// SHOW EDIT PAGE
// =========================
app.get("/edit/:id", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM books WHERE id = $1",
      [req.params.id]
    );

    res.render("edit", {
      book: result.rows[0],
    });
  } catch (err) {
    console.log(err);
    res.send("Error loading edit page.");
  }
});

// =========================
// UPDATE BOOK
// =========================
app.post("/edit/:id", async (req, res) => {
  try {
    await db.query(
      `UPDATE books
       SET
       title = $1,
       author = $2,
       isbn = $3,
       rating = $4,
       review = $5,
       date_read = $6
       WHERE id = $7`,
      [
        req.body.title,
        req.body.author,
        req.body.isbn,
        req.body.rating,
        req.body.review,
        req.body.date_read,
        req.params.id,
      ]
    );

    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.send("Error updating book.");
  }
});

// =========================
// DELETE BOOK
// =========================
app.post("/delete/:id", async (req, res) => {
  try {
    await db.query(
      "DELETE FROM books WHERE id = $1",
      [req.params.id]
    );

    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.send("Error deleting book.");
  }
});

// =========================
// START SERVER
// =========================
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});