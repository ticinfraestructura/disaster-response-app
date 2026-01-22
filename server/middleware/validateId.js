const mongoose = require('mongoose');

/**
 * Middleware para validar que un parámetro sea un ObjectId válido de MongoDB
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id) {
      return res.status(400).json({ 
        message: `El parámetro ${paramName} es requerido` 
      });
    }
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ 
        message: `El ${paramName} proporcionado no es válido` 
      });
    }
    
    next();
  };
};

module.exports = { validateObjectId };
