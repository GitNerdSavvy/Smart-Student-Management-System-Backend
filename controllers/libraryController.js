const Book = require('../models/Book');
const LibraryRecord = require('../models/LibraryRecord');

const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find({});
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getMyCheckedOutBooks = async (req, res) => {
  try {
    const records = await LibraryRecord.find({ 
      user: req.user._id, 
      status: 'Checked Out' 
    }).populate('book', 'title author isbn');
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const createBook = async (req, res) => {
  try {
    const { title, author, isbn, genre, totalCopies } = req.body;
    const bookExists = await Book.findOne({ isbn });
    if (bookExists) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }

    const book = new Book({
      title,
      author,
      isbn,
      genre,
      totalCopies,
      availableCopies: totalCopies,
    });

    const createdBook = await book.save();
    res.status(201).json(createdBook);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateBook = async (req, res) => {
  try {
    const { title, author, genre, totalCopies } = req.body;
    const book = await Book.findById(req.params.id);

    if (book) {
      book.title = title || book.title;
      book.author = author || book.author;
      book.genre = genre || book.genre;
      book.totalCopies = totalCopies || book.totalCopies;

      const updatedBook = await book.save();
      res.json(updatedBook);
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (book) {
      await book.deleteOne();
      res.json({ message: 'Book removed' });
    } else {
      res.status(404).json({ message: 'Book not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  getAllBooks,
  getMyCheckedOutBooks,
  createBook,
  updateBook,
  deleteBook,
};