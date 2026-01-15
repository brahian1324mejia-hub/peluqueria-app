import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="bg-blue-900 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold">
            Bella Salon
          </Link>
          <div className="flex gap-6">
            <Link
              to="/"
              className="hover:text-red-400 transition-colors"
            >
              Inicio
            </Link>
            <Link
              to="/reservar"
              className="hover:text-red-400 transition-colors"
            >
              Reservar
            </Link>
            <Link
              to="/agenda"
              className="hover:text-red-400 transition-colors"
            >
              Profesionales
            </Link>
            <Link
              to="/admin"
              className="hover:text-red-400 transition-colors"
            >
              Admin
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
