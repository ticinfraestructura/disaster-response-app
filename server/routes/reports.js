const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Contractor = require('../models/Contractor');
const Notification = require('../models/Notification');
const Shift = require('../models/Shift');
const User = require('../models/User');
const Inventory = require('../models/Inventory');
const Delivery = require('../models/Delivery');
const Supplier = require('../models/Supplier');
const Beneficiary = require('../models/Beneficiary');
const { auth } = require('../middleware/auth');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');

// Dashboard statistics
router.get('/dashboard', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    // Task statistics
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: 'pendiente' });
    const inProgressTasks = await Task.countDocuments({ status: 'en_progreso' });
    const completedTasks = await Task.countDocuments({ status: 'completada' });
    const todayTasks = await Task.countDocuments({ createdAt: { $gte: today } });

    // Contractor statistics
    const totalContractors = await Contractor.countDocuments({ isActive: true });
    const availableContractors = await Contractor.countDocuments({ isActive: true, isAvailable: true });

    // Tasks by priority
    const tasksByPriority = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    // Tasks by type
    const tasksByType = await Task.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    // Tasks by status
    const tasksByStatus = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Recent tasks
    const recentTasks = await Task.find()
      .populate('assignedTo', 'name specialty')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    // Notification statistics
    const notificationStats = await Notification.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Top contractors by tasks
    const topContractors = await Task.aggregate([
      { $match: { assignedTo: { $ne: null } } },
      { $group: { _id: '$assignedTo', taskCount: { $sum: 1 } } },
      { $sort: { taskCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'contractors',
          localField: '_id',
          foreignField: '_id',
          as: 'contractor'
        }
      },
      { $unwind: '$contractor' }
    ]);

    // Monthly task trend
    const monthlyTrend = await Task.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Inventory statistics
    const totalInventoryItems = await Inventory.countDocuments();
    const lowStockItems = await Inventory.countDocuments({ estado: 'bajo_stock' });
    const outOfStockItems = await Inventory.countDocuments({ estado: 'agotado' });
    const perishableItems = await Inventory.countDocuments({ esPerecedero: true });
    
    const inventoryByCategory = await Inventory.aggregate([
      { $group: { _id: '$categoria', count: { $sum: 1 }, totalQuantity: { $sum: '$cantidadDisponible' } } }
    ]);
    
    const inventoryValue = await Inventory.aggregate([
      { $group: { _id: null, total: { $sum: { $multiply: ['$cantidadDisponible', '$costoUnitario'] } } } }
    ]);

    // Delivery statistics
    const totalDeliveries = await Delivery.countDocuments();
    const pendingDeliveries = await Delivery.countDocuments({ estado: 'pendiente' });
    const inTransitDeliveries = await Delivery.countDocuments({ estado: 'en_camino' });
    const completedDeliveries = await Delivery.countDocuments({ estado: 'entregada' });
    const todayDeliveries = await Delivery.countDocuments({ fechaProgramada: { $gte: today } });
    
    const deliveriesByPriority = await Delivery.aggregate([
      { $group: { _id: '$prioridad', count: { $sum: 1 } } }
    ]);
    
    const deliveriesByType = await Delivery.aggregate([
      { $group: { _id: '$tipoEntrega', count: { $sum: 1 } } }
    ]);
    
    const uniqueBeneficiaries = await Delivery.distinct('beneficiario.identificacion');

    // Supplier statistics
    const totalSuppliers = await Supplier.countDocuments();
    const activeSuppliers = await Supplier.countDocuments({ estado: 'activo' });
    const suppliersByType = await Supplier.aggregate([
      { $group: { _id: '$tipoProveedor', count: { $sum: 1 } } }
    ]);
    
    const avgSupplierRating = await Supplier.aggregate([
      { $group: { _id: null, avg: { $avg: '$calificacion' } } }
    ]);

    res.json({
      tasks: {
        total: totalTasks,
        pending: pendingTasks,
        inProgress: inProgressTasks,
        completed: completedTasks,
        today: todayTasks,
        byPriority: tasksByPriority,
        byType: tasksByType,
        byStatus: tasksByStatus
      },
      contractors: {
        total: totalContractors,
        available: availableContractors,
        top: topContractors
      },
      notifications: {
        byStatus: notificationStats
      },
      inventory: {
        total: totalInventoryItems,
        lowStock: lowStockItems,
        outOfStock: outOfStockItems,
        perishable: perishableItems,
        byCategory: inventoryByCategory,
        totalValue: inventoryValue.length > 0 ? inventoryValue[0].total : 0
      },
      deliveries: {
        total: totalDeliveries,
        pending: pendingDeliveries,
        inTransit: inTransitDeliveries,
        completed: completedDeliveries,
        today: todayDeliveries,
        byPriority: deliveriesByPriority,
        byType: deliveriesByType,
        uniqueBeneficiaries: uniqueBeneficiaries.length
      },
      suppliers: {
        total: totalSuppliers,
        active: activeSuppliers,
        byType: suppliersByType,
        avgRating: avgSupplierRating.length > 0 ? avgSupplierRating[0].avg : 0
      },
      beneficiaries: {
        total: await Beneficiary.countDocuments(),
        active: await Beneficiary.countDocuments({ estado: 'activo' }),
        vulnerable: await Beneficiary.countDocuments({ vulnerabilidad: { $in: ['alta', 'critica'] } }),
        totalFamilies: (await Beneficiary.aggregate([
          { $group: { _id: null, total: { $sum: '$numeroFamiliares' } } }
        ]))[0]?.total || 0
      },
      recentTasks,
      monthlyTrend
    });
  } catch (error) {
    console.error('Error en dashboard:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas' });
  }
});

// Custom report - Tasks by date range
router.post('/tasks-by-date', auth, async (req, res) => {
  try {
    const { startDate, endDate, status, priority, type } = req.body;
    
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (type) filter.type = type;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name')
      .populate('shift', 'name')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte' });
  }
});

// Contractor performance report
router.get('/contractor-performance', auth, async (req, res) => {
  try {
    const contractors = await Contractor.find({ isActive: true });
    
    const performance = await Promise.all(contractors.map(async (contractor) => {
      const tasks = await Task.find({ assignedTo: contractor._id });
      const completedTasks = tasks.filter(t => t.status === 'completada');
      const avgDuration = completedTasks.length > 0
        ? completedTasks.reduce((sum, t) => sum + (t.actualDuration || 0), 0) / completedTasks.length
        : 0;

      return {
        contractor: {
          id: contractor._id,
          name: contractor.name,
          specialty: contractor.specialty,
          phone: contractor.phone
        },
        totalTasks: tasks.length,
        completedTasks: completedTasks.length,
        pendingTasks: tasks.filter(t => t.status === 'pendiente').length,
        inProgressTasks: tasks.filter(t => t.status === 'en_progreso').length,
        completionRate: tasks.length > 0 ? (completedTasks.length / tasks.length * 100).toFixed(2) : 0,
        avgDuration: avgDuration.toFixed(2),
        rating: contractor.rating
      };
    }));

    res.json(performance.sort((a, b) => b.completedTasks - a.completedTasks));
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte de desempeño' });
  }
});

// Export tasks to Excel
router.post('/export/tasks/excel', auth, async (req, res) => {
  try {
    const { startDate, endDate, status } = req.body;
    
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (status) filter.status = status;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Tareas');

    worksheet.columns = [
      { header: 'ID', key: 'id', width: 25 },
      { header: 'Título', key: 'title', width: 30 },
      { header: 'Tipo', key: 'type', width: 20 },
      { header: 'Prioridad', key: 'priority', width: 15 },
      { header: 'Estado', key: 'status', width: 15 },
      { header: 'Ubicación', key: 'location', width: 30 },
      { header: 'Asignado a', key: 'assignedTo', width: 25 },
      { header: 'Especialidad', key: 'specialty', width: 20 },
      { header: 'Fecha creación', key: 'createdAt', width: 20 },
      { header: 'Fecha programada', key: 'scheduledDate', width: 20 },
      { header: 'Duración estimada', key: 'estimatedDuration', width: 18 },
    ];

    tasks.forEach(task => {
      worksheet.addRow({
        id: task._id.toString(),
        title: task.title,
        type: task.type,
        priority: task.priority,
        status: task.status,
        location: task.location,
        assignedTo: task.assignedTo?.name || 'Sin asignar',
        specialty: task.assignedTo?.specialty || '-',
        createdAt: task.createdAt.toLocaleDateString('es-CO'),
        scheduledDate: task.scheduledDate.toLocaleDateString('es-CO'),
        estimatedDuration: task.estimatedDuration + ' min'
      });
    });

    // Style header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=tareas.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Error exportando a Excel:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// Export tasks to PDF
router.post('/export/tasks/pdf', auth, async (req, res) => {
  try {
    const { startDate, endDate, status } = req.body;
    
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (status) filter.status = status;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 });

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=tareas.pdf');

    doc.pipe(res);

    // Title
    doc.fontSize(20).text('Reporte de Tareas', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generado: ${new Date().toLocaleDateString('es-CO')}`, { align: 'center' });
    doc.moveDown(2);

    // Tasks
    tasks.forEach((task, index) => {
      if (index > 0) doc.moveDown();
      
      doc.fontSize(14).text(`${index + 1}. ${task.title}`, { underline: true });
      doc.fontSize(10);
      doc.text(`Tipo: ${task.type} | Prioridad: ${task.priority} | Estado: ${task.status}`);
      doc.text(`Ubicación: ${task.location}`);
      doc.text(`Asignado a: ${task.assignedTo?.name || 'Sin asignar'}`);
      doc.text(`Fecha: ${task.scheduledDate.toLocaleDateString('es-CO')}`);
      
      if (index < tasks.length - 1) {
        doc.moveDown(0.5);
        doc.strokeColor('#cccccc').lineWidth(0.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      }
    });

    doc.end();
  } catch (error) {
    console.error('Error exportando a PDF:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// ==================== NUEVOS REPORTES ROBUSTOS ====================

// Reporte de Contratistas con filtros avanzados
router.post('/contractors', auth, async (req, res) => {
  try {
    const { specialty, isAvailable, isActive, minRating, search } = req.body;
    
    const filter = {};
    if (specialty) filter.specialty = specialty;
    if (isAvailable !== undefined && isAvailable !== '') {
      filter.isAvailable = isAvailable === 'true' || isAvailable === true;
    }
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }
    if (minRating) filter.rating = { $gte: parseFloat(minRating) };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { idNumber: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const contractors = await Contractor.find(filter).sort({ name: 1 });
    
    // Agregar estadísticas de tareas para cada contratista
    const contractorsWithStats = await Promise.all(contractors.map(async (contractor) => {
      const tasks = await Task.find({ assignedTo: contractor._id });
      return {
        ...contractor.toObject(),
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'completada').length,
        pendingTasks: tasks.filter(t => t.status === 'pendiente').length
      };
    }));

    res.json(contractorsWithStats);
  } catch (error) {
    console.error('Error en reporte de contratistas:', error);
    res.status(500).json({ message: 'Error al generar reporte' });
  }
});

// Reporte de Turnos
router.post('/shifts', auth, async (req, res) => {
  try {
    const { isActive, dayOfWeek } = req.body;
    
    const filter = {};
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }
    if (dayOfWeek !== undefined && dayOfWeek !== '') filter.daysOfWeek = parseInt(dayOfWeek);

    const shifts = await Shift.find(filter)
      .populate('contractors', 'name specialty phone isAvailable')
      .sort({ startTime: 1 });

    res.json(shifts);
  } catch (error) {
    console.error('Error en reporte de turnos:', error);
    res.status(500).json({ message: 'Error al generar reporte' });
  }
});

// Reporte de Notificaciones con filtros avanzados
router.post('/notifications', auth, async (req, res) => {
  try {
    const { status, startDate, endDate, contractorId } = req.body;
    
    const filter = {};
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (contractorId) filter.contractor = contractorId;

    const notifications = await Notification.find(filter)
      .populate('task', 'title type priority')
      .populate('contractor', 'name phone specialty')
      .sort({ createdAt: -1 });

    res.json(notifications);
  } catch (error) {
    console.error('Error en reporte de notificaciones:', error);
    res.status(500).json({ message: 'Error al generar reporte' });
  }
});

// Reporte de Usuarios
router.post('/users', auth, async (req, res) => {
  try {
    const { role, isActive } = req.body;
    
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const users = await User.find(filter).select('-password').sort({ name: 1 });

    res.json(users);
  } catch (error) {
    console.error('Error en reporte de usuarios:', error);
    res.status(500).json({ message: 'Error al generar reporte' });
  }
});

// ==================== EXPORTACIÓN A CSV ====================

// Exportar Tareas a CSV
router.post('/export/tasks/csv', auth, async (req, res) => {
  try {
    const { startDate, endDate, status, priority, type } = req.body;
    
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (type) filter.type = type;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 });

    const data = tasks.map(task => ({
      ID: task._id.toString(),
      Título: task.title,
      Descripción: task.description,
      Tipo: task.type,
      Prioridad: task.priority,
      Estado: task.status,
      Ubicación: task.location,
      'Asignado a': task.assignedTo?.name || 'Sin asignar',
      Especialidad: task.assignedTo?.specialty || '-',
      'Teléfono': task.assignedTo?.phone || '-',
      'Fecha Creación': new Date(task.createdAt).toLocaleString('es-CO'),
      'Fecha Programada': new Date(task.scheduledDate).toLocaleString('es-CO'),
      'Duración Estimada (min)': task.estimatedDuration,
      'Duración Real (min)': task.actualDuration || '-',
      'Asignado por': task.assignedBy?.name || '-'
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=tareas_${Date.now()}.csv`);
    res.send('\uFEFF' + csv); // BOM para UTF-8
  } catch (error) {
    console.error('Error exportando a CSV:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// Exportar Contratistas a CSV
router.post('/export/contractors/csv', auth, async (req, res) => {
  try {
    const { specialty, isAvailable, isActive } = req.body;
    
    const filter = {};
    if (specialty) filter.specialty = specialty;
    if (isAvailable !== undefined && isAvailable !== '') {
      filter.isAvailable = isAvailable === 'true' || isAvailable === true;
    }
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const contractors = await Contractor.find(filter).sort({ name: 1 });
    
    const contractorsWithStats = await Promise.all(contractors.map(async (contractor) => {
      const tasks = await Task.find({ assignedTo: contractor._id });
      return {
        ID: contractor._id.toString(),
        Nombre: contractor.name,
        'Documento': contractor.idNumber,
        Teléfono: contractor.phone,
        Email: contractor.email || '-',
        Especialidad: contractor.specialty,
        Disponible: contractor.isAvailable ? 'Sí' : 'No',
        Activo: contractor.isActive ? 'Sí' : 'No',
        Calificación: contractor.rating || '-',
        'Total Tareas': tasks.length,
        'Tareas Completadas': tasks.filter(t => t.status === 'completada').length,
        'Tareas Pendientes': tasks.filter(t => t.status === 'pendiente').length,
        'Contacto Emergencia': contractor.emergencyContactName || '-',
        'Teléfono Emergencia': contractor.emergencyContactPhone || '-',
        'Fecha Registro': new Date(contractor.createdAt).toLocaleDateString('es-CO')
      };
    }));

    const parser = new Parser();
    const csv = parser.parse(contractorsWithStats);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=contratistas_${Date.now()}.csv`);
    res.send('\uFEFF' + csv);
  } catch (error) {
    console.error('Error exportando a CSV:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// Exportar Turnos a CSV
router.post('/export/shifts/csv', auth, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const filter = {};
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const shifts = await Shift.find(filter)
      .populate('contractors', 'name specialty')
      .sort({ startTime: 1 });

    const daysMap = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    
    const data = shifts.map(shift => ({
      ID: shift._id.toString(),
      Nombre: shift.name,
      'Hora Inicio': shift.startTime,
      'Hora Fin': shift.endTime,
      'Días de Semana': shift.daysOfWeek.map(d => daysMap[d]).join(', '),
      'Cantidad Contratistas': shift.contractors.length,
      Contratistas: shift.contractors.map(c => c.name).join(', '),
      Activo: shift.isActive ? 'Sí' : 'No',
      'Fecha Creación': new Date(shift.createdAt).toLocaleDateString('es-CO')
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=turnos_${Date.now()}.csv`);
    res.send('\uFEFF' + csv);
  } catch (error) {
    console.error('Error exportando a CSV:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// Exportar Notificaciones a CSV
router.post('/export/notifications/csv', auth, async (req, res) => {
  try {
    const { status, startDate, endDate } = req.body;
    
    const filter = {};
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const notifications = await Notification.find(filter)
      .populate('task', 'title type priority')
      .populate('contractor', 'name phone')
      .sort({ createdAt: -1 });

    const data = notifications.map(notif => ({
      ID: notif._id.toString(),
      Tarea: notif.task?.title || '-',
      'Tipo Tarea': notif.task?.type || '-',
      Prioridad: notif.task?.priority || '-',
      Contratista: notif.contractor?.name || '-',
      Teléfono: notif.phone,
      Estado: notif.status,
      'Fecha Creación': new Date(notif.createdAt).toLocaleString('es-CO'),
      'Fecha Envío': notif.sentAt ? new Date(notif.sentAt).toLocaleString('es-CO') : '-',
      'Fecha Entrega': notif.deliveredAt ? new Date(notif.deliveredAt).toLocaleString('es-CO') : '-',
      'Fecha Lectura': notif.readAt ? new Date(notif.readAt).toLocaleString('es-CO') : '-',
      Reintentos: notif.retryCount,
      'Mensaje Error': notif.errorMessage || '-'
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=notificaciones_${Date.now()}.csv`);
    res.send('\uFEFF' + csv);
  } catch (error) {
    console.error('Error exportando a CSV:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// Exportar Usuarios a CSV
router.post('/export/users/csv', auth, async (req, res) => {
  try {
    const { role, isActive } = req.body;
    
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const users = await User.find(filter).select('-password').sort({ name: 1 });

    const data = users.map(user => ({
      ID: user._id.toString(),
      Nombre: user.name,
      Email: user.email,
      Rol: user.role,
      Teléfono: user.phone || '-',
      Activo: user.isActive ? 'Sí' : 'No',
      'Fecha Registro': new Date(user.createdAt).toLocaleDateString('es-CO')
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=usuarios_${Date.now()}.csv`);
    res.send('\uFEFF' + csv);
  } catch (error) {
    console.error('Error exportando a CSV:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// ==================== EXPORTACIÓN PDF MEJORADA ====================

// Exportar Contratistas a PDF
router.post('/export/contractors/pdf', auth, async (req, res) => {
  try {
    const { specialty, isAvailable, isActive } = req.body;
    
    const filter = {};
    if (specialty) filter.specialty = specialty;
    if (isAvailable !== undefined && isAvailable !== '') {
      filter.isAvailable = isAvailable === 'true' || isAvailable === true;
    }
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const contractors = await Contractor.find(filter).sort({ name: 1 });

    const doc = new PDFDocument({ margin: 50, size: 'LETTER' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=contratistas_${Date.now()}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Reporte de Contratistas', { align: 'center', underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    doc.fontSize(10).text(`Total: ${contractors.length} contratistas`, { align: 'center' });
    doc.moveDown(1.5);

    // Contractors
    contractors.forEach((contractor, index) => {
      if (index > 0) {
        doc.moveDown(0.5);
        doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
      }
      
      doc.fontSize(12).fillColor('#2563eb').text(`${index + 1}. ${contractor.name}`, { underline: true });
      doc.fontSize(10).fillColor('#000000');
      doc.text(`Documento: ${contractor.idNumber} | Especialidad: ${contractor.specialty}`);
      doc.text(`Teléfono: ${contractor.phone} | Email: ${contractor.email || 'No especificado'}`);
      doc.text(`Estado: ${contractor.isActive ? '✓ Activo' : '✗ Inactivo'} | Disponible: ${contractor.isAvailable ? '✓ Sí' : '✗ No'}`);
      if (contractor.rating > 0) {
        doc.text(`Calificación: ${'⭐'.repeat(Math.round(contractor.rating))} (${contractor.rating.toFixed(1)})`);
      }
    });

    doc.end();
  } catch (error) {
    console.error('Error exportando a PDF:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// Exportar Notificaciones a PDF
router.post('/export/notifications/pdf', auth, async (req, res) => {
  try {
    const { status, startDate, endDate } = req.body;
    
    const filter = {};
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const notifications = await Notification.find(filter)
      .populate('task', 'title type priority')
      .populate('contractor', 'name phone')
      .sort({ createdAt: -1 })
      .limit(100); // Limitar para evitar PDFs muy grandes

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=notificaciones_${Date.now()}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Reporte de Notificaciones', { align: 'center', underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    doc.fontSize(10).text(`Total: ${notifications.length} notificaciones`, { align: 'center' });
    doc.moveDown(1.5);

    // Notifications
    notifications.forEach((notif, index) => {
      if (index > 0) {
        doc.moveDown(0.3);
        doc.strokeColor('#e0e0e0').lineWidth(0.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.3);
      }
      
      const statusColor = notif.status === 'enviado' ? '#16a34a' : 
                         notif.status === 'fallido' ? '#dc2626' : '#64748b';
      
      doc.fontSize(11).fillColor('#000000').text(`${index + 1}. ${notif.contractor?.name || 'Sin contratista'}`);
      doc.fontSize(9);
      doc.text(`Tarea: ${notif.task?.title || 'N/A'} | ${notif.phone}`);
      doc.fillColor(statusColor).text(`Estado: ${notif.status.toUpperCase()}`, { continued: true });
      doc.fillColor('#000000').text(` | Creado: ${new Date(notif.createdAt).toLocaleString('es-CO')}`);
      if (notif.sentAt) {
        doc.text(`Enviado: ${new Date(notif.sentAt).toLocaleString('es-CO')}`);
      }
      if (notif.errorMessage) {
        doc.fillColor('#dc2626').text(`Error: ${notif.errorMessage}`);
        doc.fillColor('#000000');
      }
    });

    doc.end();
  } catch (error) {
    console.error('Error exportando a PDF:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// Exportar Turnos a PDF
router.post('/export/shifts/pdf', auth, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const filter = {};
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const shifts = await Shift.find(filter)
      .populate('contractors', 'name specialty phone')
      .sort({ startTime: 1 });

    const doc = new PDFDocument({ margin: 50, size: 'LETTER' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=turnos_${Date.now()}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Reporte de Turnos', { align: 'center', underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    doc.fontSize(10).text(`Total: ${shifts.length} turnos`, { align: 'center' });
    doc.moveDown(1.5);

    const daysMap = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

    shifts.forEach((shift, index) => {
      if (index > 0) {
        doc.moveDown(0.5);
        doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
      }
      
      doc.fontSize(12).fillColor('#9333ea').text(`${index + 1}. ${shift.name}`, { underline: true });
      doc.fontSize(10).fillColor('#000000');
      doc.text(`Horario: ${shift.startTime} - ${shift.endTime}`);
      doc.text(`Días: ${shift.daysOfWeek.map(d => daysMap[d]).join(', ')}`);
      doc.text(`Contratistas asignados: ${shift.contractors.length}`);
      
      if (shift.contractors.length > 0) {
        doc.fontSize(9).fillColor('#64748b');
        shift.contractors.forEach((contractor, i) => {
          doc.text(`  ${i + 1}. ${contractor.name} (${contractor.specialty}) - ${contractor.phone}`);
        });
        doc.fillColor('#000000').fontSize(10);
      }
      
      doc.text(`Estado: ${shift.isActive ? '✓ Activo' : '✗ Inactivo'}`);
    });

    doc.end();
  } catch (error) {
    console.error('Error exportando a PDF:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// Exportar Usuarios a PDF
router.post('/export/users/pdf', auth, async (req, res) => {
  try {
    const { role, isActive } = req.body;
    
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const users = await User.find(filter).select('-password').sort({ name: 1 });

    const doc = new PDFDocument({ margin: 50, size: 'LETTER' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=usuarios_${Date.now()}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Reporte de Usuarios', { align: 'center', underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    doc.fontSize(10).text(`Total: ${users.length} usuarios`, { align: 'center' });
    doc.moveDown(1.5);

    const roleColors = {
      admin: '#dc2626',
      coordinator: '#f59e0b',
      viewer: '#3b82f6'
    };

    const roleNames = {
      admin: 'Administrador',
      coordinator: 'Coordinador',
      viewer: 'Visualizador'
    };

    users.forEach((user, index) => {
      if (index > 0) {
        doc.moveDown(0.5);
        doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
      }
      
      const roleColor = roleColors[user.role] || '#000000';
      
      doc.fontSize(12).fillColor(roleColor).text(`${index + 1}. ${user.name}`, { underline: true });
      doc.fontSize(10).fillColor('#000000');
      doc.text(`Email: ${user.email}`);
      doc.text(`Rol: ${roleNames[user.role] || user.role}`);
      if (user.phone) {
        doc.text(`Teléfono: ${user.phone}`);
      }
      doc.text(`Estado: ${user.isActive ? '✓ Activo' : '✗ Inactivo'}`);
      doc.fontSize(9).fillColor('#64748b');
      doc.text(`Registrado: ${new Date(user.createdAt).toLocaleDateString('es-CO')}`);
      doc.fillColor('#000000').fontSize(10);
    });

    doc.end();
  } catch (error) {
    console.error('Error exportando a PDF:', error);
    res.status(500).json({ message: 'Error al exportar reporte' });
  }
});

// ==================== VISUALIZACIÓN DE PDF (INLINE) ====================

// Visualizar Tareas en PDF
router.post('/view/tasks/pdf', auth, async (req, res) => {
  try {
    const { startDate, endDate, status } = req.body;
    
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (status) filter.status = status;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name phone specialty')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 });

    const doc = new PDFDocument({ margin: 50 });

    // Cambiar a inline para visualización
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename=tareas.pdf');

    doc.pipe(res);

    // Title
    doc.fontSize(20).text('Reporte de Tareas', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generado: ${new Date().toLocaleDateString('es-CO')}`, { align: 'center' });
    doc.moveDown(2);

    // Tasks
    tasks.forEach((task, index) => {
      if (index > 0) doc.moveDown();
      
      doc.fontSize(14).text(`${index + 1}. ${task.title}`, { underline: true });
      doc.fontSize(10);
      doc.text(`Tipo: ${task.type} | Prioridad: ${task.priority} | Estado: ${task.status}`);
      doc.text(`Ubicación: ${task.location}`);
      doc.text(`Asignado a: ${task.assignedTo?.name || 'Sin asignar'}`);
      doc.text(`Fecha: ${task.scheduledDate.toLocaleDateString('es-CO')}`);
      
      if (index < tasks.length - 1) {
        doc.moveDown(0.5);
        doc.strokeColor('#cccccc').lineWidth(0.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      }
    });

    doc.end();
  } catch (error) {
    console.error('Error visualizando PDF:', error);
    res.status(500).json({ message: 'Error al visualizar reporte' });
  }
});

// Visualizar Contratistas en PDF
router.post('/view/contractors/pdf', auth, async (req, res) => {
  try {
    const { specialty, isAvailable, isActive } = req.body;
    
    const filter = {};
    if (specialty) filter.specialty = specialty;
    if (isAvailable !== undefined && isAvailable !== '') {
      filter.isAvailable = isAvailable === 'true' || isAvailable === true;
    }
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const contractors = await Contractor.find(filter).sort({ name: 1 });

    const doc = new PDFDocument({ margin: 50, size: 'LETTER' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename=contratistas.pdf');

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Reporte de Contratistas', { align: 'center', underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    doc.fontSize(10).text(`Total: ${contractors.length} contratistas`, { align: 'center' });
    doc.moveDown(1.5);

    // Contractors
    contractors.forEach((contractor, index) => {
      if (index > 0) {
        doc.moveDown(0.5);
        doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
      }
      
      doc.fontSize(12).fillColor('#2563eb').text(`${index + 1}. ${contractor.name}`, { underline: true });
      doc.fontSize(10).fillColor('#000000');
      doc.text(`Documento: ${contractor.idNumber} | Especialidad: ${contractor.specialty}`);
      doc.text(`Teléfono: ${contractor.phone} | Email: ${contractor.email || 'No especificado'}`);
      doc.text(`Estado: ${contractor.isActive ? '✓ Activo' : '✗ Inactivo'} | Disponible: ${contractor.isAvailable ? '✓ Sí' : '✗ No'}`);
      if (contractor.rating > 0) {
        doc.text(`Calificación: ${'⭐'.repeat(Math.round(contractor.rating))} (${contractor.rating.toFixed(1)})`);
      }
    });

    doc.end();
  } catch (error) {
    console.error('Error visualizando PDF:', error);
    res.status(500).json({ message: 'Error al visualizar reporte' });
  }
});

// Visualizar Notificaciones en PDF
router.post('/view/notifications/pdf', auth, async (req, res) => {
  try {
    const { status, startDate, endDate } = req.body;
    
    const filter = {};
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const notifications = await Notification.find(filter)
      .populate('task', 'title type priority')
      .populate('contractor', 'name phone')
      .sort({ createdAt: -1 })
      .limit(100);

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename=notificaciones.pdf');

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Reporte de Notificaciones', { align: 'center', underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    doc.fontSize(10).text(`Total: ${notifications.length} notificaciones`, { align: 'center' });
    doc.moveDown(1.5);

    // Notifications
    notifications.forEach((notif, index) => {
      if (index > 0) {
        doc.moveDown(0.3);
        doc.strokeColor('#e0e0e0').lineWidth(0.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.3);
      }
      
      const statusColor = notif.status === 'enviado' ? '#16a34a' : 
                         notif.status === 'fallido' ? '#dc2626' : '#64748b';
      
      doc.fontSize(11).fillColor('#000000').text(`${index + 1}. ${notif.contractor?.name || 'Sin contratista'}`);
      doc.fontSize(9);
      doc.text(`Tarea: ${notif.task?.title || 'N/A'} | ${notif.phone}`);
      doc.fillColor(statusColor).text(`Estado: ${notif.status.toUpperCase()}`, { continued: true });
      doc.fillColor('#000000').text(` | Creado: ${new Date(notif.createdAt).toLocaleString('es-CO')}`);
      if (notif.sentAt) {
        doc.text(`Enviado: ${new Date(notif.sentAt).toLocaleString('es-CO')}`);
      }
      if (notif.errorMessage) {
        doc.fillColor('#dc2626').text(`Error: ${notif.errorMessage}`);
        doc.fillColor('#000000');
      }
    });

    doc.end();
  } catch (error) {
    console.error('Error visualizando PDF:', error);
    res.status(500).json({ message: 'Error al visualizar reporte' });
  }
});

// Visualizar Turnos en PDF
router.post('/view/shifts/pdf', auth, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const filter = {};
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const shifts = await Shift.find(filter)
      .populate('contractors', 'name specialty phone')
      .sort({ startTime: 1 });

    const doc = new PDFDocument({ margin: 50, size: 'LETTER' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename=turnos.pdf');

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Reporte de Turnos', { align: 'center', underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    doc.fontSize(10).text(`Total: ${shifts.length} turnos`, { align: 'center' });
    doc.moveDown(1.5);

    const daysMap = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

    // Shifts
    shifts.forEach((shift, index) => {
      if (index > 0) {
        doc.moveDown(0.5);
        doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
      }
      
      doc.fontSize(12).fillColor('#9333ea').text(`${index + 1}. ${shift.name}`, { underline: true });
      doc.fontSize(10).fillColor('#000000');
      doc.text(`Horario: ${shift.startTime} - ${shift.endTime}`);
      doc.text(`Días: ${shift.daysOfWeek.map(d => daysMap[d]).join(', ')}`);
      doc.text(`Contratistas asignados: ${shift.contractors.length}`);
      
      if (shift.contractors.length > 0) {
        doc.fontSize(9).fillColor('#64748b');
        shift.contractors.forEach((contractor, i) => {
          doc.text(`  ${i + 1}. ${contractor.name} (${contractor.specialty}) - ${contractor.phone}`);
        });
        doc.fillColor('#000000').fontSize(10);
      }
      
      doc.text(`Estado: ${shift.isActive ? '✓ Activo' : '✗ Inactivo'}`);
    });

    doc.end();
  } catch (error) {
    console.error('Error visualizando PDF:', error);
    res.status(500).json({ message: 'Error al visualizar reporte' });
  }
});

// Visualizar Usuarios en PDF
router.post('/view/users/pdf', auth, async (req, res) => {
  try {
    const { role, isActive } = req.body;
    
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const users = await User.find(filter).select('-password').sort({ name: 1 });

    const doc = new PDFDocument({ margin: 50, size: 'LETTER' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename=usuarios.pdf');

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Reporte de Usuarios', { align: 'center', underline: true });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Generado: ${new Date().toLocaleString('es-CO')}`, { align: 'center' });
    doc.fontSize(10).text(`Total: ${users.length} usuarios`, { align: 'center' });
    doc.moveDown(1.5);

    const roleColors = {
      admin: '#dc2626',
      coordinator: '#f59e0b',
      viewer: '#3b82f6'
    };

    const roleNames = {
      admin: 'Administrador',
      coordinator: 'Coordinador',
      viewer: 'Visualizador'
    };

    // Users
    users.forEach((user, index) => {
      if (index > 0) {
        doc.moveDown(0.5);
        doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
      }
      
      const roleColor = roleColors[user.role] || '#000000';
      
      doc.fontSize(12).fillColor(roleColor).text(`${index + 1}. ${user.name}`, { underline: true });
      doc.fontSize(10).fillColor('#000000');
      doc.text(`Email: ${user.email}`);
      doc.text(`Rol: ${roleNames[user.role] || user.role}`);
      if (user.phone) {
        doc.text(`Teléfono: ${user.phone}`);
      }
      doc.text(`Estado: ${user.isActive ? '✓ Activo' : '✗ Inactivo'}`);
      doc.fontSize(9).fillColor('#64748b');
      doc.text(`Registrado: ${new Date(user.createdAt).toLocaleDateString('es-CO')}`);
      doc.fillColor('#000000').fontSize(10);
    });

    doc.end();
  } catch (error) {
    console.error('Error visualizando PDF:', error);
    res.status(500).json({ message: 'Error al visualizar reporte' });
  }
});

// ===== REPORTES DE INVENTARIO =====

// Reporte de inventario por rango de fechas
router.post('/inventory', auth, async (req, res) => {
  try {
    const { categoria, estado, esPerecedero, startDate, endDate } = req.body;
    
    const filter = {};
    if (categoria) filter.categoria = categoria;
    if (estado) filter.estado = estado;
    if (esPerecedero !== undefined) filter.esPerecedero = esPerecedero;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const items = await Inventory.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte de inventario' });
  }
});

// Exportar inventario a Excel
router.post('/export/inventory/excel', auth, async (req, res) => {
  try {
    const { categoria, estado } = req.body;
    
    const filter = {};
    if (categoria) filter.categoria = categoria;
    if (estado) filter.estado = estado;

    const items = await Inventory.find(filter).populate('createdBy', 'name').sort({ nombre: 1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventario');

    worksheet.columns = [
      { header: 'Nombre', key: 'nombre', width: 30 },
      { header: 'Categoría', key: 'categoria', width: 15 },
      { header: 'Cantidad', key: 'cantidad', width: 12 },
      { header: 'Unidad', key: 'unidad', width: 15 },
      { header: 'Proveedor', key: 'proveedor', width: 25 },
      { header: 'Estado', key: 'estado', width: 15 },
      { header: 'Perecedero', key: 'perecedero', width: 12 },
      { header: 'Vencimiento', key: 'vencimiento', width: 15 },
      { header: 'Costo', key: 'costo', width: 12 },
      { header: 'Valor Total', key: 'valorTotal', width: 15 },
    ];

    items.forEach(item => {
      worksheet.addRow({
        nombre: item.nombre,
        categoria: item.categoria,
        cantidad: item.cantidadDisponible,
        unidad: item.unidadMedida,
        proveedor: item.proveedor,
        estado: item.estado,
        perecedero: item.esPerecedero ? 'Sí' : 'No',
        vencimiento: item.fechaVencimiento ? new Date(item.fechaVencimiento).toLocaleDateString('es-CO') : '-',
        costo: `$${item.costoUnitario.toLocaleString()}`,
        valorTotal: `$${(item.cantidadDisponible * item.costoUnitario).toLocaleString()}`
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF10B981' }
    };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=inventario.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar inventario' });
  }
});

// Exportar inventario a CSV
router.post('/export/inventory/csv', auth, async (req, res) => {
  try {
    const { categoria, estado } = req.body;
    
    const filter = {};
    if (categoria) filter.categoria = categoria;
    if (estado) filter.estado = estado;

    const items = await Inventory.find(filter).sort({ nombre: 1 });

    const fields = [
      { label: 'Nombre', value: 'nombre' },
      { label: 'Categoría', value: 'categoria' },
      { label: 'Cantidad', value: 'cantidadDisponible' },
      { label: 'Unidad', value: 'unidadMedida' },
      { label: 'Proveedor', value: 'proveedor' },
      { label: 'Estado', value: 'estado' },
      { label: 'Perecedero', value: 'esPerecedero' },
      { label: 'Costo', value: 'costoUnitario' }
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(items);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=inventario.csv');
    res.send('\uFEFF' + csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar inventario' });
  }
});

// ===== REPORTES DE ENTREGAS =====

// Reporte de entregas por rango de fechas
router.post('/deliveries', auth, async (req, res) => {
  try {
    const { estado, prioridad, tipoEntrega, startDate, endDate } = req.body;
    
    const filter = {};
    if (estado) filter.estado = estado;
    if (prioridad) filter.prioridad = prioridad;
    if (tipoEntrega) filter.tipoEntrega = tipoEntrega;
    if (startDate || endDate) {
      filter.fechaProgramada = {};
      if (startDate) filter.fechaProgramada.$gte = new Date(startDate);
      if (endDate) filter.fechaProgramada.$lte = new Date(endDate);
    }

    const deliveries = await Delivery.find(filter)
      .populate('responsable', 'name email')
      .populate('items.inventoryItem', 'nombre categoria')
      .populate('createdBy', 'name email')
      .sort({ fechaProgramada: -1 });

    res.json(deliveries);
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte de entregas' });
  }
});

// Exportar entregas a Excel
router.post('/export/deliveries/excel', auth, async (req, res) => {
  try {
    const { estado, prioridad } = req.body;
    
    const filter = {};
    if (estado) filter.estado = estado;
    if (prioridad) filter.prioridad = prioridad;

    const deliveries = await Delivery.find(filter)
      .populate('responsable', 'name')
      .populate('items.inventoryItem', 'nombre')
      .sort({ fechaProgramada: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Entregas');

    worksheet.columns = [
      { header: 'Número', key: 'numero', width: 20 },
      { header: 'Beneficiario', key: 'beneficiario', width: 30 },
      { header: 'Identificación', key: 'identificacion', width: 15 },
      { header: 'Dirección', key: 'direccion', width: 35 },
      { header: 'Teléfono', key: 'telefono', width: 15 },
      { header: 'Tipo', key: 'tipo', width: 15 },
      { header: 'Prioridad', key: 'prioridad', width: 12 },
      { header: 'Estado', key: 'estado', width: 15 },
      { header: 'Fecha Programada', key: 'fechaProgramada', width: 18 },
      { header: 'Responsable', key: 'responsable', width: 25 },
      { header: 'Items', key: 'items', width: 50 }
    ];

    deliveries.forEach(delivery => {
      const itemsList = delivery.items.map(item => 
        `${item.inventoryItem?.nombre || 'N/A'} (${item.cantidad} ${item.unidadMedida})`
      ).join(', ');

      worksheet.addRow({
        numero: delivery.numeroEntrega,
        beneficiario: delivery.beneficiario?.nombre,
        identificacion: delivery.beneficiario?.identificacion,
        direccion: delivery.beneficiario?.direccion,
        telefono: delivery.beneficiario?.telefono || '-',
        tipo: delivery.tipoEntrega,
        prioridad: delivery.prioridad,
        estado: delivery.estado,
        fechaProgramada: new Date(delivery.fechaProgramada).toLocaleDateString('es-CO'),
        responsable: delivery.responsable?.name || '-',
        items: itemsList
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF3B82F6' }
    };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=entregas.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar entregas' });
  }
});

// Exportar entregas a CSV
router.post('/export/deliveries/csv', auth, async (req, res) => {
  try {
    const { estado, prioridad } = req.body;
    
    const filter = {};
    if (estado) filter.estado = estado;
    if (prioridad) filter.prioridad = prioridad;

    const deliveries = await Delivery.find(filter)
      .populate('responsable', 'name')
      .sort({ fechaProgramada: -1 });

    const data = deliveries.map(d => ({
      numero: d.numeroEntrega,
      beneficiario: d.beneficiario?.nombre,
      identificacion: d.beneficiario?.identificacion,
      direccion: d.beneficiario?.direccion,
      tipo: d.tipoEntrega,
      prioridad: d.prioridad,
      estado: d.estado,
      fechaProgramada: new Date(d.fechaProgramada).toLocaleDateString('es-CO'),
      responsable: d.responsable?.name || '-'
    }));

    const fields = [
      { label: 'Número', value: 'numero' },
      { label: 'Beneficiario', value: 'beneficiario' },
      { label: 'Identificación', value: 'identificacion' },
      { label: 'Dirección', value: 'direccion' },
      { label: 'Tipo', value: 'tipo' },
      { label: 'Prioridad', value: 'prioridad' },
      { label: 'Estado', value: 'estado' },
      { label: 'Fecha', value: 'fechaProgramada' },
      { label: 'Responsable', value: 'responsable' }
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(data);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=entregas.csv');
    res.send('\uFEFF' + csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar entregas' });
  }
});

// ===== REPORTES DE PROVEEDORES =====

// Reporte de proveedores
router.post('/suppliers', auth, async (req, res) => {
  try {
    const { tipoProveedor, estado, startDate, endDate } = req.body;
    
    const filter = {};
    if (tipoProveedor) filter.tipoProveedor = tipoProveedor;
    if (estado) filter.estado = estado;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const suppliers = await Supplier.find(filter)
      .populate('createdBy', 'name email')
      .sort({ razonSocial: 1 });

    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte de proveedores' });
  }
});

// Exportar proveedores a Excel
router.post('/export/suppliers/excel', auth, async (req, res) => {
  try {
    const { tipoProveedor, estado } = req.body;
    
    const filter = {};
    if (tipoProveedor) filter.tipoProveedor = tipoProveedor;
    if (estado) filter.estado = estado;

    const suppliers = await Supplier.find(filter).sort({ razonSocial: 1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Proveedores');

    worksheet.columns = [
      { header: 'Nombre', key: 'nombre', width: 20 },
      { header: 'Apellido', key: 'apellido', width: 20 },
      { header: 'Razón Social', key: 'razonSocial', width: 35 },
      { header: 'NIT', key: 'nit', width: 15 },
      { header: 'Teléfono', key: 'telefono', width: 15 },
      { header: 'Correo', key: 'correo', width: 30 },
      { header: 'Contacto', key: 'contacto', width: 25 },
      { header: 'Tipo', key: 'tipo', width: 15 },
      { header: 'Estado', key: 'estado', width: 12 },
      { header: 'Calificación', key: 'calificacion', width: 12 },
      { header: 'Ciudad', key: 'ciudad', width: 20 }
    ];

    suppliers.forEach(supplier => {
      worksheet.addRow({
        nombre: supplier.nombre,
        apellido: supplier.apellido,
        razonSocial: supplier.razonSocial,
        nit: supplier.nit,
        telefono: supplier.telefono,
        correo: supplier.correoInstitucional,
        contacto: supplier.nombreContacto,
        tipo: supplier.tipoProveedor,
        estado: supplier.estado,
        calificacion: supplier.calificacion,
        ciudad: supplier.ciudad || '-'
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF9333EA' }
    };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=proveedores.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar proveedores' });
  }
});

// Exportar proveedores a CSV
router.post('/export/suppliers/csv', auth, async (req, res) => {
  try {
    const { tipoProveedor, estado } = req.body;
    
    const filter = {};
    if (tipoProveedor) filter.tipoProveedor = tipoProveedor;
    if (estado) filter.estado = estado;

    const suppliers = await Supplier.find(filter).sort({ razonSocial: 1 });

    const fields = [
      { label: 'Nombre', value: 'nombre' },
      { label: 'Apellido', value: 'apellido' },
      { label: 'Razón Social', value: 'razonSocial' },
      { label: 'NIT', value: 'nit' },
      { label: 'Teléfono', value: 'telefono' },
      { label: 'Correo', value: 'correoInstitucional' },
      { label: 'Contacto', value: 'nombreContacto' },
      { label: 'Tipo', value: 'tipoProveedor' },
      { label: 'Estado', value: 'estado' },
      { label: 'Calificación', value: 'calificacion' }
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(suppliers);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=proveedores.csv');
    res.send('\uFEFF' + csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar proveedores' });
  }
});

// ===== REPORTES DE BENEFICIARIOS =====

// Reporte de beneficiarios
router.post('/beneficiaries', auth, async (req, res) => {
  try {
    const { vulnerabilidad, estado, ciudad, startDate, endDate } = req.body;
    
    const filter = {};
    if (vulnerabilidad) filter.vulnerabilidad = vulnerabilidad;
    if (estado) filter.estado = estado;
    if (ciudad) filter['direccion.ciudad'] = ciudad;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const beneficiaries = await Beneficiary.find(filter)
      .populate('createdBy', 'name email')
      .sort({ nombre: 1 });

    res.json(beneficiaries);
  } catch (error) {
    res.status(500).json({ message: 'Error al generar reporte de beneficiarios' });
  }
});

// Exportar beneficiarios a Excel
router.post('/export/beneficiaries/excel', auth, async (req, res) => {
  try {
    const { vulnerabilidad, estado } = req.body;
    
    const filter = {};
    if (vulnerabilidad) filter.vulnerabilidad = vulnerabilidad;
    if (estado) filter.estado = estado;

    const beneficiaries = await Beneficiary.find(filter).sort({ nombre: 1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Beneficiarios');

    worksheet.columns = [
      { header: 'Identificación', key: 'identificacion', width: 15 },
      { header: 'Nombre', key: 'nombre', width: 20 },
      { header: 'Apellido', key: 'apellido', width: 20 },
      { header: 'Teléfono', key: 'telefono', width: 15 },
      { header: 'Correo', key: 'correo', width: 30 },
      { header: 'Dirección', key: 'direccion', width: 40 },
      { header: 'Barrio', key: 'barrio', width: 20 },
      { header: 'Ciudad', key: 'ciudad', width: 20 },
      { header: 'Familias', key: 'familias', width: 10 },
      { header: 'Vulnerabilidad', key: 'vulnerabilidad', width: 15 },
      { header: 'Estado', key: 'estado', width: 12 },
      { header: 'Entregas', key: 'entregas', width: 10 },
    ];

    beneficiaries.forEach(ben => {
      worksheet.addRow({
        identificacion: ben.identificacion,
        nombre: ben.nombre,
        apellido: ben.apellido,
        telefono: ben.telefono || '-',
        correo: ben.correo || '-',
        direccion: ben.direccion?.calle || '-',
        barrio: ben.direccion?.barrio || '-',
        ciudad: ben.direccion?.ciudad || '-',
        familias: ben.numeroFamiliares,
        vulnerabilidad: ben.vulnerabilidad,
        estado: ben.estado,
        entregas: ben.estadisticas?.totalEntregasRecibidas || 0
      });
    });

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFEC4899' }
    };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=beneficiarios.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar beneficiarios' });
  }
});

// Exportar beneficiarios a CSV
router.post('/export/beneficiaries/csv', auth, async (req, res) => {
  try {
    const { vulnerabilidad, estado } = req.body;
    
    const filter = {};
    if (vulnerabilidad) filter.vulnerabilidad = vulnerabilidad;
    if (estado) filter.estado = estado;

    const beneficiaries = await Beneficiary.find(filter).sort({ nombre: 1 });

    const data = beneficiaries.map(ben => ({
      identificacion: ben.identificacion,
      nombre: ben.nombre,
      apellido: ben.apellido,
      telefono: ben.telefono || '',
      correo: ben.correo || '',
      direccion: ben.direccion?.calle || '',
      barrio: ben.direccion?.barrio || '',
      ciudad: ben.direccion?.ciudad || '',
      familias: ben.numeroFamiliares,
      vulnerabilidad: ben.vulnerabilidad,
      estado: ben.estado,
      entregas: ben.estadisticas?.totalEntregasRecibidas || 0
    }));

    const fields = [
      { label: 'Identificación', value: 'identificacion' },
      { label: 'Nombre', value: 'nombre' },
      { label: 'Apellido', value: 'apellido' },
      { label: 'Teléfono', value: 'telefono' },
      { label: 'Correo', value: 'correo' },
      { label: 'Dirección', value: 'direccion' },
      { label: 'Barrio', value: 'barrio' },
      { label: 'Ciudad', value: 'ciudad' },
      { label: 'Familias', value: 'familias' },
      { label: 'Vulnerabilidad', value: 'vulnerabilidad' },
      { label: 'Estado', value: 'estado' },
      { label: 'Entregas', value: 'entregas' }
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(data);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=beneficiarios.csv');
    res.send('\uFEFF' + csv);
  } catch (error) {
    res.status(500).json({ message: 'Error al exportar beneficiarios' });
  }
});

// ==================== ANALYTICS AVANZADO ====================

// Endpoint: Tendencias temporales de tareas (últimos 6 meses)
router.get('/analytics/trends', auth, async (req, res) => {
  try {
    const { period = '6months' } = req.query;
    
    // Calcular fecha de inicio según período
    const now = new Date();
    let startDate = new Date();
    
    switch(period) {
      case '7days':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(now.getDate() - 30);
        break;
      case '3months':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case '6months':
        startDate.setMonth(now.getMonth() - 6);
        break;
      case '12months':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 6);
    }

    // Tendencia de tareas por día
    const trends = await Task.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          total: { $sum: 1 },
          completadas: {
            $sum: { $cond: [{ $eq: ['$status', 'completada'] }, 1, 0] }
          },
          pendientes: {
            $sum: { $cond: [{ $eq: ['$status', 'pendiente'] }, 1, 0] }
          },
          enProgreso: {
            $sum: { $cond: [{ $eq: ['$status', 'en_progreso'] }, 1, 0] }
          },
          criticas: {
            $sum: { $cond: [{ $eq: ['$priority', 'critica'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // Formatear datos para gráficos
    const formattedTrends = trends.map(item => ({
      date: new Date(item._id.year, item._id.month - 1, item._id.day).toISOString().split('T')[0],
      total: item.total,
      completadas: item.completadas,
      pendientes: item.pendientes,
      enProgreso: item.enProgreso,
      criticas: item.criticas
    }));

    res.json(formattedTrends);
  } catch (error) {
    console.error('Error en analytics/trends:', error);
    res.status(500).json({ message: 'Error al obtener tendencias' });
  }
});

// Endpoint: Heatmap de actividad por día/hora
router.get('/analytics/heatmap', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const heatmapData = await Task.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $project: {
          dayOfWeek: { $dayOfWeek: '$createdAt' }, // 1=Domingo, 7=Sábado
          hour: { $hour: '$createdAt' }
        }
      },
      {
        $group: {
          _id: { 
            day: '$dayOfWeek', 
            hour: '$hour' 
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.day': 1, '_id.hour': 1 }
      }
    ]);

    // Formatear para heatmap
    const formatted = heatmapData.map(item => ({
      day: item._id.day,
      hour: item._id.hour,
      value: item.count
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Error en analytics/heatmap:', error);
    res.status(500).json({ message: 'Error al obtener heatmap' });
  }
});

// Endpoint: Distribución por tipo y prioridad
router.get('/analytics/distribution', auth, async (req, res) => {
  try {
    // Distribución por tipo
    const byType = await Task.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          completadas: {
            $sum: { $cond: [{ $eq: ['$status', 'completada'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Distribución por prioridad
    const byPriority = await Task.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
          completadas: {
            $sum: { $cond: [{ $eq: ['$status', 'completada'] }, 1, 0] }
          }
        }
      }
    ]);

    // Distribución por estado
    const byStatus = await Task.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      byType: byType.map(t => ({ name: t._id, value: t.count, completadas: t.completadas })),
      byPriority: byPriority.map(p => ({ name: p._id, value: p.count, completadas: p.completadas })),
      byStatus: byStatus.map(s => ({ name: s._id, value: s.count }))
    });
  } catch (error) {
    console.error('Error en analytics/distribution:', error);
    res.status(500).json({ message: 'Error al obtener distribución' });
  }
});

// Endpoint: Comparativa de períodos (mes actual vs anterior)
router.get('/analytics/comparison', auth, async (req, res) => {
  try {
    const now = new Date();
    
    // Mes actual
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    // Mes anterior
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    // Métricas mes actual
    const currentStats = await Task.aggregate([
      {
        $match: {
          createdAt: { $gte: currentMonthStart, $lte: currentMonthEnd }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completadas: {
            $sum: { $cond: [{ $eq: ['$status', 'completada'] }, 1, 0] }
          },
          criticas: {
            $sum: { $cond: [{ $eq: ['$priority', 'critica'] }, 1, 0] }
          },
          avgDuration: {
            $avg: { $ifNull: ['$actualDuration', 0] }
          }
        }
      }
    ]);

    // Métricas mes anterior
    const previousStats = await Task.aggregate([
      {
        $match: {
          createdAt: { $gte: previousMonthStart, $lte: previousMonthEnd }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completadas: {
            $sum: { $cond: [{ $eq: ['$status', 'completada'] }, 1, 0] }
          },
          criticas: {
            $sum: { $cond: [{ $eq: ['$priority', 'critica'] }, 1, 0] }
          },
          avgDuration: {
            $avg: { $ifNull: ['$actualDuration', 0] }
          }
        }
      }
    ]);

    const current = currentStats[0] || { total: 0, completadas: 0, criticas: 0, avgDuration: 0 };
    const previous = previousStats[0] || { total: 0, completadas: 0, criticas: 0, avgDuration: 0 };

    // Calcular cambios porcentuales
    const calculateChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous * 100).toFixed(1);
    };

    res.json({
      current: {
        total: current.total,
        completadas: current.completadas,
        criticas: current.criticas,
        tasaCompletado: current.total > 0 ? (current.completadas / current.total * 100).toFixed(1) : 0,
        avgDuration: current.avgDuration.toFixed(1)
      },
      previous: {
        total: previous.total,
        completadas: previous.completadas,
        criticas: previous.criticas,
        tasaCompletado: previous.total > 0 ? (previous.completadas / previous.total * 100).toFixed(1) : 0,
        avgDuration: previous.avgDuration.toFixed(1)
      },
      changes: {
        total: calculateChange(current.total, previous.total),
        completadas: calculateChange(current.completadas, previous.completadas),
        criticas: calculateChange(current.criticas, previous.criticas),
        tasaCompletado: calculateChange(
          current.total > 0 ? current.completadas / current.total * 100 : 0,
          previous.total > 0 ? previous.completadas / previous.total * 100 : 0
        )
      }
    });
  } catch (error) {
    console.error('Error en analytics/comparison:', error);
    res.status(500).json({ message: 'Error al obtener comparación' });
  }
});

// Endpoint: Top contratistas con métricas
router.get('/analytics/top-contractors', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const topContractors = await Task.aggregate([
      {
        $match: {
          assignedTo: { $ne: null },
          status: 'completada'
        }
      },
      {
        $group: {
          _id: '$assignedTo',
          totalTasks: { $sum: 1 },
          avgDuration: { $avg: { $ifNull: ['$actualDuration', 0] } },
          criticalTasks: {
            $sum: { $cond: [{ $eq: ['$priority', 'critica'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { totalTasks: -1 }
      },
      {
        $limit: parseInt(limit)
      },
      {
        $lookup: {
          from: 'contractors',
          localField: '_id',
          foreignField: '_id',
          as: 'contractor'
        }
      },
      {
        $unwind: '$contractor'
      },
      {
        $project: {
          name: '$contractor.name',
          specialty: '$contractor.specialty',
          totalTasks: 1,
          avgDuration: { $round: ['$avgDuration', 1] },
          criticalTasks: 1,
          rating: '$contractor.rating'
        }
      }
    ]);

    res.json(topContractors);
  } catch (error) {
    console.error('Error en analytics/top-contractors:', error);
    res.status(500).json({ message: 'Error al obtener top contratistas' });
  }
});

module.exports = router;
