const Joi = require('joi');

const validateRegistration = (req, res, next) => {
  const schema = Joi.object({
    nombre: Joi.string().min(2).max(50).required().messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede exceder 50 caracteres',
      'any.required': 'El nombre es obligatorio'
    }),
    apellido: Joi.string().min(2).max(50).required().messages({
      'string.min': 'El apellido debe tener al menos 2 caracteres',
      'string.max': 'El apellido no puede exceder 50 caracteres',
      'any.required': 'El apellido es obligatorio'
    }),
    usuario: Joi.string().min(3).max(20).alphanum().required().messages({
      'string.min': 'El usuario debe tener al menos 3 caracteres',
      'string.max': 'El usuario no puede exceder 20 caracteres',
      'string.alphanum': 'El usuario solo puede contener letras y números',
      'any.required': 'El usuario es obligatorio'
    }),
    email: Joi.string().required().messages({
      'any.required': 'El email es obligatorio'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'La contraseña debe tener al menos 6 caracteres',
      'any.required': 'La contraseña es obligatoria'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation error',
      message: error.details[0].message
    });
  }
  next();
};

const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    usuario: Joi.string().required().messages({
      'any.required': 'El usuario es obligatorio'
    }),
    password: Joi.string().required().messages({
      'any.required': 'La contraseña es obligatoria'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation error',
      message: error.details[0].message
    });
  }
  next();
};

const validateTransfer = (req, res, next) => {
  const schema = Joi.object({
    toUsername: Joi.string().min(3).required().messages({
      'string.min': 'El usuario debe tener al menos 3 caracteres',
      'any.required': 'El usuario destinatario es obligatorio'
    }),
    amount: Joi.number().positive().precision(2).required().messages({
      'number.positive': 'El monto debe ser positivo',
      'any.required': 'El monto es obligatorio'
    }),
    description: Joi.string().max(100).optional().messages({
      'string.max': 'La descripción no puede exceder 100 caracteres'
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation error',
      message: error.details[0].message
    });
  }
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateTransfer
};
