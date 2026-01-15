import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { categories } from '../data/services'
import { appointmentService } from '../services/appointmentService'

export default function Booking() {
  const [step, setStep] = useState(1)
  const [services, setServices] = useState([])
  const [professionals, setProfessionals] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [blockedSlots, setBlockedSlots] = useState([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [booking, setBooking] = useState({
    service: null,
    professional: null,
    date: '',
    time: '',
    clientName: '',
    clientPhone: ''
  })
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [servicesRes, professionalsRes] = await Promise.all([
      supabase.from('services').select('*').is('deleted_at', null).order('id'),
      supabase.from('professionals').select('*').is('deleted_at', null).order('id')
    ])

    if (servicesRes.data) setServices(servicesRes.data)
    if (professionalsRes.data) setProfessionals(professionalsRes.data)
    setLoading(false)
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price)
  }

  const availableProfessionals = booking.service
    ? professionals.filter((p) =>
        p.specialties.includes(booking.service.category)
      )
    : []

  const loadBlockedSlots = async (professionalId, date) => {
    setLoadingSlots(true)
    const blocked = await appointmentService.getBlockedSlots(professionalId, date)
    setBlockedSlots(blocked)
    setLoadingSlots(false)
  }

  const handleDateChange = (date) => {
    setBooking({ ...booking, date, time: '' })
    if (date && booking.professional) {
      loadBlockedSlots(booking.professional.id, date)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    const result = await appointmentService.createAppointment({
      professionalId: booking.professional.id,
      serviceId: booking.service.id,
      clientName: booking.clientName,
      clientPhone: booking.clientPhone,
      date: booking.date,
      time: booking.time
    })

    if (!result.success) {
      alert(result.error)
    } else {
      setSubmitted(true)
    }
    setSubmitting(false)
  }

  const getTodayDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-md">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-green-500 text-6xl mb-4">✓</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Cita Reservada!
            </h2>
            <div className="text-left bg-gray-50 rounded-lg p-4 mb-6">
              <p><strong>Servicio:</strong> {booking.service.name}</p>
              <p><strong>Profesional:</strong> {booking.professional.name}</p>
              <p><strong>Fecha:</strong> {booking.date}</p>
              <p><strong>Hora:</strong> {booking.time}</p>
              <p><strong>Precio:</strong> {formatPrice(booking.service.price)}</p>
            </div>
            <p className="text-gray-600 mb-4">
              Te esperamos, {booking.clientName}!
            </p>
            <button
              onClick={() => {
                setBooking({
                  service: null,
                  professional: null,
                  date: '',
                  time: '',
                  clientName: '',
                  clientPhone: ''
                })
                setStep(1)
                setSubmitted(false)
              }}
              className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
            >
              Nueva Reserva
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Reservar Cita
        </h1>

        {/* Progress */}
        <div className="flex justify-center mb-8">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= s
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-300 text-gray-600'
                }`}
              >
                {s}
              </div>
              {s < 4 && (
                <div
                  className={`w-12 h-1 ${
                    step > s ? 'bg-red-600' : 'bg-gray-300'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Step 1: Servicio */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Selecciona un servicio</h2>
              {categories.map((category) => {
                const categoryServices = services.filter(
                  (s) => s.category === category.id
                )
                if (categoryServices.length === 0) return null

                return (
                  <div key={category.id} className="mb-6">
                    <h3 className="text-lg font-medium text-red-600 mb-3">
                      {category.name}
                    </h3>
                    <div className="grid gap-3">
                      {categoryServices.map((service) => (
                        <button
                          key={service.id}
                          onClick={() => {
                            setBooking({ ...booking, service, professional: null })
                            setStep(2)
                          }}
                          className="flex justify-between items-center p-4 border rounded-lg hover:border-red-600 hover:bg-red-50 transition-colors text-left"
                        >
                          <div>
                            <p className="font-medium">{service.name}</p>
                            <p className="text-sm text-gray-500">
                              {service.duration} min
                            </p>
                          </div>
                          <p className="text-red-600 font-bold">
                            {formatPrice(service.price)}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Step 2: Profesional */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Selecciona un profesional</h2>
              <p className="text-gray-600 mb-4">
                Servicio: <strong>{booking.service?.name}</strong>
              </p>
              <div className="grid gap-3">
                {availableProfessionals.map((professional) => (
                  <button
                    key={professional.id}
                    onClick={() => {
                      setBooking({ ...booking, professional, date: '', time: '' })
                      setBlockedSlots([])
                      setStep(3)
                    }}
                    className="flex items-center p-4 border rounded-lg hover:border-red-600 hover:bg-red-50 transition-colors text-left"
                  >
                    <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center text-red-600 font-bold mr-4">
                      {professional.name.charAt(0)}
                    </div>
                    <p className="font-medium">{professional.name}</p>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep(1)}
                className="mt-4 text-gray-600 hover:text-red-600"
              >
                ← Volver
              </button>
            </div>
          )}

          {/* Step 3: Fecha y hora */}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Selecciona fecha y hora</h2>
              <p className="text-gray-600 mb-4">
                {booking.service?.name} con <strong>{booking.professional?.name}</strong>
              </p>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha
                </label>
                <input
                  type="date"
                  min={getTodayDate()}
                  value={booking.date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
                />
              </div>

              {booking.date && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hora {loadingSlots && <span className="text-gray-400">(cargando...)</span>}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {appointmentService.TIME_SLOTS.map((time) => {
                      const isBlocked = blockedSlots.includes(time)
                      return (
                        <button
                          key={time}
                          onClick={() => !isBlocked && setBooking({ ...booking, time })}
                          disabled={isBlocked || loadingSlots}
                          className={`p-2 rounded-lg border ${
                            booking.time === time
                              ? 'bg-red-600 text-white border-red-600'
                              : isBlocked
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed line-through'
                              : 'hover:border-red-600'
                          }`}
                        >
                          {time}
                        </button>
                      )
                    })}
                  </div>
                  {blockedSlots.length > 0 && (
                    <p className="text-sm text-gray-500 mt-2">
                      Los horarios tachados ya estan ocupados
                    </p>
                  )}
                </div>
              )}

              <div className="flex justify-between mt-6">
                <button
                  onClick={() => setStep(2)}
                  className="text-gray-600 hover:text-red-600"
                >
                  ← Volver
                </button>
                <button
                  onClick={() => setStep(4)}
                  disabled={!booking.date || !booking.time}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Datos del cliente */}
          {step === 4 && (
            <form onSubmit={handleSubmit}>
              <h2 className="text-xl font-semibold mb-4">Tus datos</h2>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p><strong>Servicio:</strong> {booking.service?.name}</p>
                <p><strong>Profesional:</strong> {booking.professional?.name}</p>
                <p><strong>Fecha:</strong> {booking.date}</p>
                <p><strong>Hora:</strong> {booking.time}</p>
                <p className="text-red-600 font-bold mt-2">
                  Total: {formatPrice(booking.service?.price || 0)}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tu nombre
                </label>
                <input
                  type="text"
                  required
                  value={booking.clientName}
                  onChange={(e) =>
                    setBooking({ ...booking, clientName: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
                  placeholder="Ingresa tu nombre"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tu telefono
                </label>
                <input
                  type="tel"
                  required
                  value={booking.clientPhone}
                  onChange={(e) =>
                    setBooking({ ...booking, clientPhone: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
                  placeholder="Ingresa tu telefono"
                />
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-gray-600 hover:text-red-600"
                >
                  ← Volver
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 disabled:bg-gray-400"
                >
                  {submitting ? 'Guardando...' : 'Confirmar Reserva'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
