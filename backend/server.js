require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

/*
GET ALL BOOKS (JOIN authors)
*/
app.get("/books", (req, res) => {
  const sql = `
    SELECT 
      books.id,
      books.title,
      books.price,
      books.category,
      books.image,
      authors.name AS author
    FROM books
    JOIN authors ON books.author_id = authors.id
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

/*
SEARCH BOOKS
*/
app.get("/books/search/:keyword", (req, res) => {
  const keyword = `%${req.params.keyword}%`;

  const sql = `
    SELECT 
      books.id,
      books.title,
      books.price,
      books.category,
      books.image,
      authors.name AS author
    FROM books
    JOIN authors ON books.author_id = authors.id
    WHERE books.title LIKE ? OR authors.name LIKE ?
  `;

  db.query(sql, [keyword, keyword], (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

/*
ADD BOOK (SMART AUTHOR HANDLING)
- If author exists → reuse
- If not → create new author
*/
app.post("/books", (req, res) => {
  const { title, price, category, image, author } = req.body;

  if (!title || !price || !category || !image || !author) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // STEP 1: check if author exists
  db.query(
    "SELECT id FROM authors WHERE name = ?",
    [author],
    (err, results) => {
      if (err) return res.status(500).json(err);

      if (results.length > 0) {
        // AUTHOR EXISTS
        const author_id = results[0].id;
        insertBook(author_id);
      } else {
        // CREATE AUTHOR
        db.query(
          "INSERT INTO authors (name) VALUES (?)",
          [author],
          (err, result) => {
            if (err) return res.status(500).json(err);

            insertBook(result.insertId);
          }
        );
      }
    }
  );

  // STEP 2: insert book
  function insertBook(author_id) {
    db.query(
      `INSERT INTO books (title, price, category, image, author_id)
       VALUES (?, ?, ?, ?, ?)`,
      [title, price, category, image, author_id],
      (err) => {
        if (err) return res.status(500).json(err);

        res.json({ message: "Book Added" });
      }
    );
  }
});

/*
DELETE BOOK
*/
app.delete("/books/:id", (req, res) => {
  db.query(
    "DELETE FROM books WHERE id = ?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);

      res.json({ message: "Book Deleted" });
    }
  );
});

/*
SERVER START
*/
app.listen(3000, () => {
  console.log("Server running on port 3000");
});