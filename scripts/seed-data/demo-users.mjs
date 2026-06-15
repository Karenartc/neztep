// 120 usuarios simulados solo en Firestore para inst-demo-001.
// NO se crean cuentas en Firebase Authentication.
// createdAt se distribuye en los últimos 6 meses para la gráfica de crecimiento del admin.

const firstNames = [
  "Valentina", "Camila", "Fernanda", "Constanza", "Catalina",
  "Javiera", "Isidora", "Josefina", "Sofía", "Daniela",
  "Gabriela", "Andrea", "Paola", "Francisca", "Natalia",
  "Carla", "Pilar", "Isabel", "Verónica", "Bárbara",
  "Sebastián", "Felipe", "Matías", "Diego", "Nicolás",
  "Ignacio", "Rodrigo", "Pablo", "Cristóbal", "Tomás",
  "Alejandro", "Maximiliano", "Gabriel", "Franco", "Camilo",
  "Javier", "Andrés", "Carlos", "Joaquín", "Leonardo",
  "Emilio", "Benjamín", "Vicente", "Agustín", "Damián",
  "Antonia", "Martina", "Trinidad", "Florencia", "Renata",
  "Karla", "Cecilia", "Patricia", "Lorena", "Claudia",
  "Hernán", "Ricardo", "Manuel", "Eduardo", "Roberto",
];

const lastNames = [
  "González", "Muñoz", "Rodríguez", "López", "Martínez",
  "García", "Pérez", "Sánchez", "Romero", "Torres",
  "Ramírez", "Flores", "Castro", "Vargas", "Morales",
  "Reyes", "Díaz", "Bravo", "Silva", "Vega",
  "Herrera", "Fuentes", "Guerrero", "Cortés", "Medina",
  "Arriagada", "Espinoza", "Figueroa", "Núñez", "Sepúlveda",
  "Pizarro", "Contreras", "Tapia", "Rojas", "Alvarado",
  "Carrasco", "Cárdenas", "Salinas", "Riquelme", "Campos",
];

const umvCareers = [
  "Ingeniería en Informática",
  "Ingeniería en Telecomunicaciones",
  "Ingeniería Civil Industrial",
  "Psicología",
  "Derecho",
  "Trabajo Social",
  "Pedagogía en Inglés",
  "Arquitectura",
  "Kinesiología",
  "Nutrición y Dietética",
  "Periodismo",
  "Contador Auditor",
  "Enfermería",
  "Fonoaudiología",
  "Pedagogía en Educación Básica",
  "Ingeniería en Administración de Empresas",
  "Administración Pública",
  "Comercio Internacional",
];

const umvCampuses = ["Sede Central", "Sede Poniente", "Sede Sur", "Sede Norte"];

function pick(arr, i) {
  return arr[i % arr.length];
}

// Distribuye los 120 usuarios en los últimos 6 meses (para alimentar la gráfica de crecimiento).
function getCreatedAt(index, now) {
  const sixMonthsAgo = now - 6 * 30 * 24 * 60 * 60 * 1000;
  const spread = 6 * 30 * 24 * 60 * 60 * 1000;
  // Distribuir los índices 0-119 uniformemente en el período, con algo de variación
  const base = sixMonthsAgo + (index / 120) * spread;
  const jitter = (index % 7) * 24 * 60 * 60 * 1000; // variación de hasta 7 días
  return new Date(base + jitter);
}

export function getDemoUsers(now = Date.now()) {
  const users = [];

  for (let i = 0; i < 120; i++) {
    const fn = pick(firstNames, i * 7 + 3);
    const ln1 = pick(lastNames, i * 3 + 1);
    const ln2 = pick(lastNames, i * 5 + 11);
    const fullName = `${fn} ${ln1} ${ln2}`;
    const emailSlug = `${fn.toLowerCase().replace(/[áéíóúü ]/g, (c) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u", ü: "u", " ": "." }[c] ?? c))}${i + 1}`;
    const career = pick(umvCareers, i * 2 + 5);
    const campus = pick(umvCampuses, i * 3 + 2);
    const createdAt = getCreatedAt(i, now);

    users.push({
      uid: `demo-user-${String(i + 1).padStart(3, "0")}`,
      institutionId: "inst-demo-001",
      email: `${emailSlug}@estudiante.umv.demo.cl`,
      fullName,
      role: "student",
      career,
      campus,
      firstLogin: false,
      status: "active",
      createdAt,
      updatedAt: createdAt,
    });
  }

  return users;
}
