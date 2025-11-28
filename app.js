const express = require('express');
const app = express();
const db = require('./db');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// GET semua produk + filter harga
app.get('/produk', (req, res) => {
    const min = req.query.min;
    const max = req.query.max;

    if (min && max) {
        const sql = "SELECT * FROM produk WHERE harga BETWEEN ? AND ?";

        db.query(sql, [min, max], (err, results) => {
            if (err) {
                return res.status(500).json({
                    status: "error",
                    message: "Terjadi kesalahan pada server",
                    detail: err
                });
            }
            return res.json({
                status: "success",
                message: `Produk dengan harga antara ${min} - ${max}`,
                data: results
            });
        });

    } else {
        db.query('SELECT * FROM produk', (err, results) => {
            if (err) {
                return res.status(500).json({
                    status: "error",
                    message: "Gagal mengambil data produk"
                });
            }
            res.json({
                status: "success",
                data: results
            });
        });
    }
});

// GET produk by ID
app.get('/produk/:id', (req, res) => {
    const id = req.params.id;

    db.query('SELECT * FROM produk WHERE id_produk = ?', [id], (err, results) => {
        if (err) {
            return res.status(500).json({
                status: "error",
                message: "Terjadi kesalahan pada server"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                status: "failed",
                message: "Produk tidak ditemukan"
            });
        }

        res.json({
            status: "success",
            data: results[0]
        });
    });
});

// ✅ POST TAMBAH PRODUK (INI YANG TADI ERROR)
app.post('/produk', (req, res) => {
    const { nama_produk, jml_stock, harga } = req.body;

    if (!nama_produk || !jml_stock || !harga) {
        return res.status(400).json({
            status: "failed",
            message: "Input tidak lengkap"
        });
    }

    if (isNaN(harga)) {
        return res.status(400).json({
            status: "failed",
            message: "Harga harus angka"
        });
    }

    db.query(
        'INSERT INTO produk (nama_produk, jml_stock, harga) VALUES (?,?,?)',
        [nama_produk, jml_stock, harga],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    status: "error",
                    message: "Gagal menambahkan produk",
                    detail: err
                });
            }

            res.json({
                status: "success",
                message: "Produk berhasil ditambahkan",
                id: results.insertId
            });
        }
    );
});

// PUT update
app.put('/produk/:id', (req, res) => {
    const id = req.params.id;
    const { nama_produk, jml_stock, harga } = req.body;

    if (harga && isNaN(harga)) {
        return res.status(400).json({
            status: "failed",
            message: "Harga harus angka"
        });
    }

    db.query(
        'UPDATE produk SET nama_produk=?, jml_stock=?, harga=? WHERE id_produk=?',
        [nama_produk, jml_stock, harga, id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    status: "error",
                    message: "Gagal memperbarui produk"
                });
            }

            if (results.affectedRows === 0) {
                return res.status(404).json({
                    status: "failed",
                    message: "ID produk tidak ditemukan"
                });
            }

            res.json({
                status: "success",
                message: "Produk berhasil diperbarui"
            });
        }
    );
});

// DELETE
app.delete('/produk/:id', (req, res) => {
    const id = req.params.id;

    db.query('DELETE FROM produk WHERE id_produk=?', [id], (err, results) => {
        if (err) {
            return res.status(500).json({
                status: "error",
                message: "Gagal menghapus produk"
            });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({
                status: "failed",
                message: "ID produk tidak ditemukan"
            });
        }

        res.json({
            status: "success",
            message: "Produk berhasil dihapus"
        });
    });
});

app.listen(3000, () => console.log('Server running on port 3000'));