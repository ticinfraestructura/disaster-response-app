const express = require('express');
const router = express.Router();
const Contractor = require('../models/Contractor');
const { auth, authorize } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateId');

// Get all contractors
router.get('/', auth, async (req, res) => {
  try {
    const { isActive, isAvailable, specialty } = req.query;
    const filter = {};
    
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';
    if (specialty) filter.specialty = specialty;

    const contractors = await Contractor.find(filter).sort({ createdAt: -1 });
    res.json(contractors);
  } catch (error) {
    console.error('Error al obtener contratistas:', error);
    res.status(500).json({ message: 'Error al obtener contratistas', error: error.message });
  }
});

// Get contractor by ID
router.get('/:id', auth, validateObjectId('id'), async (req, res) => {
  try {
    const contractor = await Contractor.findById(req.params.id);
    if (!contractor) {
      return res.status(404).json({ message: 'Contratista no encontrado' });
    }
    res.json(contractor);
  } catch (error) {
    console.error('Error al obtener contratista:', error);
    res.status(500).json({ message: 'Error al obtener contratista', error: error.message });
  }
});

// Create contractor
router.post('/', auth, authorize('admin', 'coordinator'), async (req, res) => {
  try {
    const { identification } = req.body;

    const existingContractor = await Contractor.findOne({ identification });
    if (existingContractor) {
      return res.status(400).json({ message: 'Ya existe un contratista con esta identificación' });
    }

    const contractor = new Contractor(req.body);
    await contractor.save();

    res.status(201).json({
      message: 'Contratista creado exitosamente',
      contractor
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear contratista', error: error.message });
  }
});

// Update contractor
router.put('/:id', auth, authorize('admin', 'coordinator'), validateObjectId('id'), async (req, res) => {
  try {
    const contractor = await Contractor.findById(req.params.id);
    if (!contractor) {
      return res.status(404).json({ message: 'Contratista no encontrado' });
    }

    if (req.body.identification && req.body.identification !== contractor.identification) {
      const existingContractor = await Contractor.findOne({ identification: req.body.identification });
      if (existingContractor) {
        return res.status(400).json({ message: 'Ya existe un contratista con esta identificación' });
      }
    }

    Object.assign(contractor, req.body);
    await contractor.save();

    res.json({
      message: 'Contratista actualizado exitosamente',
      contractor
    });
  } catch (error) {
    console.error('Error al actualizar contratista:', error);
    res.status(500).json({ message: 'Error al actualizar contratista', error: error.message });
  }
});

// Delete contractor
router.delete('/:id', auth, authorize('admin'), validateObjectId('id'), async (req, res) => {
  try {
    const contractor = await Contractor.findById(req.params.id);
    if (!contractor) {
      return res.status(404).json({ message: 'Contratista no encontrado' });
    }

    await Contractor.findByIdAndDelete(req.params.id);
    res.json({ message: 'Contratista eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar contratista:', error);
    res.status(500).json({ message: 'Error al eliminar contratista', error: error.message });
  }
});

// Toggle availability
router.patch('/:id/availability', auth, authorize('admin', 'coordinator'), validateObjectId('id'), async (req, res) => {
  try {
    const contractor = await Contractor.findById(req.params.id);
    if (!contractor) {
      return res.status(404).json({ message: 'Contratista no encontrado' });
    }

    contractor.isAvailable = !contractor.isAvailable;
    await contractor.save();

    res.json({
      message: 'Disponibilidad actualizada',
      contractor
    });
  } catch (error) {
    console.error('Error al actualizar disponibilidad:', error);
    res.status(500).json({ message: 'Error al actualizar disponibilidad', error: error.message });
  }
});

module.exports = router;
