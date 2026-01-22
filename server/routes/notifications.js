const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { auth, authorize } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateId');
const notificationService = require('../services/notificationService');

// Get all notifications
router.get('/', auth, async (req, res) => {
  try {
    const { status, contractor, task } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (contractor) filter.contractor = contractor;
    if (task) filter.task = task;

    const notifications = await Notification.find(filter)
      .populate('task', 'title type priority status')
      .populate('contractor', 'name phone')
      .sort({ createdAt: -1 })
      .limit(100);
    
    res.json(notifications);
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
    res.status(500).json({ message: 'Error al obtener notificaciones', error: error.message });
  }
});

// Get notification by ID
router.get('/:id', auth, validateObjectId('id'), async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id)
      .populate('task')
      .populate('contractor');
    
    if (!notification) {
      return res.status(404).json({ message: 'Notificación no encontrada' });
    }
    res.json(notification);
  } catch (error) {
    console.error('Error al obtener notificación:', error);
    res.status(500).json({ message: 'Error al obtener notificación', error: error.message });
  }
});

// Retry failed notification
router.post('/:id/retry', auth, authorize('admin', 'coordinator'), validateObjectId('id'), async (req, res) => {
  try {
    const result = await notificationService.retryFailedNotification(req.params.id);
    res.json({
      message: 'Notificación reenviada exitosamente',
      success: result.success
    });
  } catch (error) {
    console.error('Error al reintentar notificación:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get notification statistics
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const stats = await Notification.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Notification.countDocuments();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayCount = await Notification.countDocuments({
      createdAt: { $gte: today }
    });

    res.json({
      total,
      todayCount,
      byStatus: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

module.exports = router;
