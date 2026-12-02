const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(404).json({ message: "Unable to register user. Username and password are required." });
  }
  if (!isValid(username)) {
    return res.status(404).json({ message: "User already exists!" });
  }
  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop (using a Promise)
public_users.get('/',function (req, res) {
  new Promise((resolve) => {
    resolve(books);
  })
    .then((bookList) => res.status(200).send(JSON.stringify(bookList, null, 4)))
    .catch((err) => res.status(500).json({ message: "Error retrieving books", error: err.message }));
});

// Get book details based on ISBN (using a Promise)
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => {
    if (books[isbn]) resolve(books[isbn]);
    else reject(new Error(`Book with ISBN ${isbn} not found`));
  })
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(404).json({ message: err.message }));
 });

// Get book details based on author (using a Promise)
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  new Promise((resolve, reject) => {
    const result = Object.keys(books)
      .filter((isbn) => books[isbn].author === author)
      .map((isbn) => ({ isbn, title: books[isbn].title, reviews: books[isbn].reviews }));
    if (result.length > 0) resolve(result);
    else reject(new Error(`No books found by author ${author}`));
  })
    .then((booksByAuthor) => res.status(200).send(JSON.stringify({ booksbyauthor: booksByAuthor }, null, 4)))
    .catch((err) => res.status(404).json({ message: err.message }));
});

// Get all books based on title (using a Promise)
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  new Promise((resolve, reject) => {
    const result = Object.keys(books)
      .filter((isbn) => books[isbn].title === title)
      .map((isbn) => ({ isbn, author: books[isbn].author, reviews: books[isbn].reviews }));
    if (result.length > 0) resolve(result);
    else reject(new Error(`No books found with title ${title}`));
  })
    .then((booksByTitle) => res.status(200).send(JSON.stringify({ booksbytitle: booksByTitle }, null, 4)))
    .catch((err) => res.status(404).json({ message: err.message }));
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
  }
  return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
});

// ---------------------------------------------------------------------------
// Tasks 10-13: retrieve books using async/await with Axios
// ---------------------------------------------------------------------------

// Task 10: Get all books using async/await with Axios
const getAllBooks = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching all books: ${error.message}`);
  }
};

// Task 11: Get book details based on ISBN using async/await with Axios
const getBookByISBN = async (isbn) => {
  try {
    const response = await axios.get(`${BASE_URL}/isbn/${isbn}`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching book with ISBN ${isbn}: ${error.message}`);
  }
};

// Task 12: Get book details based on author using async/await with Axios
const getBooksByAuthor = async (author) => {
  try {
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching books by author ${author}: ${error.message}`);
  }
};

// Task 13: Get book details based on title using async/await with Axios
const getBooksByTitle = async (title) => {
  try {
    const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
    return response.data;
  } catch (error) {
    throw new Error(`Error fetching books with title ${title}: ${error.message}`);
  }
};

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
