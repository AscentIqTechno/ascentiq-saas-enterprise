import multer from 'multer';

const storage = multer.memoryStorage();

const imageFilter = (_req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// Documents: images + PDF + Word
const DOC_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const docFilter = (_req, file, cb) => {
  if (DOC_MIMES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only images, PDFs, and Word documents are allowed'), false);
  }
};

export const uploadSingle = (fieldName = 'file', maxSizeMb = 5) =>
  multer({
    storage,
    fileFilter: imageFilter,
    limits: { fileSize: maxSizeMb * 1024 * 1024 },
  }).single(fieldName);

export const uploadSingleDoc = (fieldName = 'file', maxSizeMb = 10) =>
  multer({
    storage,
    fileFilter: docFilter,
    limits: { fileSize: maxSizeMb * 1024 * 1024 },
  }).single(fieldName);

export default uploadSingle;
