import { supabase } from '../lib/supabase'

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '14:00', '14:30', '15:00', '15:30', '16:00',
  '16:30', '17:00', '17:30', '18:00'
]

/**
 * Convierte hora string "HH:MM" a minutos desde medianoche
 */
function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/**
 * Obtiene los slots ocupados para un profesional en una fecha
 * considerando la duración de cada servicio
 */
async function getBlockedSlots(professionalId, date) {
  const { data: appointments, error } = await supabase
    .from('appointments')
    .select('time, service_id, services(duration)')
    .eq('professional_id', professionalId)
    .eq('date', date)

  if (error) {
    console.error('Error cargando citas:', error)
    return []
  }

  const blockedSlots = new Set()

  appointments.forEach((apt) => {
    const startMinutes = timeToMinutes(apt.time)
    const duration = apt.services?.duration || 30
    const endMinutes = startMinutes + duration

    TIME_SLOTS.forEach((slot) => {
      const slotMinutes = timeToMinutes(slot)
      // El slot está bloqueado si cae dentro del rango de la cita
      if (slotMinutes >= startMinutes && slotMinutes < endMinutes) {
        blockedSlots.add(slot)
      }
    })
  })

  return Array.from(blockedSlots)
}

/**
 * Obtiene los slots disponibles para un profesional en una fecha
 */
async function getAvailableSlots(professionalId, date) {
  const blockedSlots = await getBlockedSlots(professionalId, date)
  return TIME_SLOTS.filter((slot) => !blockedSlots.includes(slot))
}

/**
 * Verifica si un slot específico está disponible
 */
async function isSlotAvailable(professionalId, date, time) {
  const blockedSlots = await getBlockedSlots(professionalId, date)
  return !blockedSlots.includes(time)
}

/**
 * Crea una nueva cita
 */
async function createAppointment(appointmentData) {
  const { professionalId, serviceId, clientName, clientPhone, date, time } = appointmentData

  // Verificar disponibilidad antes de crear
  const available = await isSlotAvailable(professionalId, date, time)
  if (!available) {
    return { success: false, error: 'El horario ya no está disponible' }
  }

  const { error } = await supabase.from('appointments').insert({
    professional_id: professionalId,
    service_id: serviceId,
    client_name: clientName,
    client_phone: clientPhone,
    date,
    time
  })

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}

/**
 * Obtiene las citas de un profesional
 */
async function getAppointmentsByProfessional(professionalId) {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('professional_id', professionalId)
    .order('date')
    .order('time')

  if (error) {
    return { success: false, error: error.message, data: [] }
  }

  return { success: true, data }
}

/**
 * Cancela una cita
 */
async function cancelAppointment(appointmentId) {
  const { error } = await supabase
    .from('appointments')
    .delete()
    .eq('id', appointmentId)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}

export const appointmentService = {
  TIME_SLOTS,
  getBlockedSlots,
  getAvailableSlots,
  isSlotAvailable,
  createAppointment,
  getAppointmentsByProfessional,
  cancelAppointment
}
