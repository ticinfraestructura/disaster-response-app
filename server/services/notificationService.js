const Notification = require('../models/Notification');
const Task = require('../models/Task');
const Contractor = require('../models/Contractor');
const whatsappService = require('./whatsappService');

class NotificationService {
  async createAndSendNotification(taskId, contractorId) {
    try {
      const task = await Task.findById(taskId)
        .populate('assignedBy', 'name')
        .populate('shift', 'name');
      
      const contractor = await Contractor.findById(contractorId);

      if (!task || !contractor) {
        throw new Error('Tarea o contratista no encontrado');
      }

      // Create notification message
      const message = this.buildNotificationMessage(task, contractor);

      // Create notification record
      const notification = new Notification({
        task: taskId,
        contractor: contractorId,
        phone: contractor.phone,
        message: message,
        status: 'pendiente'
      });

      await notification.save();

      // Send WhatsApp message
      try {
        await whatsappService.sendMessage(contractor.phone, message, notification._id);
        
        // Update task
        await Task.findByIdAndUpdate(taskId, {
          notificationSent: true,
          notificationSentAt: new Date()
        });

        return { success: true, notification };
      } catch (error) {
        console.error('Error enviando notificación:', error);
        return { success: false, error: error.message, notification };
      }
    } catch (error) {
      console.error('Error creando notificación:', error);
      throw error;
    }
  }

  buildNotificationMessage(task, contractor) {
    const priorityEmoji = {
      'baja': '🟢',
      'media': '🟡',
      'alta': '🟠',
      'critica': '🔴'
    };

    const typeEmoji = {
      'incendio': '🔥',
      'inundacion': '💧',
      'terremoto': '🌍',
      'accidente': '⚠️',
      'falla_electrica': '⚡',
      'falla_agua': '🚰',
      'otro': '📋'
    };

    const date = new Date(task.scheduledDate).toLocaleString('es-CO', {
      dateStyle: 'full',
      timeStyle: 'short'
    });

    return `
🚨 *NUEVA TAREA DE EMERGENCIA* 🚨

Hola ${contractor.name},

Se te ha asignado una nueva tarea:

${typeEmoji[task.type] || '📋'} *Tipo:* ${task.type.replace(/_/g, ' ').toUpperCase()}
${priorityEmoji[task.priority]} *Prioridad:* ${task.priority.toUpperCase()}

📝 *Título:* ${task.title}
📍 *Ubicación:* ${task.location}
📅 *Fecha programada:* ${date}
⏱️ *Duración estimada:* ${task.estimatedDuration} minutos

📄 *Descripción:*
${task.description}

${task.shift ? `🔄 *Turno:* ${task.shift.name}` : ''}

Por favor, confirma la recepción de este mensaje y prepárate para atender la emergencia.

_Sistema de Gestión de Emergencias_
`.trim();
  }

  async retryFailedNotification(notificationId) {
    const notification = await Notification.findById(notificationId)
      .populate('contractor');

    if (!notification) {
      throw new Error('Notificación no encontrada');
    }

    if (notification.retryCount >= 3) {
      throw new Error('Máximo número de reintentos alcanzado');
    }

    try {
      await whatsappService.sendMessage(
        notification.phone,
        notification.message,
        notificationId
      );
      return { success: true };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new NotificationService();
