const express = require('express');
const router = express.Router();
const Delivery = require('../models/Delivery');
const Inventory = require('../models/Inventory');
const Beneficiary = require('../models/Beneficiary');
const { auth } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateId');

// GET all deliveries
router.get('/', auth, async (req, res) => {
  try {
    const { estado, prioridad, busqueda, fechaInicio, fechaFin, sortBy = 'fechaProgramada', order = 'desc' } = req.query;
    
    let query = {};
    
    if (estado) {
      query.estado = estado;
    }
    
    if (prioridad) {
      query.prioridad = prioridad;
    }
    
    if (busqueda) {
      query.$or = [
        { numeroEntrega: { $regex: busqueda, $options: 'i' } },
        { 'beneficiario.nombre': { $regex: busqueda, $options: 'i' } },
        { 'beneficiario.identificacion': { $regex: busqueda, $options: 'i' } }
      ];
    }
    
    if (fechaInicio && fechaFin) {
      query.fechaProgramada = {
        $gte: new Date(fechaInicio),
        $lte: new Date(fechaFin)
      };
    }
    
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortOptions = { [sortBy]: sortOrder };
    
    const deliveries = await Delivery.find(query)
      .sort(sortOptions)
      .populate('responsable', 'name email')
      .populate('items.inventoryItem', 'nombre categoria')
      .populate('createdBy', 'name email')
      .populate('beneficiario'); // Populate si es referencia
    
    res.json(deliveries);
  } catch (error) {
    console.error('Error al obtener entregas:', error);
    res.status(500).json({ message: 'Error al obtener entregas', error: error.message });
  }
});

// GET single delivery
router.get('/:id', auth, validateObjectId('id'), async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate('responsable', 'name email phone')
      .populate('items.inventoryItem')
      .populate('createdBy', 'name email')
      .populate('beneficiario'); // Populate si es referencia
    
    if (!delivery) {
      return res.status(404).json({ message: 'Entrega no encontrada' });
    }
    
    res.json(delivery);
  } catch (error) {
    console.error('Error al obtener entrega:', error);
    res.status(500).json({ message: 'Error al obtener entrega', error: error.message });
  }
});

// GET delivery statistics
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const totalEntregas = await Delivery.countDocuments();
    const pendientes = await Delivery.countDocuments({ estado: 'pendiente' });
    const enCamino = await Delivery.countDocuments({ estado: 'en_camino' });
    const entregadas = await Delivery.countDocuments({ estado: 'entregada' });
    
    const entregasPorPrioridad = await Delivery.aggregate([
      {
        $group: {
          _id: '$prioridad',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const entregasPorTipo = await Delivery.aggregate([
      {
        $group: {
          _id: '$tipoEntrega',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const valorTotalEntregado = await Delivery.aggregate([
      {
        $match: { estado: 'entregada' }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$valorTotal' }
        }
      }
    ]);
    
    const beneficiariosUnicos = await Delivery.distinct('beneficiario.identificacion');
    
    res.json({
      totalEntregas,
      pendientes,
      enCamino,
      entregadas,
      entregasPorPrioridad,
      entregasPorTipo,
      valorTotalEntregado: valorTotalEntregado.length > 0 ? valorTotalEntregado[0].total : 0,
      beneficiariosAtendidos: beneficiariosUnicos.length
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

// POST create delivery
router.post('/', auth, async (req, res) => {
  try {
    const deliveryData = {
      ...req.body,
      createdBy: req.user.id,
      responsable: req.body.responsable || req.user.id
    };
    
    // Verificar disponibilidad de items
    for (const item of deliveryData.items) {
      const inventoryItem = await Inventory.findById(item.inventoryItem);
      
      if (!inventoryItem) {
        return res.status(404).json({ 
          message: `Item de inventario no encontrado: ${item.inventoryItem}` 
        });
      }
      
      if (inventoryItem.cantidadDisponible < item.cantidad) {
        return res.status(400).json({ 
          message: `Cantidad insuficiente para ${inventoryItem.nombre}. Disponible: ${inventoryItem.cantidadDisponible}` 
        });
      }
    }
    
    const newDelivery = new Delivery(deliveryData);
    const savedDelivery = await newDelivery.save();
    
    // Poblar los datos antes de enviar la respuesta
    await savedDelivery.populate('responsable', 'name email');
    await savedDelivery.populate('items.inventoryItem', 'nombre categoria');
    
    res.status(201).json(savedDelivery);
  } catch (error) {
    console.error('Error al crear entrega:', error);
    res.status(400).json({ message: 'Error al crear entrega', error: error.message });
  }
});

// PUT update delivery
router.put('/:id', auth, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    
    if (!delivery) {
      return res.status(404).json({ message: 'Entrega no encontrada' });
    }
    
    // Si está cambiando de estado a "entregada", reducir inventario
    if (req.body.estado === 'entregada' && delivery.estado !== 'entregada') {
      for (const item of delivery.items) {
        const inventoryItem = await Inventory.findById(item.inventoryItem);
        if (inventoryItem) {
          await inventoryItem.reducirInventario(item.cantidad);
        }
      }
      
      if (!req.body.fechaEntregaReal) {
        req.body.fechaEntregaReal = new Date();
      }
    }
    
    // Si está cambiando de "entregada" a otro estado, devolver inventario
    if (delivery.estado === 'entregada' && req.body.estado !== 'entregada') {
      for (const item of delivery.items) {
        const inventoryItem = await Inventory.findById(item.inventoryItem);
        if (inventoryItem) {
          await inventoryItem.aumentarInventario(item.cantidad);
        }
      }
    }
    
    Object.assign(delivery, req.body);
    const updatedDelivery = await delivery.save();
    
    await updatedDelivery.populate('responsable', 'name email');
    await updatedDelivery.populate('items.inventoryItem');
    
    res.json(updatedDelivery);
  } catch (error) {
    console.error('Error al actualizar entrega:', error);
    res.status(400).json({ message: 'Error al actualizar entrega', error: error.message });
  }
});

// PATCH update delivery status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { estado, observaciones } = req.body;
    
    const delivery = await Delivery.findById(req.params.id);
    
    if (!delivery) {
      return res.status(404).json({ message: 'Entrega no encontrada' });
    }
    
    // Si está cambiando a "entregada", reducir inventario
    if (estado === 'entregada' && delivery.estado !== 'entregada') {
      for (const item of delivery.items) {
        const inventoryItem = await Inventory.findById(item.inventoryItem);
        if (inventoryItem) {
          await inventoryItem.reducirInventario(item.cantidad);
        }
      }
      delivery.fechaEntregaReal = new Date();
      delivery.horaRecepcion = new Date();
    }
    
    delivery.estado = estado;
    if (observaciones) {
      delivery.observaciones = observaciones;
    }
    
    const updatedDelivery = await delivery.save();
    await updatedDelivery.populate('responsable', 'name email');
    await updatedDelivery.populate('items.inventoryItem');
    
    res.json(updatedDelivery);
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(400).json({ message: 'Error al actualizar estado', error: error.message });
  }
});

// DELETE delivery
router.delete('/:id', auth, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    
    if (!delivery) {
      return res.status(404).json({ message: 'Entrega no encontrada' });
    }
    
    // No permitir eliminar entregas ya entregadas
    if (delivery.estado === 'entregada') {
      return res.status(400).json({ 
        message: 'No se puede eliminar una entrega que ya fue completada' 
      });
    }
    
    await Delivery.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Entrega eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar entrega:', error);
    res.status(500).json({ message: 'Error al eliminar entrega', error: error.message });
  }
});

// GET deliveries by beneficiary
router.get('/beneficiary/:identificacion', auth, async (req, res) => {
  try {
    const deliveries = await Delivery.find({
      'beneficiario.identificacion': req.params.identificacion
    })
    .sort({ fechaProgramada: -1 })
    .populate('responsable', 'name email')
    .populate('items.inventoryItem', 'nombre categoria');
    
    res.json(deliveries);
  } catch (error) {
    console.error('Error al obtener entregas del beneficiario:', error);
    res.status(500).json({ message: 'Error al obtener entregas del beneficiario', error: error.message });
  }
});

// GET pending deliveries (dashboard)
router.get('/alerts/pending', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const pendingDeliveries = await Delivery.find({
      estado: { $in: ['pendiente', 'preparando'] },
      fechaProgramada: { $lte: today }
    })
    .populate('responsable', 'name email')
    .populate('items.inventoryItem', 'nombre categoria');
    
    res.json(pendingDeliveries);
  } catch (error) {
    console.error('Error al obtener entregas pendientes:', error);
    res.status(500).json({ message: 'Error al obtener entregas pendientes', error: error.message });
  }
});

module.exports = router;
