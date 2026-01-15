import { useState, useEffect } from 'react'
import { adminService } from '../services/adminService'
import { categories } from '../data/services'

export default function Admin() {
  const [admin, setAdmin] = useState(null)
  const [code, setCode] = useState('')
  const [loginError, setLoginError] = useState('')

  const [services, setServices] = useState([])
  const [professionals, setProfessionals] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)

  const [activeTab, setActiveTab] = useState('services')
  const [showDeleted, setShowDeleted] = useState(true)

  const [showServiceForm, setShowServiceForm] = useState(false)
  const [showProfessionalForm, setShowProfessionalForm] = useState(false)
  const [newService, setNewService] = useState({ name: '', price: '', duration: '', category: '' })
  const [newProfessional, setNewProfessional] = useState({ name: '', code: '', specialties: [] })
  const [submitting, setSubmitting] = useState(false)

  const loadData = async () => {
    setLoading(true)
    const [servicesRes, professionalsRes, appointmentsRes] = await Promise.all([
      adminService.getAllServices(showDeleted),
      adminService.getAllProfessionals(showDeleted),
      adminService.getAllAppointments()
    ])

    if (servicesRes.success) setServices(servicesRes.data)
    if (professionalsRes.success) setProfessionals(professionalsRes.data)
    if (appointmentsRes.success) setAppointments(appointmentsRes.data)
    setLoading(false)
  }

  useEffect(() => {
    if (admin) {
      loadData()
    }
  }, [admin, showDeleted])

  const handleLogin = async (e) => {
    e.preventDefault()
    const result = await adminService.verifyAdmin(code)
    if (result.success) {
      setAdmin(result.admin)
      setLoginError('')
    } else {
      setLoginError(result.error)
    }
  }

  const handleCreateService = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    const result = await adminService.createService(newService)
    if (result.success) {
      setNewService({ name: '', price: '', duration: '', category: '' })
      setShowServiceForm(false)
      loadData()
    } else {
      alert('Error: ' + result.error)
    }
    setSubmitting(false)
  }

  const handleDeleteService = async (id) => {
    if (!confirm('Seguro que deseas eliminar este servicio?')) return
    const result = await adminService.deleteService(id)
    if (result.success) {
      loadData()
    } else {
      alert('Error: ' + result.error)
    }
  }

  const handleRestoreService = async (id) => {
    const result = await adminService.restoreService(id)
    if (result.success) {
      loadData()
    } else {
      alert('Error: ' + result.error)
    }
  }

  const handleCreateProfessional = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    const result = await adminService.createProfessional(newProfessional)
    if (result.success) {
      setNewProfessional({ name: '', code: '', specialties: [] })
      setShowProfessionalForm(false)
      loadData()
    } else {
      alert('Error: ' + result.error)
    }
    setSubmitting(false)
  }

  const handleDeleteProfessional = async (id) => {
    if (!confirm('Seguro que deseas eliminar este profesional?')) return
    const result = await adminService.deleteProfessional(id)
    if (result.success) {
      loadData()
    } else {
      alert('Error: ' + result.error)
    }
  }

  const handleRestoreProfessional = async (id) => {
    const result = await adminService.restoreProfessional(id)
    if (result.success) {
      loadData()
    } else {
      alert('Error: ' + result.error)
    }
  }

  const toggleSpecialty = (specialty) => {
    const current = newProfessional.specialties
    if (current.includes(specialty)) {
      setNewProfessional({
        ...newProfessional,
        specialties: current.filter((s) => s !== specialty)
      })
    } else {
      setNewProfessional({
        ...newProfessional,
        specialties: [...current, specialty]
      })
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price)
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('es-CO', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Login Screen
  if (!admin) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-md">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
              Panel de Administracion
            </h1>
            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Codigo de administrador
                </label>
                <input
                  type="password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-800 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Ingresa el codigo"
                />
              </div>
              {loginError && (
                <p className="text-red-400 text-sm mb-4">{loginError}</p>
              )}
              <button
                type="submit"
                className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700"
              >
                Ingresar
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  // Admin Panel
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Panel de Administracion</h1>
            <p className="text-gray-500">Hola, {admin.name}</p>
          </div>
          <button
            onClick={() => {
              setAdmin(null)
              setCode('')
            }}
            className="text-gray-500 hover:text-red-600"
          >
            Cerrar sesion
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['services', 'professionals', 'appointments'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === tab
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-gray-500 hover:text-red-600'
              }`}
            >
              {tab === 'services' && 'Servicios'}
              {tab === 'professionals' && 'Profesionales'}
              {tab === 'appointments' && 'Citas'}
            </button>
          ))}
        </div>

        {/* Toggle eliminados */}
        {activeTab !== 'appointments' && (
          <div className="mb-4">
            <label className="flex items-center text-gray-500 cursor-pointer">
              <input
                type="checkbox"
                checked={showDeleted}
                onChange={(e) => setShowDeleted(e.target.checked)}
                className="mr-2"
              />
              Mostrar eliminados
            </label>
          </div>
        )}

        {loading ? (
          <p className="text-gray-500">Cargando...</p>
        ) : (
          <>
            {/* Tab Servicios */}
            {activeTab === 'services' && (
              <div>
                <button
                  onClick={() => setShowServiceForm(true)}
                  className="mb-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  + Nuevo Servicio
                </button>

                {showServiceForm && (
                  <div className="bg-white rounded-lg p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Crear Servicio</h3>
                    <form onSubmit={handleCreateService} className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-500 mb-1">Nombre</label>
                        <input
                          type="text"
                          required
                          value={newService.name}
                          onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                          className="w-full p-2 rounded bg-white text-gray-800 border border-gray-300"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-500 mb-1">Precio (COP)</label>
                        <input
                          type="number"
                          required
                          value={newService.price}
                          onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                          className="w-full p-2 rounded bg-white text-gray-800 border border-gray-300"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-500 mb-1">Duracion (min)</label>
                        <input
                          type="number"
                          required
                          value={newService.duration}
                          onChange={(e) => setNewService({ ...newService, duration: e.target.value })}
                          className="w-full p-2 rounded bg-white text-gray-800 border border-gray-300"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-500 mb-1">Categoria</label>
                        <select
                          required
                          value={newService.category}
                          onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                          className="w-full p-2 rounded bg-white text-gray-800 border border-gray-300"
                        >
                          <option value="">Seleccionar...</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-2 flex gap-2">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:bg-gray-600"
                        >
                          {submitting ? 'Guardando...' : 'Guardar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowServiceForm(false)}
                          className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-500"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="bg-white rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left text-gray-600">Nombre</th>
                        <th className="px-4 py-3 text-left text-gray-600">Precio</th>
                        <th className="px-4 py-3 text-left text-gray-600">Duracion</th>
                        <th className="px-4 py-3 text-left text-gray-600">Categoria</th>
                        <th className="px-4 py-3 text-left text-gray-600">Estado</th>
                        <th className="px-4 py-3 text-left text-gray-600">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map((service) => (
                        <tr key={service.id} className="border-t border-gray-200">
                          <td className="px-4 py-3 text-gray-800">{service.name}</td>
                          <td className="px-4 py-3 text-gray-800">{formatPrice(service.price)}</td>
                          <td className="px-4 py-3 text-gray-800">{service.duration} min</td>
                          <td className="px-4 py-3 text-gray-800 capitalize">{service.category}</td>
                          <td className="px-4 py-3">
                            {service.deleted_at ? (
                              <span className="bg-red-900 text-red-300 px-2 py-1 rounded text-sm">
                                Eliminado
                              </span>
                            ) : (
                              <span className="bg-green-900 text-green-300 px-2 py-1 rounded text-sm">
                                Activo
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {service.deleted_at ? (
                              <button
                                onClick={() => handleRestoreService(service.id)}
                                className="text-green-400 hover:text-green-300"
                              >
                                Restaurar
                              </button>
                            ) : (
                              <button
                                onClick={() => handleDeleteService(service.id)}
                                className="text-red-400 hover:text-red-300"
                              >
                                Eliminar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab Profesionales */}
            {activeTab === 'professionals' && (
              <div>
                <button
                  onClick={() => setShowProfessionalForm(true)}
                  className="mb-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  + Nuevo Profesional
                </button>

                {showProfessionalForm && (
                  <div className="bg-white rounded-lg p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Crear Profesional</h3>
                    <form onSubmit={handleCreateProfessional} className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-500 mb-1">Nombre</label>
                        <input
                          type="text"
                          required
                          value={newProfessional.name}
                          onChange={(e) => setNewProfessional({ ...newProfessional, name: e.target.value })}
                          className="w-full p-2 rounded bg-white text-gray-800 border border-gray-300"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-500 mb-1">Codigo de acceso</label>
                        <input
                          type="text"
                          required
                          value={newProfessional.code}
                          onChange={(e) => setNewProfessional({ ...newProfessional, code: e.target.value })}
                          className="w-full p-2 rounded bg-white text-gray-800 border border-gray-300"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm text-gray-500 mb-2">Especialidades</label>
                        <div className="flex flex-wrap gap-2">
                          {categories.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => toggleSpecialty(cat.id)}
                              className={`px-3 py-1 rounded ${
                                newProfessional.specialties.includes(cat.id)
                                  ? 'bg-red-600 text-white'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              {cat.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="col-span-2 flex gap-2">
                        <button
                          type="submit"
                          disabled={submitting || newProfessional.specialties.length === 0}
                          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:bg-gray-600"
                        >
                          {submitting ? 'Guardando...' : 'Guardar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowProfessionalForm(false)}
                          className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-500"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                <div className="bg-white rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left text-gray-600">Nombre</th>
                        <th className="px-4 py-3 text-left text-gray-600">Codigo</th>
                        <th className="px-4 py-3 text-left text-gray-600">Especialidades</th>
                        <th className="px-4 py-3 text-left text-gray-600">Estado</th>
                        <th className="px-4 py-3 text-left text-gray-600">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {professionals.map((prof) => (
                        <tr key={prof.id} className="border-t border-gray-200">
                          <td className="px-4 py-3 text-gray-800">{prof.name}</td>
                          <td className="px-4 py-3 text-gray-500 font-mono">{prof.code}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {prof.specialties.map((s) => (
                                <span key={s} className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs capitalize">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {prof.deleted_at ? (
                              <span className="bg-red-900 text-red-300 px-2 py-1 rounded text-sm">
                                Eliminado
                              </span>
                            ) : (
                              <span className="bg-green-900 text-green-300 px-2 py-1 rounded text-sm">
                                Activo
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {prof.deleted_at ? (
                              <button
                                onClick={() => handleRestoreProfessional(prof.id)}
                                className="text-green-400 hover:text-green-300"
                              >
                                Restaurar
                              </button>
                            ) : (
                              <button
                                onClick={() => handleDeleteProfessional(prof.id)}
                                className="text-red-400 hover:text-red-300"
                              >
                                Eliminar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab Citas */}
            {activeTab === 'appointments' && (
              <div className="bg-white rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-gray-600">Fecha</th>
                      <th className="px-4 py-3 text-left text-gray-600">Hora</th>
                      <th className="px-4 py-3 text-left text-gray-600">Cliente</th>
                      <th className="px-4 py-3 text-left text-gray-600">Servicio</th>
                      <th className="px-4 py-3 text-left text-gray-600">Profesional</th>
                      <th className="px-4 py-3 text-left text-gray-600">Precio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((apt) => (
                      <tr key={apt.id} className="border-t border-gray-200">
                        <td className="px-4 py-3 text-gray-800">{formatDate(apt.date)}</td>
                        <td className="px-4 py-3 text-gray-800">{apt.time?.slice(0, 5)}</td>
                        <td className="px-4 py-3">
                          <p className="text-gray-800">{apt.client_name}</p>
                          <p className="text-gray-500 text-sm">{apt.client_phone}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={apt.services?.deleted_at ? 'text-red-400' : 'text-gray-800'}>
                            {apt.services?.name || 'N/A'}
                          </span>
                          {apt.services?.deleted_at && (
                            <span className="ml-2 text-xs text-red-400">(eliminado)</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={apt.professionals?.deleted_at ? 'text-red-400' : 'text-gray-800'}>
                            {apt.professionals?.name || 'N/A'}
                          </span>
                          {apt.professionals?.deleted_at && (
                            <span className="ml-2 text-xs text-red-400">(eliminado)</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-800">
                          {apt.services?.price ? formatPrice(apt.services.price) : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {appointments.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No hay citas registradas</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
