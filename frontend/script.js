const API_URL = "http://localhost:3000/books";

/*
RUN AFTER PAGE LOAD
*/
window.onload = function () {
  loadBooks();
  loadAuthors();
};

/*
LOAD AUTHORS INTO DROPDOWN
*/
function loadAuthors() {
  fetch("http://localhost:3000/authors")
    .then(response => response.json())
    .then(data => {
      const authorSelect = document.getElementById("author");

      authorSelect.innerHTML = `<option value="">Select Author</option>`;

      data.forEach(author => {
        authorSelect.innerHTML += `
          <option value="${author.id}">
            ${author.name}
          </option>
        `;
      });
    })
    .catch(err => {
      console.error("Failed to load authors:", err);
    });
}

/*
LOAD BOOKS
*/
function loadBooks() {
  fetch(API_URL)
    .then(response => response.json())
    .then(data => {
      const bookList = document.getElementById("bookList");
      bookList.innerHTML = "";

      data.forEach(book => {
        bookList.innerHTML += `
          <div class="book-card">
            <img src="${book.image}">
            <h3>${book.title}</h3>
            <p>Author: ${book.author}</p>
            <p>Category: ${book.category}</p>
            <p>$${book.price}</p>
            <button class="delete-btn" onclick="deleteBook(${book.id})">
              Delete
            </button>
          </div>
        `;
      });
    })
    .catch(err => console.error("Failed to load books:", err));
}

/*
ADD BOOK
*/
function addBook() {
  const book = {
    title: document.getElementById("title").value,
    price: parseFloat(document.getElementById("price").value),
    category: document.getElementById("category").value,
    image: document.getElementById("image").value,

    // NOW STRING, NOT ID
    author: document.getElementById("author").value
  };

  fetch("http://localhost:3000/books", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(book)
  })
  .then(res => res.json())
  .then(() => loadBooks());
}

/*
DELETE BOOK
*/
function deleteBook(id) {
  fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  })
    .then(response => response.json())
    .then(() => {
      loadBooks();
    })
    .catch(err => console.error("Delete failed:", err));
}

/*
SEARCH BOOKS
*/
function searchBooks() {
  const keyword = document.getElementById("search").value.trim();
  const error = document.getElementById("searchError");

  // Check if search box is empty
  if (keyword === "") {
    error.textContent = "Please enter a book title or author name.";
    return;
  }

  // Clear previous error message
  error.textContent = "";

  fetch(`http://localhost:3000/books/search/${keyword}`)
    .then(response => response.json())
    .then(data => {
      const bookList = document.getElementById("bookList");
      bookList.innerHTML = "";

      if (data.length === 0) {
        bookList.innerHTML = "<p>No books found.</p>";
        return;
      }

      data.forEach(book => {
        bookList.innerHTML += `
          <div class="book-card">
            <img src="${book.image}">
            <h3>${book.title}</h3>
            <p>${book.author}</p>
            <p>$${book.price}</p>
          </div>
        `;
      });
    })
    .catch(err => {
      console.error("Search failed:", err);
      error.textContent = "Search failed. Please try again.";
    });
}