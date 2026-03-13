const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const {
  getUserById,
  getMyProfile,
  updateProfile,
  changePassword,
  searchUsers,
} = require('../controllers/userController');

// Multer setup for profile image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/profileImages'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `profile-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

// GET /api/users/search
router.get('/search', protect, searchUsers);

// GET /api/users/me
router.get('/me', protect, getMyProfile);

// GET /api/users/:id
router.get('/:id', getUserById);

// PUT /api/users/update
router.put('/update', protect, upload.single('profileImage'), updateProfile);

// PUT /api/users/change-password
router.put('/change-password', protect, changePassword);

module.exports = router;
