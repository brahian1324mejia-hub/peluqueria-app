import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { appointmentService } from '../services/appointmentService'

export default function Agenda() {
  const [professionals, setProfessionals] = useState([])
  const [selectedProfessional, setSelectedProfessional] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [services, setServices] = useState([])
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)

  useEffect(() => {
    loadProfessionals()
  }, [])

  const loadProfessionals = async () => {
    const { data } = await supabase.from('professionals').select('*').is('deleted_at', null)
    if (data) setProfessionals(data)
    setLoading(false)
  }

  const loadAppointments = async (professionalId) => {
    const [appointmentsRes, servicesRes] = await Promise.all([
      appointmentService.getAppointmentsByProfessional(professionalId),
      supabase.from('services').select('*').is('deleted_at', null)
    ])

    if (appointmentsRes.success) setAppointments(appointmentsRes.data)
    if (servicesRes.data) setServices(servicesRes.data)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    const professional = professionals.find((p) => p.code === code)
    if (professional) {
      setSelectedProfessional(professional)
      await loadAppointments(professional.id)
      setError('')
    } else {
      setError('Codigo incorrecto')
    }
  }

  const handleCancel = async (appointmentId) => {
    if (!confirm('Seguro que deseas cancelar esta cita?')) return

    setCancelling(appointmentId)
    const result = await appointmentService.cancelAppointment(appointmentId)

    if (result.success) {
      setAppointments(appointments.filter((apt) => apt.id !== appointmentId))
    } else {
      alert('Error al cancelar: ' + result.error)
    }
    setCancelling(null)
  }

  const getServiceName = (serviceId) => {
    return services.find((s) => s.id === serviceId)?.name || 'Servicio'
  }

  const getServicePrice = (serviceId) => {
    const price = services.find((s) => s.id === serviceId)?.price || 0
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price)
  }

  const groupedByDate = appointments.reduce((acc, apt) => {
    if (!acc[apt.date]) {
      acc[apt.date] = []
    }
    acc[apt.date].push(apt)
    return acc
  }, {})

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    )
  }

  if (!selectedProfessional) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-md">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
              Acceso Profesionales
            </h1>
            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ingresa tu codigo
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
                  placeholder="Ej: maria123"
                />
              </div>
              {error && (
                <p className="text-red-500 text-sm mb-4">{error}</p>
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

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Mi Agenda</h1>
            <p className="text-gray-600">Hola, {selectedProfessional.name}</p>
          </div>
          <button
            onClick={() => {
              setSelectedProfessional(null)
              setCode('')
              setAppointments([])
            }}
            className="text-red-600 hover:text-red-700"
          >
            Cerrar sesion
          </button>
        </div>

        {Object.keys(groupedByDate).length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <p className="text-gray-500">No tienes citas programadas</p>
          </div>
        ) : (
          Object.entries(groupedByDate)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, apts]) => (
              <div key={date} className="mb-8">
                <h2 className="text-lg font-semibold text-red-600 mb-4 capitalize">
                  {formatDate(date)}
                </h2>
                <div className="space-y-4">
                  {apts
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((apt) => (
                      <div
                        key={apt.id}
                        className="bg-white rounded-lg shadow-md p-4"
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center">
                            <div className="bg-blue-100 text-red-600 font-bold px-4 py-2 rounded-lg mr-4">
                              {apt.time.slice(0, 5)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">
                                {apt.client_name}
                              </p>
                              <p className="text-sm text-gray-500">
                                {getServiceName(apt.service_id)}
                              </p>
                              <p className="text-sm text-gray-400">
                                Tel: {apt.client_phone}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-red-600 font-bold">
                              {getServicePrice(apt.service_id)}
                            </p>
                            <button
                              onClick={() => handleCancel(apt.id)}
                              disabled={cancelling === apt.id}
                              className="mt-2 text-sm text-gray-500 hover:text-red-600 disabled:text-gray-300"
                            >
                              {cancelling === apt.id ? 'Cancelando...' : 'Cancelar'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  )
}
