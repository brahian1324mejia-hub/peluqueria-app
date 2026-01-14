# Peluqueria App

Sistema de reserva de citas para peluqueria/barberia. Permite a los clientes agendar citas y a los profesionales gestionar su agenda.

## Tecnologias

- **Frontend:** React 18 + Vite
- **Estilos:** Tailwind CSS
- **Base de datos:** Supabase (PostgreSQL)
- **Routing:** React Router DOM

## Requisitos

- Node.js 20.19+ o 22.12+
- Cuenta en [Supabase](https://supabase.com)

## Instalacion

1. Clonar el repositorio:
```bash
git clone <url-del-repo>
cd peluqueria-app
```

2. Instalar dependencias:
```bash
npm install
```

3. Configurar variables de entorno:
```bash
cp .env.example .env
```

Editar `.env` con las credenciales de Supabase:
```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
```

4. Ejecutar en desarrollo:
```bash
npm run dev
```

## Configuracion de Supabase

### Crear tablas

Ejecutar en el SQL Editor de Supabase:

```sql
-- Tabla de servicios
CREATE TABLE services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price INTEGER NOT NULL,
  duration INTEGER NOT NULL,
  category VARCHAR(50) NOT NULL
);

-- Tabla de profesionales
CREATE TABLE professionals (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  specialties TEXT[] NOT NULL
);

-- Tabla de citas
CREATE TABLE appointments (
  id SERIAL PRIMARY KEY,
  professional_id INTEGER REFERENCES professionals(id),
  service_id INTEGER REFERENCES services(id),
  client_name VARCHAR(100) NOT NULL,
  client_phone VARCHAR(20) NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Datos iniciales

```sql
-- Servicios
INSERT INTO services (name, price, duration, category) VALUES
('Corte de cabello', 15000, 30, 'cabello'),
('Tinte de cabello', 45000, 90, 'cabello'),
('Cepillado', 20000, 45, 'cabello'),
('Peinado especial', 35000, 60, 'cabello'),
('Manicure', 18000, 45, 'unas'),
('Pedicure', 22000, 60, 'unas'),
('Unas acrilicas', 40000, 90, 'unas'),
('Limpieza facial', 35000, 60, 'facial'),
('Maquillaje social', 40000, 60, 'maquillaje'),
('Maquillaje de novia', 80000, 90, 'maquillaje');

-- Profesionales
INSERT INTO professionals (name, code, specialties) VALUES
('Maria Garcia', 'maria123', ARRAY['cabello', 'maquillaje']),
('Laura Martinez', 'laura123', ARRAY['unas']),
('Carmen Lopez', 'carmen123', ARRAY['facial', 'maquillaje']),
('Ana Rodriguez', 'ana123', ARRAY['cabello', 'unas']);
```

### Politicas de seguridad (RLS)

```sql
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Servicios publicos" ON services FOR SELECT USING (true);
CREATE POLICY "Profesionales publicos" ON professionals FOR SELECT USING (true);
CREATE POLICY "Citas lectura" ON appointments FOR SELECT USING (true);
CREATE POLICY "Citas insertar" ON appointments FOR INSERT WITH CHECK (true);
CREATE POLICY "Citas eliminar" ON appointments FOR DELETE USING (true);
```

## Estructura del proyecto

```
src/
├── components/
│   ├── layout/
│   │   ├── Header.jsx      # Navegacion principal
│   │   └── Footer.jsx      # Pie de pagina
│   └── ui/                  # Componentes reutilizables
├── data/
│   ├── services.js         # Categorias de servicios
│   └── professionals.js    # (deprecado - datos en Supabase)
├── lib/
│   └── supabase.js         # Cliente de Supabase
├── pages/
│   ├── Home.jsx            # Pagina principal con servicios
│   ├── Booking.jsx         # Flujo de reserva de citas
│   └── Agenda.jsx          # Panel de profesionales
├── services/
│   └── appointmentService.js  # Logica de negocio de citas
├── App.jsx                 # Configuracion de rutas
├── main.jsx                # Punto de entrada
└── index.css               # Estilos globales (Tailwind)
```

## Funcionalidades

### Cliente
- Ver catalogo de servicios con precios y duracion
- Reservar cita seleccionando:
  1. Servicio
  2. Profesional (filtrado por especialidad)
  3. Fecha y hora (con disponibilidad en tiempo real)
  4. Datos de contacto
- Los horarios ocupados se muestran deshabilitados

### Profesional
- Acceso con codigo personal
- Ver agenda de citas ordenada por fecha
- Cancelar citas

## Logica de disponibilidad

El sistema calcula la disponibilidad considerando la duracion del servicio:

- Los slots son de 30 minutos
- Si un servicio dura 90 min y la cita es a las 12:00, los slots 12:00, 12:30 y 13:00 quedan bloqueados
- La validacion se hace tanto al mostrar horarios como al confirmar la cita

## Scripts

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de produccion
npm run preview  # Preview del build
```

## Deploy en Netlify

1. Conectar repositorio de GitHub
2. Configurar variables de entorno:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Build command: `npm run build`
4. Publish directory: `dist`

## Licencia

MIT
