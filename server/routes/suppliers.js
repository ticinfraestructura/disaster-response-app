const express = require('express');
const router = express.Router();
const Supplier = require('../models/Supplier');
const { auth } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateId');

// GET all suppliers
router.get('/', auth, async (req, res) => {
  try {
    const { estado, tipoProveedor, busqueda, sortBy = 'razonSocial', order = 'asc' } = req.query;
    
    let query = {};
    
    if (estado) {
      query.estado = estado;
    }
    
    if (tipoProveedor) {
      query.tipoProveedor = tipoProveedor;
    }
    
    if (busqueda) {
      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { apellido: { $regex: busqueda, $options: 'i' } },
        { razonSocial: { $regex: busqueda, $options: 'i' } },
        { nit: { $regex: busqueda, $options: 'i' } },
        { nombreContacto: { $regex: busqueda, $options: 'i' } }
      ];
    }
    
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortOptions = { [sortBy]: sortOrder };
    
    const suppliers = await Supplier.find(query)
      .sort(sortOptions)
      .populate('createdBy', 'name email');
    
    res.json(suppliers);
  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({ message: 'Error al obtener proveedores', error: error.message });
  }
});

// GET single supplier
router.get('/:id', auth, validateObjectId('id'), async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id)
      .populate('createdBy', 'name email');
    
    if (!supplier) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }
    
    res.json(supplier);
  } catch (error) {
    console.error('Error al obtener proveedor:', error);
    res.status(500).json({ message: 'Error al obtener proveedor', error: error.message });
  }
});

// GET supplier statistics
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const totalProveedores = await Supplier.countDocuments();
    const activos = await Supplier.countDocuments({ estado: 'activo' });
    const inactivos = await Supplier.countDocuments({ estado: 'inactivo' });
    const suspendidos = await Supplier.countDocuments({ estado: 'suspendido' });
    
    const proveedoresPorTipo = await Supplier.aggregate([
      {
        $group: {
          _id: '$tipoProveedor',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const calificacionPromedio = await Supplier.aggregate([
      {
        $group: {
          _id: null,
          promedio: { $avg: '$calificacion' }
        }
      }
    ]);
    
    res.json({
      totalProveedores,
      activos,
      inactivos,
      suspendidos,
      proveedoresPorTipo,
      calificacionPromedio: calificacionPromedio.length > 0 ? calificacionPromedio[0].promedio : 0
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

// POST create supplier
router.post('/', auth, async (req, res) => {
  try {
    // Verificar si el NIT ya existe
    const existingSupplier = await Supplier.findOne({ nit: req.body.nit });
    if (existingSupplier) {
      return res.status(400).json({ message: 'Ya existe un proveedor con este NIT' });
    }
    
    const supplierData = {
      ...req.body,
      createdBy: req.user.id
    };
    
    const newSupplier = new Supplier(supplierData);
    const savedSupplier = await newSupplier.save();
    
    res.status(201).json(savedSupplier);
  } catch (error) {
    console.error('Error al crear proveedor:', error);
    res.status(400).json({ message: 'Error al crear proveedor', error: error.message });
  }
});

// PUT update supplier
router.put('/:id', auth, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }
    
    // Si se está cambiando el NIT, verificar que no exista
    if (req.body.nit && req.body.nit !== supplier.nit) {
      const existingSupplier = await Supplier.findOne({ nit: req.body.nit });
      if (existingSupplier) {
        return res.status(400).json({ message: 'Ya existe un proveedor con este NIT' });
      }
    }
    
    Object.assign(supplier, req.body);
    const updatedSupplier = await supplier.save();
    
    res.json(updatedSupplier);
  } catch (error) {
    console.error('Error al actualizar proveedor:', error);
    res.status(400).json({ message: 'Error al actualizar proveedor', error: error.message });
  }
});

// PATCH update supplier status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { estado } = req.body;
    
    const supplier = await Supplier.findById(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }
    
    supplier.estado = estado;
    const updatedSupplier = await supplier.save();
    
    res.json(updatedSupplier);
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(400).json({ message: 'Error al actualizar estado', error: error.message });
  }
});

// PATCH update supplier rating
router.patch('/:id/rating', auth, async (req, res) => {
  try {
    const { calificacion } = req.body;
    
    if (calificacion < 1 || calificacion > 5) {
      return res.status(400).json({ message: 'La calificación debe estar entre 1 y 5' });
    }
    
    const supplier = await Supplier.findById(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }
    
    supplier.calificacion = calificacion;
    const updatedSupplier = await supplier.save();
    
    res.json(updatedSupplier);
  } catch (error) {
    console.error('Error al actualizar calificación:', error);
    res.status(400).json({ message: 'Error al actualizar calificación', error: error.message });
  }
});

// DELETE supplier
router.delete('/:id', auth, async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }
    
    await Supplier.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Proveedor eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar proveedor:', error);
    res.status(500).json({ message: 'Error al eliminar proveedor', error: error.message });
  }
});

// GET suppliers by type
router.get('/type/:tipo', auth, async (req, res) => {
  try {
    const suppliers = await Supplier.find({ 
      tipoProveedor: req.params.tipo,
      estado: 'activo'
    }).sort({ razonSocial: 1 });
    
    res.json(suppliers);
  } catch (error) {
    console.error('Error al obtener proveedores por tipo:', error);
    res.status(500).json({ message: 'Error al obtener proveedores por tipo', error: error.message });
  }
});

module.exports = router;
