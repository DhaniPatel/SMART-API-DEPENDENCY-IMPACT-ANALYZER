import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDirectory = "uploads";

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory);
}

const storage = multer.diskStorage({

  destination(request, file, callback) {

    callback(null, uploadDirectory);

  },

  filename(request, file, callback) {

    const extension = path.extname(file.originalname);

    const filename =
      Date.now() + "-" + Math.round(Math.random() * 1e9) + extension;

    callback(null, filename);

  },

});

export const upload = multer({

  storage,

  fileFilter(request, file, callback) {

    if (path.extname(file.originalname) !== ".zip") {
      return callback(new Error("Only ZIP files are allowed."));
    }

    callback(null, true);

  },

});