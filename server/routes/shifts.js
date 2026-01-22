const express = require('express');
const router = express.Router();
const Shift = require('../models/Shift');
const { auth, authorize } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateId');

// Get all shifts
router.get('/', auth, async (req, res) => {
  try {
    const shifts = await Shift.find()
      .populate('contractors', 'name phone specialty')
      .sort({ createdAt: -1 });
    res.json(shifts);
  } catch (error) {
    console.error('Error al obtener turnos:', error);
    res.status(500).json({ message: 'Error al obtener turnos', error: error.message });
  }
});

// Get shift by ID
router.get('/:id', auth, validateObjectId('id'), async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id)
      .populate('contractors', 'name phone specialty isAvailable');
    
    if (!shift) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }
    res.json(shift);
  } catch (error) {
    console.error('Error al obtener turno:', error);
    res.status(500).json({ message: 'Error al obtener turno', error: error.message });
  }
});

// Create shift
router.post('/', auth, authorize('admin', 'coordinator'), async (req, res) => {
  try {
    const shift = new Shift(req.body);
    await shift.save();

    const populatedShift = await Shift.findById(shift._id)
      .populate('contractors', 'name phone specialty');

    res.status(201).json({
      message: 'Turno creado exitosamente',
      shift: populatedShift
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear turno', error: error.message });
  }
});

// Update shift
router.put('/:id', auth, authorize('admin', 'coordinator'), validateObjectId('id'), async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }

    Object.assign(shift, req.body);
    await shift.save();

    const populatedShift = await Shift.findById(shift._id)
      .populate('contractors', 'name phone specialty');

    res.json({
      message: 'Turno actualizado exitosamente',
      shift: populatedShift
    });
  } catch (error) {
    console.error('Error al actualizar turno:', error);
    res.status(500).json({ message: 'Error al actualizar turno', error: error.message });
  }
});

// Delete shift
router.delete('/:id', auth, authorize('admin'), validateObjectId('id'), async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }

    await Shift.findByIdAndDelete(req.params.id);
    res.json({ message: 'Turno eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar turno:', error);
    res.status(500).json({ message: 'Error al eliminar turno', error: error.message });
  }
});

// Add contractor to shift
router.post('/:id/contractors/:contractorId', auth, authorize('admin', 'coordinator'), validateObjectId('id'), async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }

    if (!shift.contractors.includes(req.params.contractorId)) {
      shift.contractors.push(req.params.contractorId);
      await shift.save();
    }

    const populatedShift = await Shift.findById(shift._id)
      .populate('contractors', 'name phone specialty');

    res.json({
      message: 'Contratista agregado al turno',
      shift: populatedShift
    });
  } catch (error) {
    console.error('Error al agregar contratista:', error);
    res.status(500).json({ message: 'Error al agregar contratista', error: error.message });
  }
});

// Remove contractor from shift
router.delete('/:id/contractors/:contractorId', auth, authorize('admin', 'coordinator'), validateObjectId('id'), async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({ message: 'Turno no encontrado' });
    }

    shift.contractors = shift.contractors.filter(
      c => c.toString() !== req.params.contractorId
    );
    await shift.save();

    const populatedShift = await Shift.findById(shift._id)
      .populate('contractors', 'name phone specialty');

    res.json({
      message: 'Contratista removido del turno',
      shift: populatedShift
    });
  } catch (error) {
    console.error('Error al remover contratista:', error);
    res.status(500).json({ message: 'Error al remover contratista', error: error.message });
  }
});

module.exports = router;
