const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');
const { auth } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateId');

// GET all inventory items
router.get('/', auth, async (req, res) => {
  try {
    const { categoria, estado, busqueda, sortBy = 'nombre', order = 'asc' } = req.query;
    
    let query = {};
    
    if (categoria) {
      query.categoria = categoria;
    }
    
    if (estado) {
      query.estado = estado;
    }
    
    if (busqueda) {
      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { proveedor: { $regex: busqueda, $options: 'i' } },
        { descripcion: { $regex: busqueda, $options: 'i' } }
      ];
    }
    
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortOptions = { [sortBy]: sortOrder };
    
    const items = await Inventory.find(query)
      .sort(sortOptions)
      .populate('createdBy', 'name email');
    
    res.json(items);
  } catch (error) {
    console.error('Error al obtener inventario:', error);
    res.status(500).json({ message: 'Error al obtener inventario', error: error.message });
  }
});

// GET single inventory item
router.get('/:id', auth, validateObjectId('id'), async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id)
      .populate('createdBy', 'name email');
    
    if (!item) {
      return res.status(404).json({ message: 'Item no encontrado' });
    }
    
    res.json(item);
  } catch (error) {
    console.error('Error al obtener item:', error);
    res.status(500).json({ message: 'Error al obtener item', error: error.message });
  }
});

// GET inventory statistics
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const totalItems = await Inventory.countDocuments();
    const bajoStock = await Inventory.countDocuments({ estado: 'bajo_stock' });
    const agotados = await Inventory.countDocuments({ estado: 'agotado' });
    const perecederos = await Inventory.countDocuments({ esPerecedero: true });
    
    const itemsPorCategoria = await Inventory.aggregate([
      {
        $group: {
          _id: '$categoria',
          count: { $sum: 1 },
          totalCantidad: { $sum: '$cantidadDisponible' }
        }
      }
    ]);
    
    const valorTotal = await Inventory.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: { $multiply: ['$cantidadDisponible', '$costoUnitario'] } }
        }
      }
    ]);
    
    res.json({
      totalItems,
      bajoStock,
      agotados,
      perecederos,
      itemsPorCategoria,
      valorTotal: valorTotal.length > 0 ? valorTotal[0].total : 0
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

// POST create inventory item
router.post('/', auth, async (req, res) => {
  try {
    const itemData = {
      ...req.body,
      createdBy: req.user.id
    };
    
    const newItem = new Inventory(itemData);
    const savedItem = await newItem.save();
    
    res.status(201).json(savedItem);
  } catch (error) {
    console.error('Error al crear item:', error);
    res.status(400).json({ message: 'Error al crear item', error: error.message });
  }
});

// PUT update inventory item
router.put('/:id', auth, async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item no encontrado' });
    }
    
    Object.assign(item, req.body);
    const updatedItem = await item.save();
    
    res.json(updatedItem);
  } catch (error) {
    console.error('Error al actualizar item:', error);
    res.status(400).json({ message: 'Error al actualizar item', error: error.message });
  }
});

// PATCH adjust inventory quantity
router.patch('/:id/adjust', auth, async (req, res) => {
  try {
    const { cantidad, tipo } = req.body; // tipo: 'aumentar' o 'reducir'
    
    const item = await Inventory.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item no encontrado' });
    }
    
    if (tipo === 'aumentar') {
      await item.aumentarInventario(cantidad);
    } else if (tipo === 'reducir') {
      await item.reducirInventario(cantidad);
    } else {
      return res.status(400).json({ message: 'Tipo de ajuste inválido' });
    }
    
    res.json(item);
  } catch (error) {
    console.error('Error al ajustar cantidad:', error);
    res.status(400).json({ message: 'Error al ajustar cantidad', error: error.message });
  }
});

// DELETE inventory item
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item no encontrado' });
    }
    
    // Verificar si se puede eliminar (podría tener entregas asociadas)
    await Inventory.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Item eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar item:', error);
    res.status(500).json({ message: 'Error al eliminar item', error: error.message });
  }
});

// GET items with low stock
router.get('/alerts/low-stock', auth, async (req, res) => {
  try {
    const lowStockItems = await Inventory.find({
      $or: [
        { estado: 'bajo_stock' },
        { estado: 'agotado' }
      ]
    }).populate('createdBy', 'name email');
    
    res.json(lowStockItems);
  } catch (error) {
    console.error('Error al obtener items con bajo stock:', error);
    res.status(500).json({ message: 'Error al obtener items con bajo stock', error: error.message });
  }
});

// GET expiring items
router.get('/alerts/expiring', auth, async (req, res) => {
  try {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + 30); // Items que vencen en los próximos 30 días
    
    const expiringItems = await Inventory.find({
      esPerecedero: true,
      fechaVencimiento: {
        $gte: today,
        $lte: futureDate
      }
    }).populate('createdBy', 'name email');
    
    res.json(expiringItems);
  } catch (error) {
    console.error('Error al obtener items próximos a vencer:', error);
    res.status(500).json({ message: 'Error al obtener items próximos a vencer', error: error.message });
  }
});

module.exports = router;
