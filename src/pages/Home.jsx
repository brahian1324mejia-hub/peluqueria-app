import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { categories } from '../data/services'

export default function Home() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .is('deleted_at', null)
      .order('id')

    if (error) {
      console.error('Error cargando servicios:', error)
    } else {
      setServices(data)
    }
    setLoading(false)
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price)
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">Bella Salon</h1>
          <p className="text-xl mb-8">Tu belleza, nuestra pasion</p>
          <Link
            to="/reservar"
            className="bg-white text-red-600 px-8 py-3 rounded-full font-semibold hover:bg-red-100 transition-colors"
          >
            Reservar Cita
          </Link>
        </div>
      </section>

      {/* Servicios */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Nuestros Servicios
          </h2>

          {loading ? (
            <div className="text-center text-gray-500">Cargando servicios...</div>
          ) : (
            categories.map((category) => {
              const categoryServices = services.filter(
                (service) => service.category === category.id
              )
              if (categoryServices.length === 0) return null

              return (
                <div key={category.id} className="mb-12">
                  <h3 className="text-2xl font-semibold mb-6 text-red-600">
                    {category.name}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categoryServices.map((service) => (
                      <div
                        key={service.id}
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                      >
                        <h4 className="text-lg font-semibold text-gray-800">
                          {service.name}
                        </h4>
                        <p className="text-red-600 font-bold mt-2">
                          {formatPrice(service.price)}
                        </p>
                        <p className="text-gray-500 text-sm mt-1">
                          Duracion: {service.duration} min
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-red-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Lista para lucir increible?</h2>
          <p className="mb-8">Agenda tu cita ahora y deja que nuestros expertos te consientan</p>
          <Link
            to="/reservar"
            className="bg-white text-red-600 px-8 py-3 rounded-full font-semibold hover:bg-red-100 transition-colors"
          >
            Agendar Ahora
          </Link>
        </div>
      </section>
    </div>
  )
}
