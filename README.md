# React Image Upload

A lightweight and reusable image upload component built with React and TypeScript.  
Supports chunked uploads, progress tracking, pause/resume, and validation.

## Features

- Chunked file upload
- Upload progress tracking
- Pause / resume support
- File validation (type & size)
- Image preview
- Concurrent uploads

## Tech Stack

- React
- TypeScript
- Axios

## Installation

```bash
npm install
npm run dev
```

## Environment

Create a `.env` file:

```bash
VITE_UPLOAD_URL=https://your-api.com/upload
```

## Usage

```tsx
const { items, addFiles, pause, resume, remove, isUploading, hasError } =
  useImageUpload(UPLOAD_URL, {
    chunkSize: 256 * 1024,
    concurrency: 3,
    chunkTimeout: 20000,
  });
```

### Options

- `chunkSize`: Size of each upload chunk in bytes
- `concurrency`: Number of files uploaded at the same time
- `chunkTimeout`: Timeout duration for each chunk request in milliseconds

## Build

```bash
npm run build
```

## Author

Yasin Yılmaz  
https://github.com/yasin-yilmaz
