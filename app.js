
require('dotenv').config();

const express = require('express');
const conexion = require('./conexion');

const app = express();

app.use(express.json());
app.use(express.static('public'));

function validarId(id) {
    return /^[1-9]\d*$/.test(id);
}

function validarExposicion(datos) {
    const { titulo, descripcion, categoria, imagen } = datos || {};

    if (
        typeof titulo !== 'string' ||
        typeof descripcion !== 'string' ||
        typeof categoria !== 'string' ||
        !titulo.trim() ||
        !descripcion.trim() ||
        !categoria.trim()
    ) {
        return 'Título, descripción y categoría son obligatorios';
    }

    if (titulo.trim().length > 150) {
        return 'El título no puede superar los 150 caracteres';
    }

    if (categoria.trim().length > 100) {
        return 'La categoría no puede superar los 100 caracteres';
    }

    if (
        imagen !== undefined &&
        imagen !== null &&
        typeof imagen !== 'string'
    ) {
        return 'La imagen debe ser un texto válido';
    }

    if (typeof imagen === 'string' && imagen.trim().length > 255) {
        return 'La imagen no puede superar los 255 caracteres';
    }

    return null;
}

app.get('/', (req, res) => {
    res.send('Museo Interactivo funcionando correctamente');
});

app.get('/exposiciones', async (req, res) => {
    try {
        const [exposiciones] = await conexion.execute(
            'SELECT * FROM exposiciones'
        );

        res.json(exposiciones);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al consultar exposiciones'
        });
    }
});

app.get('/exposiciones/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: 'El ID debe ser un número entero positivo'
            });
        }

        const [resultado] = await conexion.execute(
            'SELECT * FROM exposiciones WHERE id = ?',
            [id]
        );

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: 'Exposición no encontrada'
            });
        }

        res.json(resultado[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al consultar exposición'
        });
    }
});

app.post('/exposiciones', async (req, res) => {
    try {
        const { titulo, descripcion, categoria, imagen } = req.body || {};

        const errorValidacion = validarExposicion(req.body);

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const [resultado] = await conexion.execute(
            `INSERT INTO exposiciones
            (titulo, descripcion, categoria, imagen)
            VALUES (?, ?, ?, ?)`,
            [
                titulo.trim(),
                descripcion.trim(),
                categoria.trim(),
                imagen?.trim() || null
            ]
        );

        res.status(201).json({
            mensaje: 'Exposición registrada correctamente',
            id: resultado.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al registrar exposición'
        });
    }
});

app.put('/exposiciones/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, descripcion, categoria, imagen } = req.body || {};

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: 'ID no válido'
            });
        }

        const errorValidacion = validarExposicion(req.body);

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const [existe] = await conexion.execute(
            'SELECT id FROM exposiciones WHERE id = ?',
            [id]
        );

        if (existe.length === 0) {
            return res.status(404).json({
                mensaje: 'Exposición no encontrada'
            });
        }

        const [resultado] = await conexion.execute(
            `UPDATE exposiciones
            SET titulo = ?, descripcion = ?, categoria = ?, imagen = ?
            WHERE id = ?`,
            [
                titulo.trim(),
                descripcion.trim(),
                categoria.trim(),
                imagen?.trim() || null,
                id
            ]
        );

        res.json({
            mensaje: 'Exposición actualizada correctamente'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al actualizar exposición'
        });
    }
});

app.delete('/exposiciones/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: 'ID no válido'
            });
        }

        const [resultado] = await conexion.execute(
            'DELETE FROM exposiciones WHERE id = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: 'Exposición no encontrada'
            });
        }

        res.json({
            mensaje: 'Exposición eliminada correctamente'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al eliminar exposición'
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor funcionando en el puerto ${PORT}`);
});
