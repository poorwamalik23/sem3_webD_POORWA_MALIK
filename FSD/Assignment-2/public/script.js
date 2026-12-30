// State
let allBooks = [];
let activeFilter = 'all';
let pendingDeleteId = null;
let toastTimer = null;

// DOM Elements
const booksTableBody = document.getElementById('booksTableBody');
const totalBooksCount = document.getElementById('totalBooksCount');
const availableBooksCount = document.getElementById('availableBooksCount');
const checkedOutBooksCount = document.getElementById('checkedOutBooksCount');
const showingCount = document.getElementById('showingCount');
const listHeading = document.getElementById('listHeading');
const searchInput = document.getElementById('searchInput');
const navButtons = document.querySelectorAll('.nav-btn');

// Add / Edit Modal Elements
const bookModal = document.getElementById('bookModal');
const modalTitle = document.getElementById('modalTitle');
const bookForm = document.getElementById('bookForm');
const bookIdInput = document.getElementById('bookId');
const bookTitleInput = document.getElementById('bookTitle');
const bookAuthorInput = document.getElementById('bookAuthor');
const bookCategoryInput = document.getElementById('bookCategory');
const bookAvailabilityInput = document.getElementById('bookAvailability');
const formError = document.getElementById('formError');
const saveBookBtn = document.getElementById('saveBookBtn');

// Delete Modal Elements
const deleteModal = document.getElementById('deleteModal');
const deleteMessage = document.getElementById('deleteMessage');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// Toast Element
const toast = document.getElementById('toast');

// Escape HTML to prevent XSS when inserting user-provided text
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[char];
  });
}

// Show success or error notification toast
function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3500);
}

// Fetch all books from the Express backend
async function loadBooks() {
  try {
    const response = await fetch('/books');
    if (!response.ok) {
      throw new Error('Failed to load books from the server.');
    }
    allBooks = await response.json();
    updateStats();
    renderBooks();
  } catch (err) {
    booksTableBody.innerHTML =
      '<tr><td colspan="6" class="empty-state">Unable to load books. Please check that the server is running.</td></tr>';
    showToast(err.message, 'error');
  }
}

// Update summary cards
function updateStats() {
  const total = allBooks.length;
  const available = allBooks.filter((b) => b.available).length;
  const checkedOut = total - available;

  totalBooksCount.textContent = total;
  availableBooksCount.textContent = available;
  checkedOutBooksCount.textContent = checkedOut;
}

// Filter and render books into the table
function renderBooks() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = allBooks.filter((book) => {
    if (activeFilter === 'available' && !book.available) return false;
    if (activeFilter === 'checked-out' && book.available) return false;

    if (!query) return true;
    return (
      String(book.id).includes(query) ||
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.category.toLowerCase().includes(query)
    );
  });

  showingCount.textContent = `${filtered.length} shown`;

  if (filtered.length === 0) {
    const msg = query
      ? `No books match "${escapeHtml(searchInput.value.trim())}".`
      : 'No books found in this view.';
    booksTableBody.innerHTML = `<tr><td colspan="6" class="empty-state">${msg}</td></tr>`;
    return;
  }

  booksTableBody.innerHTML = filtered
    .map(
      (book) => `
      <tr>
        <td class="book-id">#${book.id}</td>
        <td class="book-title">${escapeHtml(book.title)}</td>
        <td>${escapeHtml(book.author)}</td>
        <td><span class="category-tag">${escapeHtml(book.category)}</span></td>
        <td>
          <span class="status-badge ${book.available ? 'status-available' : 'status-checked-out'}">
            ${book.available ? 'Available' : 'Checked Out'}
          </span>
        </td>
        <td class="actions-col">
          <div class="action-group">
            <button class="btn btn-sm btn-edit" type="button" data-action="edit" data-id="${book.id}">Edit</button>
            <button class="btn btn-sm btn-delete" type="button" data-action="delete" data-id="${book.id}">Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join('');
}

// Open Add Book modal
function openAddModal() {
  bookForm.reset();
  bookIdInput.value = '';
  bookAvailabilityInput.value = 'true';
  modalTitle.textContent = 'Add New Book';
  saveBookBtn.textContent = 'Add Book';
  formError.classList.add('hidden');
  bookModal.classList.remove('hidden');
  bookTitleInput.focus();
}

// Open Edit Book modal pre-filled with the selected book
function openEditModal(book) {
  bookIdInput.value = String(book.id);
  bookTitleInput.value = book.title;
  bookAuthorInput.value = book.author;
  bookCategoryInput.value = book.category;
  bookAvailabilityInput.value = String(book.available);
  modalTitle.textContent = `Edit Book #${book.id}`;
  saveBookBtn.textContent = 'Save Changes';
  formError.classList.add('hidden');
  bookModal.classList.remove('hidden');
  bookTitleInput.focus();
}

function closeBookModal() {
  bookModal.classList.add('hidden');
}

function openDeleteModal(book) {
  pendingDeleteId = book.id;
  deleteMessage.textContent = `Are you sure you want to delete "${book.title}" by ${book.author}?`;
  deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
  pendingDeleteId = null;
  deleteModal.classList.add('hidden');
}

// Submit handler for Add / Edit book form
bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.classList.add('hidden');

  const id = bookIdInput.value;
  const payload = {
    title: bookTitleInput.value.trim(),
    author: bookAuthorInput.value.trim(),
    category: bookCategoryInput.value.trim(),
    available: bookAvailabilityInput.value === 'true',
  };

  if (!payload.title || !payload.author || !payload.category) {
    formError.textContent = 'Please fill in title, author, and category.';
    formError.classList.remove('hidden');
    return;
  }

  const isEdit = Boolean(id);
  const url = isEdit ? `/books/${id}` : '/books';
  const method = isEdit ? 'PUT' : 'POST';

  saveBookBtn.disabled = true;

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Could not save the book.');
    }

    closeBookModal();
    await loadBooks();
    showToast(
      isEdit ? `Updated "${data.title}" successfully.` : `Added "${data.title}" to the library.`,
      'success'
    );
  } catch (err) {
    formError.textContent = err.message;
    formError.classList.remove('hidden');
    showToast(err.message, 'error');
  } finally {
    saveBookBtn.disabled = false;
  }
});

// Handle Delete confirmation
confirmDeleteBtn.addEventListener('click', async () => {
  if (pendingDeleteId === null) return;

  confirmDeleteBtn.disabled = true;

  try {
    const response = await fetch(`/books/${pendingDeleteId}`, {
      method: 'DELETE',
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete book.');
    }

    closeDeleteModal();
    await loadBooks();
    showToast(data.message || 'Book deleted successfully.', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    confirmDeleteBtn.disabled = false;
  }
});

// Delegate Edit and Delete clicks from the table body
booksTableBody.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);
  const book = allBooks.find((b) => b.id === id);
  if (!book) return;

  if (button.dataset.action === 'edit') {
    openEditModal(book);
  } else if (button.dataset.action === 'delete') {
    openDeleteModal(book);
  }
});

// Sidebar filter buttons
navButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    navButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;

    const titles = {
      all: 'Book Catalog',
      available: 'Available Books',
      'checked-out': 'Checked Out Books',
    };
    listHeading.textContent = titles[activeFilter] || 'Book Catalog';
    renderBooks();
  });
});

// Search input live filtering
searchInput.addEventListener('input', renderBooks);

// Modal open / close listeners
document.getElementById('openAddModalBtn').addEventListener('click', openAddModal);
document.getElementById('closeModalBtn').addEventListener('click', closeBookModal);
document.getElementById('cancelModalBtn').addEventListener('click', closeBookModal);
document.getElementById('closeDeleteModalBtn').addEventListener('click', closeDeleteModal);
document.getElementById('cancelDeleteBtn').addEventListener('click', closeDeleteModal);

// Close modals when clicking outside the dialog or pressing Escape
bookModal.addEventListener('click', (e) => {
  if (e.target === bookModal) closeBookModal();
});
deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeBookModal();
    closeDeleteModal();
  }
});

// Initial fetch on page load
loadBooks();
