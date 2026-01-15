import { supabase } from '../lib/supabase'

/**
 * Verifica si un codigo corresponde a un administrador
 */
async function verifyAdmin(code) {
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .eq('code', code)
    .single()

  if (error || !data) {
    return { success: false, error: 'Codigo de administrador invalido' }
  }

  return { success: true, admin: data }
}

// ============ SERVICIOS ============

/**
 * Obtiene todos los servicios (incluyendo eliminados si se especifica)
 */
async function getAllServices(includeDeleted = false) {
  let query = supabase.from('services').select('*').order('id')

  if (!includeDeleted) {
    query = query.is('deleted_at', null)
  }

  const { data, error } = await query

  if (error) {
    return { success: false, error: error.message, data: [] }
  }

  return { success: true, data }
}

/**
 * Crea un nuevo servicio
 */
async function createService(serviceData) {
  const { name, price, duration, category } = serviceData

  const { data, error } = await supabase
    .from('services')
    .insert({ name, price: parseInt(price), duration: parseInt(duration), category })
    .select()
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

/**
 * Elimina un servicio (soft delete)
 */
async function deleteService(serviceId) {
  const { error } = await supabase
    .from('services')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', serviceId)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}

/**
 * Restaura un servicio eliminado
 */
async function restoreService(serviceId) {
  const { error } = await supabase
    .from('services')
    .update({ deleted_at: null })
    .eq('id', serviceId)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}

// ============ PROFESIONALES ============

/**
 * Obtiene todos los profesionales (incluyendo eliminados si se especifica)
 */
async function getAllProfessionals(includeDeleted = false) {
  let query = supabase.from('professionals').select('*').order('id')

  if (!includeDeleted) {
    query = query.is('deleted_at', null)
  }

  const { data, error } = await query

  if (error) {
    return { success: false, error: error.message, data: [] }
  }

  return { success: true, data }
}

/**
 * Crea un nuevo profesional
 */
async function createProfessional(professionalData) {
  const { name, code, specialties } = professionalData

  const { data, error } = await supabase
    .from('professionals')
    .insert({ name, code, specialties })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      return { success: false, error: 'El codigo ya existe' }
    }
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

/**
 * Elimina un profesional (soft delete)
 */
async function deleteProfessional(professionalId) {
  const { error } = await supabase
    .from('professionals')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', professionalId)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}

/**
 * Restaura un profesional eliminado
 */
async function restoreProfessional(professionalId) {
  const { error } = await supabase
    .from('professionals')
    .update({ deleted_at: null })
    .eq('id', professionalId)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}

// ============ CITAS ============

/**
 * Obtiene todas las citas con info de servicio y profesional
 */
async function getAllAppointments() {
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      services(id, name, price, deleted_at),
      professionals(id, name, deleted_at)
    `)
    .order('date', { ascending: false })
    .order('time')

  if (error) {
    return { success: false, error: error.message, data: [] }
  }

  return { success: true, data }
}

export const adminService = {
  verifyAdmin,
  getAllServices,
  createService,
  deleteService,
  restoreService,
  getAllProfessionals,
  createProfessional,
  deleteProfessional,
  restoreProfessional,
  getAllAppointments
}
