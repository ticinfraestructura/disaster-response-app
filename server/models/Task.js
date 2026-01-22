const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['baja', 'media', 'alta', 'critica'],
    default: 'media'
  },
  status: {
    type: String,
    enum: ['pendiente', 'asignada', 'en_progreso', 'completada', 'cancelada'],
    default: 'pendiente'
  },
  type: {
    type: String,
    required: true,
    enum: ['incendio', 'inundacion', 'terremoto', 'accidente', 'falla_electrica', 'falla_agua', 'otro']
  },
  location: {
    type: String,
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contractor'
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  shift: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shift'
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  completedDate: {
    type: Date
  },
  estimatedDuration: {
    type: Number,
    default: 60
  },
  actualDuration: {
    type: Number
  },
  notes: {
    type: String
  },
  attachments: [{
    filename: String,
    path: String,
    uploadedAt: Date
  }],
  notificationSent: {
    type: Boolean,
    default: false
  },
  notificationSentAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

taskSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Task', taskSchema);
