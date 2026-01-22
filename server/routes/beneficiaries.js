const express = require('express');
const router = express.Router();
const Beneficiary = require('../models/Beneficiary');
const Delivery = require('../models/Delivery');
const { auth } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateId');

// GET all beneficiaries
router.get('/', auth, async (req, res) => {
  try {
    const { 
      estado, 
      vulnerabilidad, 
      ciudad,
      barrio,
      busqueda, 
      sortBy = 'nombre', 
      order = 'asc' 
    } = req.query;
    
    let query = {};
    
    if (estado) query.estado = estado;
    if (vulnerabilidad) query.vulnerabilidad = vulnerabilidad;
    if (ciudad) query['direccion.ciudad'] = ciudad;
    if (barrio) query['direccion.barrio'] = barrio;
    
    if (busqueda) {
      query.$or = [
        { nombre: { $regex: busqueda, $options: 'i' } },
        { apellido: { $regex: busqueda, $options: 'i' } },
        { identificacion: { $regex: busqueda, $options: 'i' } },
        { 'direccion.calle': { $regex: busqueda, $options: 'i' } },
        { 'direccion.barrio': { $regex: busqueda, $options: 'i' } }
      ];
    }
    
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortOptions = { [sortBy]: sortOrder };
    
    const beneficiaries = await Beneficiary.find(query)
      .sort(sortOptions)
      .populate('createdBy', 'name email');
    
    res.json(beneficiaries);
  } catch (error) {
    console.error('Error al obtener beneficiarios:', error);
    res.status(500).json({ message: 'Error al obtener beneficiarios', error: error.message });
  }
});

// GET single beneficiary
router.get('/:id', auth, validateObjectId('id'), async (req, res) => {
  try {
    const beneficiary = await Beneficiary.findById(req.params.id)
      .populate('createdBy', 'name email');
    
    if (!beneficiary) {
      return res.status(404).json({ message: 'Beneficiario no encontrado' });
    }
    
    res.json(beneficiary);
  } catch (error) {
    console.error('Error al obtener beneficiario:', error);
    res.status(500).json({ message: 'Error al obtener beneficiario', error: error.message });
  }
});

// GET beneficiary by identification
router.get('/identificacion/:identificacion', auth, async (req, res) => {
  try {
    const beneficiary = await Beneficiary.findOne({ 
      identificacion: req.params.identificacion 
    }).populate('createdBy', 'name email');
    
    if (!beneficiary) {
      return res.status(404).json({ message: 'Beneficiario no encontrado' });
    }
    
    res.json(beneficiary);
  } catch (error) {
    console.error('Error al obtener beneficiario:', error);
    res.status(500).json({ message: 'Error al obtener beneficiario', error: error.message });
  }
});

// GET beneficiary delivery history
router.get('/:id/historial', auth, async (req, res) => {
  try {
    const beneficiary = await Beneficiary.findById(req.params.id);
    
    if (!beneficiary) {
      return res.status(404).json({ message: 'Beneficiario no encontrado' });
    }
    
    const deliveries = await Delivery.find({ beneficiario: req.params.id })
      .populate('items.inventoryItem', 'nombre categoria')
      .populate('responsable', 'name')
      .sort({ createdAt: -1 });
    
    res.json({
      beneficiario: beneficiary,
      historial: deliveries,
      resumen: {
        totalEntregas: deliveries.length,
        valorTotal: deliveries.reduce((sum, d) => sum + (d.valorTotal || 0), 0),
        ultimaEntrega: deliveries[0]?.fechaEntregaReal || deliveries[0]?.fechaProgramada
      }
    });
  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({ message: 'Error al obtener historial', error: error.message });
  }
});

// GET beneficiary statistics
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const totalBeneficiarios = await Beneficiary.countDocuments();
    const activos = await Beneficiary.countDocuments({ estado: 'activo' });
    const vulnerables = await Beneficiary.countDocuments({ vulnerabilidad: 'alta' });
    const criticos = await Beneficiary.countDocuments({ vulnerabilidad: 'critica' });
    
    const beneficiariosPorVulnerabilidad = await Beneficiary.aggregate([
      { $group: { _id: '$vulnerabilidad', count: { $sum: 1 } } }
    ]);
    
    const beneficiariosPorCiudad = await Beneficiary.aggregate([
      { $group: { _id: '$direccion.ciudad', count: { $sum: 1 } } }
    ]);
    
    const beneficiariosPorBarrio = await Beneficiary.aggregate([
      { $group: { _id: '$direccion.barrio', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    const totalFamilias = await Beneficiary.aggregate([
      { $group: { _id: null, total: { $sum: '$numeroFamiliares' } } }
    ]);
    
    const sinAtencionReciente = await Beneficiary.countDocuments({
      'estadisticas.ultimaEntrega': { 
        $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) 
      },
      estado: 'activo'
    });
    
    res.json({
      totalBeneficiarios,
      activos,
      vulnerables,
      criticos,
      beneficiariosPorVulnerabilidad,
      beneficiariosPorCiudad,
      beneficiariosPorBarrio,
      totalPersonasAtendidas: totalFamilias[0]?.total || 0,
      sinAtencionReciente
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

// GET beneficiaries needing attention
router.get('/stats/necesitan-atencion', auth, async (req, res) => {
  try {
    const beneficiaries = await Beneficiary.find({ estado: 'activo' });
    
    const necesitanAtencion = beneficiaries.filter(b => b.necesitaAtencion());
    
    res.json(necesitanAtencion);
  } catch (error) {
    console.error('Error al obtener beneficiarios:', error);
    res.status(500).json({ message: 'Error al obtener beneficiarios', error: error.message });
  }
});

// POST create beneficiary
router.post('/', auth, async (req, res) => {
  try {
    // Verificar si la identificación ya existe
    const existing = await Beneficiary.findOne({ identificacion: req.body.identificacion });
    if (existing) {
      return res.status(400).json({ message: 'Ya existe un beneficiario con esta identificación' });
    }
    
    const beneficiaryData = {
      ...req.body,
      createdBy: req.user.id
    };
    
    const newBeneficiary = new Beneficiary(beneficiaryData);
    const saved = await newBeneficiary.save();
    
    res.status(201).json(saved);
  } catch (error) {
    console.error('Error al crear beneficiario:', error);
    res.status(400).json({ message: 'Error al crear beneficiario', error: error.message });
  }
});

// PUT update beneficiary
router.put('/:id', auth, async (req, res) => {
  try {
    const beneficiary = await Beneficiary.findById(req.params.id);
    
    if (!beneficiary) {
      return res.status(404).json({ message: 'Beneficiario no encontrado' });
    }
    
    // Si se está cambiando la identificación, verificar que no exista
    if (req.body.identificacion && req.body.identificacion !== beneficiary.identificacion) {
      const existing = await Beneficiary.findOne({ identificacion: req.body.identificacion });
      if (existing) {
        return res.status(400).json({ message: 'Ya existe un beneficiario con esta identificación' });
      }
    }
    
    Object.assign(beneficiary, req.body);
    const updated = await beneficiary.save();
    
    res.json(updated);
  } catch (error) {
    console.error('Error al actualizar beneficiario:', error);
    res.status(400).json({ message: 'Error al actualizar beneficiario', error: error.message });
  }
});

// PATCH update beneficiary status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { estado } = req.body;
    
    const beneficiary = await Beneficiary.findById(req.params.id);
    
    if (!beneficiary) {
      return res.status(404).json({ message: 'Beneficiario no encontrado' });
    }
    
    beneficiary.estado = estado;
    const updated = await beneficiary.save();
    
    res.json(updated);
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(400).json({ message: 'Error al actualizar estado', error: error.message });
  }
});

// POST register delivery for beneficiary
router.post('/:id/registrar-entrega', auth, async (req, res) => {
  try {
    const { valorEntrega } = req.body;
    
    const beneficiary = await Beneficiary.findById(req.params.id);
    
    if (!beneficiary) {
      return res.status(404).json({ message: 'Beneficiario no encontrado' });
    }
    
    await beneficiary.registrarEntrega(valorEntrega);
    
    res.json(beneficiary);
  } catch (error) {
    console.error('Error al registrar entrega:', error);
    res.status(400).json({ message: 'Error al registrar entrega', error: error.message });
  }
});

// DELETE beneficiary
router.delete('/:id', auth, async (req, res) => {
  try {
    const beneficiary = await Beneficiary.findById(req.params.id);
    
    if (!beneficiary) {
      return res.status(404).json({ message: 'Beneficiario no encontrado' });
    }
    
    // Verificar si tiene entregas asociadas
    const deliveriesCount = await Delivery.countDocuments({ beneficiario: req.params.id });
    if (deliveriesCount > 0) {
      return res.status(400).json({ 
        message: 'No se puede eliminar un beneficiario con entregas registradas. Cambie su estado a inactivo.' 
      });
    }
    
    await Beneficiary.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Beneficiario eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar beneficiario:', error);
    res.status(500).json({ message: 'Error al eliminar beneficiario', error: error.message });
  }
});

module.exports = router;