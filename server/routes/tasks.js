const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Contractor = require('../models/Contractor');
const { auth, authorize } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateId');
const notificationService = require('../services/notificationService');

// Get all tasks
router.get('/', auth, async (req, res) => {
  try {
    const { status, priority, type, assignedTo } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (type) filter.type = type;
    if (assignedTo) filter.assignedTo = assignedTo;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name email')
      .populate('shift', 'name')
      .sort({ createdAt: -1 });
    
    res.json(tasks);
  } catch (error) {
    console.error('Error al obtener tareas:', error);
    res.status(500).json({ message: 'Error al obtener tareas', error: error.message });
  }
});

// Get task by ID
router.get('/:id', auth, validateObjectId('id'), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name phone specialty email')
      .populate('assignedBy', 'name email')
      .populate('shift', 'name startTime endTime');
    
    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }
    res.json(task);
  } catch (error) {
    console.error('Error al obtener tarea:', error);
    res.status(500).json({ message: 'Error al obtener tarea', error: error.message });
  }
});

// Create task
router.post('/', auth, authorize('admin', 'coordinator'), async (req, res) => {
  try {
    console.log('📥 Recibiendo petición de crear tarea:', req.body);
    
    // Limpiar campos vacíos (strings vacíos a undefined)
    const cleanData = { ...req.body };
    if (cleanData.assignedTo === '' || cleanData.assignedTo === null) {
      delete cleanData.assignedTo;
    }
    if (cleanData.shift === '' || cleanData.shift === null) {
      delete cleanData.shift;
    }
    
    const taskData = {
      ...cleanData,
      assignedBy: req.userId
    };

    const task = new Task(taskData);
    await task.save();
    
    console.log('✅ Tarea guardada en DB:', task._id);

    // Send notification if contractor is assigned
    if (task.assignedTo) {
      try {
        await notificationService.createAndSendNotification(task._id, task.assignedTo);
        
        // Update contractor stats
        await Contractor.findByIdAndUpdate(task.assignedTo, {
          $inc: { totalTasks: 1 }
        });
      } catch (notifError) {
        console.error('⚠️ Error enviando notificación:', notifError);
        // No fallar la creación si la notificación falla
      }
    }

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name email')
      .populate('shift', 'name');

    console.log('✅ Respondiendo con tarea:', populatedTask._id);
    
    res.status(201).json(populatedTask);
  } catch (error) {
    console.error('❌ Error al crear tarea:', error);
    res.status(500).json({ message: 'Error al crear tarea', error: error.message });
  }
});

// Update task
router.put('/:id', auth, authorize('admin', 'coordinator'), validateObjectId('id'), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    // Limpiar campos vacíos
    const cleanData = { ...req.body };
    if (cleanData.assignedTo === '' || cleanData.assignedTo === null) {
      delete cleanData.assignedTo;
    }
    if (cleanData.shift === '' || cleanData.shift === null) {
      delete cleanData.shift;
    }

    const oldAssignedTo = task.assignedTo?.toString();
    const newAssignedTo = cleanData.assignedTo?.toString();

    Object.assign(task, cleanData);
    await task.save();

    // Send notification if contractor changed
    if (newAssignedTo && oldAssignedTo !== newAssignedTo) {
      try {
        await notificationService.createAndSendNotification(task._id, newAssignedTo);
        
        // Update contractor stats
        if (oldAssignedTo) {
          await Contractor.findByIdAndUpdate(oldAssignedTo, {
            $inc: { totalTasks: -1 }
          });
        }
        await Contractor.findByIdAndUpdate(newAssignedTo, {
          $inc: { totalTasks: 1 }
        });
      } catch (notifError) {
        console.error('Error enviando notificación:', notifError);
      }
    }

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name email')
      .populate('shift', 'name');

    res.json({
      message: 'Tarea actualizada exitosamente',
      task: populatedTask
    });
  } catch (error) {
    console.error('Error al actualizar tarea:', error);
    res.status(500).json({ message: 'Error al actualizar tarea', error: error.message });
  }
});

// Update task status
router.patch('/:id/status', auth, validateObjectId('id'), async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    task.status = status;
    if (status === 'completada') {
      task.completedDate = new Date();
    }
    
    await task.save();

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name email');

    res.json({
      message: 'Estado actualizado',
      task: populatedTask
    });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(500).json({ message: 'Error al actualizar estado', error: error.message });
  }
});

// Delete task
router.delete('/:id', auth, authorize('admin'), validateObjectId('id'), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    // Update contractor stats
    if (task.assignedTo) {
      await Contractor.findByIdAndUpdate(task.assignedTo, {
        $inc: { totalTasks: -1 }
      });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Tarea eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar tarea:', error);
    res.status(500).json({ message: 'Error al eliminar tarea', error: error.message });
  }
});

// Resend notification
router.post('/:id/resend-notification', auth, authorize('admin', 'coordinator'), validateObjectId('id'), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }

    if (!task.assignedTo) {
      return res.status(400).json({ message: 'La tarea no tiene contratista asignado' });
    }

    const result = await notificationService.createAndSendNotification(task._id, task.assignedTo);
    
    res.json({
      message: result.success ? 'Notificación reenviada' : 'Error al enviar notificación',
      success: result.success
    });
  } catch (error) {
    console.error('Error al reenviar notificación:', error);
    res.status(500).json({ message: 'Error al reenviar notificación', error: error.message });
  }
});

module.exports = router;
