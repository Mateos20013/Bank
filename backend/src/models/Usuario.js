const mongoose = require('mongoose');

// Schema simplificado que coincide exactamente con tu validador de MongoDB
const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true
  },
  apellido: {
    type: String,
    required: true
  },
  usuario: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  contrasena: {
    type: String,
    required: true,
    minlength: 6
  },
  saldo: {
    type: Number,
    required: true,
    default: 100.0,
    min: 0
  }
}, {
  collection: 'usuarios',
  strict: true,
  versionKey: false
});

// Método para formato del frontend
usuarioSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  return {
    _id: userObject._id,
    nombre: userObject.nombre,
    apellido: userObject.apellido,
    usuario: userObject.usuario,
    email: userObject.email,
    saldo: parseFloat(userObject.saldo),
    accountNumber: this.accountNumber
  };
};

// Virtual para número de cuenta
usuarioSchema.virtual('accountNumber').get(function() {
  if (!this._accountNumber) {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this._accountNumber = (timestamp.slice(-7) + random);
  }
  return this._accountNumber;
});

module.exports = mongoose.model('Usuario', usuarioSchema);
