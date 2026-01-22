const mongoose = require('mongoose');

const beneficiarySchema = new mongoose.Schema({
  identificacion: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true
  },
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  apellido: {
    type: String,
    required: true,
    trim: true
  },
  telefono: {
    type: String,
    trim: true
  },
  correo: {
    type: String,
    lowercase: true,
    trim: true
  },
  direccion: {
    calle: {
      type: String,
      required: true,
      trim: true
    },
    barrio: {
      type: String,
      trim: true
    },
    ciudad: {
      type: String,
      default: 'Bogotá',
      trim: true
    },
    departamento: {
      type: String,
      default: 'Cundinamarca',
      trim: true
    },
    coordenadas: {
      lat: Number,
      lng: Number
    }
  },
  numeroFamiliares: {
    type: Number,
    default: 1,
    min: 1
  },
  vulnerabilidad: {
    type: String,
    enum: ['baja', 'media', 'alta', 'critica'],
    default: 'media'
  },
  necesidadesEspeciales: [{
    type: String,
    enum: [
      'medicamentos_cronicos',
      'alimentos_bebe',
      'discapacidad_motora',
      'discapacidad_visual',
      'discapacidad_auditiva',
      'adulto_mayor',
      'mujer_gestante',
      'ninguna',
      'otras'
    ]
  }],
  contactoEmergencia: {
    nombre: {
      type: String,
      trim: true
    },
    telefono: {
      type: String,
      trim: true
    },
    relacion: {
      type: String,
      trim: true
    }
  },
  documentacion: {
    tieneIdentificacion: {
      type: Boolean,
      default: true
    },
    tieneSisben: {
      type: Boolean,
      default: false
    },
    nivelSisben: {
      type: String,
      enum: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C13', 'C14', 'C15', 'C16', 'C17', 'C18', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14', 'D15', 'D16', 'D17', 'D18', 'D19', 'D20', 'D21', ''],
      trim: true
    }
  },
  estadisticas: {
    totalEntregasRecibidas: {
      type: Number,
      default: 0
    },
    primeraEntrega: {
      type: Date
    },
    ultimaEntrega: {
      type: Date
    },
    valorTotalRecibido: {
      type: Number,
      default: 0
    }
  },
  estado: {
    type: String,
    enum: ['activo', 'inactivo', 'reubicado', 'fallecido'],
    default: 'activo'
  },
  observaciones: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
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

// Middleware para actualizar timestamp
beneficiarySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Índices para búsquedas más eficientes
beneficiarySchema.index({ identificacion: 1 });
beneficiarySchema.index({ nombre: 1, apellido: 1 });
beneficiarySchema.index({ 'direccion.barrio': 1 });
beneficiarySchema.index({ 'direccion.ciudad': 1 });
beneficiarySchema.index({ vulnerabilidad: 1 });
beneficiarySchema.index({ estado: 1 });

// Virtual para nombre completo
beneficiarySchema.virtual('nombreCompleto').get(function() {
  return `${this.nombre} ${this.apellido}`;
});

// Método para actualizar estadísticas después de una entrega
beneficiarySchema.methods.registrarEntrega = async function(valorEntrega) {
  this.estadisticas.totalEntregasRecibidas += 1;
  this.estadisticas.valorTotalRecibido += valorEntrega || 0;
  this.estadisticas.ultimaEntrega = new Date();
  
  if (!this.estadisticas.primeraEntrega) {
    this.estadisticas.primeraEntrega = new Date();
  }
  
  return await this.save();
};

// Método para verificar si necesita atención urgente
beneficiarySchema.methods.necesitaAtencion = function() {
  if (!this.estadisticas.ultimaEntrega) return true;
  
  const diasSinAtencion = Math.floor(
    (new Date() - this.estadisticas.ultimaEntrega) / (1000 * 60 * 60 * 24)
  );
  
  // Criterios según vulnerabilidad
  const limites = {
    'critica': 7,
    'alta': 15,
    'media': 30,
    'baja': 60
  };
  
  return diasSinAtencion > (limites[this.vulnerabilidad] || 30);
};

// Configuración para incluir virtuals en JSON
beneficiarySchema.set('toJSON', { virtuals: true });
beneficiarySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Beneficiary', beneficiarySchema);