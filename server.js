const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const connection = require("./db"); 

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use("/schoolImages", express.static(path.join(__dirname, "schoolImages")));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "schoolImages"); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname); 
  },
});
const upload = multer({ storage: storage });


app.get("/schools", (req, res) => {
  connection.query("SELECT * FROM schools", (err, results) => {
    if (err) {
      console.error("Error fetching schools:", err);
      res.status(500).send("Server error");
      return;
    }
    res.json(results);
  });
});

app.post("/schools", upload.single("image"), (req, res) => {
  const { name, address, city, state, contact, email_id } = req.body;
  const image = req.file ? req.file.filename : null;

  const sql = `
    INSERT INTO schools (name, address, city, state, contact, email_id, image)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  connection.query(
    sql,
    [name, address, city, state, contact, email_id, image],
    (err, result) => {
      if (err) {
        console.error("Error adding school:", err);
        res.status(500).send("Server error");
        return;
      }
      res.status(201).send({
        id: result.insertId,
        name,
        address,
        city,
        state,
        contact,
        email_id,
        image,
      });
    }
  );
});

app.put("/schools/:id", upload.single("image"), (req, res) => {
  const { id } = req.params;
  const { name, address, city, state, contact, email_id } = req.body;
  const image = req.file ? req.file.filename : req.body.image;

  const sql = `
    UPDATE schools 
    SET name=?, address=?, city=?, state=?, contact=?, email_id=?, image=?
    WHERE id=?
  `;
  connection.query(
    sql,
    [name, address, city, state, contact, email_id, image, id],
    (err) => {
      if (err) {
        console.error("Error updating school:", err);
        res.status(500).send("Server error");
        return;
      }
      res.send({ id, name, address, city, state, contact, email_id, image });
    }
  );
});

app.delete("/schools/:id", (req, res) => {
  const { id } = req.params;
  connection.query("DELETE FROM schools WHERE id=?", [id], (err) => {
    if (err) {
      console.error("Error deleting school:", err);
      res.status(500).send("Server error");
      return;
    }
    res.send({ message: "School deleted", id });
  });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000/schools");
});