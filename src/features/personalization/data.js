export const STORAGE_KEY = 'orguni.personalization.v1'

export const DAYS = [
  { value: 'lunes', label: 'Lunes', shortLabel: 'Lu' },
  { value: 'martes', label: 'Martes', shortLabel: 'Ma' },
  { value: 'miercoles', label: 'Miércoles', shortLabel: 'Mi' },
  { value: 'jueves', label: 'Jueves', shortLabel: 'Ju' },
  { value: 'viernes', label: 'Viernes', shortLabel: 'Vi' },
]

export const COLORS = [
  { value: 'edd', label: 'Azul' },
  { value: 'orc', label: 'Rosa' },
  { value: 'anm', label: 'Verde' },
  { value: 'violet', label: 'Violeta' },
  { value: 'orange', label: 'Naranja' },
  { value: 'cyan', label: 'Turquesa' },
  { value: 'gold', label: 'Amarillo' },
  { value: 'red', label: 'Rojo' },
]

function normalizeSubjectIdentifier(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase()
}

export function getSubjectColor(classes, { code, id, title }) {
  const identifier = normalizeSubjectIdentifier(code ?? id)
  const classByCode = classes.find(
    (classItem) =>
      normalizeSubjectIdentifier(classItem.code) === identifier,
  )
  if (classByCode) return classByCode.color

  const normalizedTitle = normalizeSubjectIdentifier(title)
  const classByTitle = classes.find(
    (classItem) =>
      normalizeSubjectIdentifier(classItem.title) === normalizedTitle,
  )
  return classByTitle?.color ?? 'violet'
}

const defaultClasses = [
  {
    id: 'edd-monday',
    title: 'Estructura de Datos',
    code: 'EdD',
    day: 'lunes',
    startTime: '19:00',
    endTime: '22:00',
    location: 'Virtual',
    color: 'edd',
  },
  {
    id: 'edd-friday',
    title: 'Estructura de Datos',
    code: 'EdD',
    day: 'viernes',
    startTime: '17:00',
    endTime: '20:00',
    location: 'Aula 18',
    color: 'edd',
  },
  {
    id: 'orc-monday',
    title: 'Organización de Computadoras',
    code: 'OrC',
    day: 'lunes',
    startTime: '13:00',
    endTime: '16:00',
    location: '',
    color: 'orc',
  },
  {
    id: 'orc-thursday',
    title: 'Organización de Computadoras',
    code: 'OrC',
    day: 'jueves',
    startTime: '15:30',
    endTime: '18:30',
    location: '',
    color: 'orc',
  },
  {
    id: 'anm-thursday',
    title: 'Análisis Matemático',
    code: 'AnM',
    day: 'jueves',
    startTime: '07:00',
    endTime: '10:00',
    location: 'Aula 14',
    color: 'anm',
  },
  {
    id: 'anm-friday',
    title: 'Análisis Matemático',
    code: 'AnM',
    day: 'viernes',
    startTime: '10:30',
    endTime: '13:30',
    location: 'Aula 14',
    color: 'anm',
  },
]

const defaultSubjects = [
  {
    id: 'edd',
    title: 'Estructura de Datos',
    course: 'C4',
    details: [
      'Clase de teoría: Lunes 19hs a 22hs [Virtual]',
      'Clase de práctica: Viernes 17hs a 20hs [Aula 18]',
      'Modalidad: Mixta',
    ],
    links: [
      { label: 'Aula Virtual', href: 'https://virtual.unju.edu.ar/course/view.php?id=2496' },
      { label: 'Zoom', href: 'https://bit.ly/FI-AULA-12' },
    ],
  },
  {
    id: 'orc',
    title: 'Org. de Computadoras',
    course: 'C1',
    details: [
      'Clase de teoría: Lunes 13hs a 16hs',
      'Clase de práctica: Jueves 15:30hs a 18:30hs',
      'Modalidad: Virtual',
    ],
    links: [
      {
        label: 'Cuestionarios',
        href: 'https://virtual.unju.edu.ar/course/view.php?id=2949&section=11#tabs-tree-start',
      },
      { label: 'Aula Virtual', href: 'https://virtual.unju.edu.ar/course/view.php?id=2949' },
      { label: 'Zoom', href: 'https://bit.ly/FI-SALON-6' },
    ],
  },
  {
    id: 'anm',
    title: 'Análisis Matemático',
    course: 'C1',
    details: [
      'Clase de teoría: Viernes 10:30hs a 13:30hs [Aula 14]',
      'Clase de práctica: Jueves de 07 a 10hs [Aula 14]',
      'Modalidad: Presencial',
    ],
    links: [
      { label: 'Aula Virtual', href: 'https://virtual.unju.edu.ar/course/view.php?id=424' },
    ],
  },
]

const defaultExams = [
  {
    id: 'edd-exams',
    code: 'EdD',
    title: 'Estructura de Datos',
    dates: [
      'Parcial 1: 28 de Septiembre 19hs',
      'Parcial 2: 26 de Octubre 19hs',
      'Rec./Col.: 16 de noviembre 19hs',
    ],
  },
  {
    id: 'orc-exams',
    code: 'OrC',
    title: 'Organización de Computadoras',
    dates: ['Parcial 1: --/-- | Recup.: --/--', 'Parcial 2: --/-- | Recup.: --/--'],
  },
  {
    id: 'anm-exams',
    code: 'AnM',
    title: 'Análisis Matemático',
    dates: ['Parcial 1: --/-- | Recup.: --/--', 'Parcial 2: --/-- | Recup.: --/--'],
  },
]

export function createDefaultClasses() {
  return defaultClasses.map((classItem) => ({ ...classItem }))
}

export function createDefaultSubjects() {
  return defaultSubjects.map((subject) => ({
    ...subject,
    details: [...subject.details],
    links: subject.links.map((link) => ({ ...link })),
  }))
}

export function createDefaultExams() {
  return defaultExams.map((exam) => ({
    ...exam,
    dates: [...exam.dates],
  }))
}

export function createDefaultPersonalization() {
  return {
    classes: createDefaultClasses(),
    subjects: createDefaultSubjects(),
    exams: createDefaultExams(),
  }
}

function isValidTime(value) {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
}

function isValidClass(classItem) {
  return (
    classItem &&
    typeof classItem.id === 'string' &&
    classItem.id.length > 0 &&
    typeof classItem.title === 'string' &&
    classItem.title.trim().length > 0 &&
    typeof classItem.code === 'string' &&
    classItem.code.trim().length > 0 &&
    DAYS.some((day) => day.value === classItem.day) &&
    isValidTime(classItem.startTime) &&
    isValidTime(classItem.endTime) &&
    classItem.startTime < classItem.endTime &&
    typeof classItem.location === 'string' &&
    COLORS.some((color) => color.value === classItem.color)
  )
}

function isValidSubject(subject) {
  return (
    subject &&
    typeof subject.id === 'string' &&
    subject.id.length > 0 &&
    typeof subject.title === 'string' &&
    subject.title.trim().length > 0 &&
    typeof subject.course === 'string' &&
    subject.course.trim().length > 0 &&
    Array.isArray(subject.details) &&
    subject.details.every((detail) => typeof detail === 'string') &&
    Array.isArray(subject.links) &&
    subject.links.every(
      (link) =>
        link &&
        typeof link.label === 'string' &&
        link.label.trim().length > 0 &&
        typeof link.href === 'string' &&
        /^https?:\/\/\S+$/i.test(link.href),
    )
  )
}

function isValidExam(exam) {
  return (
    exam &&
    typeof exam.id === 'string' &&
    exam.id.length > 0 &&
    typeof exam.code === 'string' &&
    exam.code.trim().length > 0 &&
    typeof exam.title === 'string' &&
    exam.title.trim().length > 0 &&
    Array.isArray(exam.dates) &&
    exam.dates.every((date) => typeof date === 'string' && date.trim().length > 0)
  )
}

export function isValidPersonalization(value) {
  return (
    value &&
    Array.isArray(value.classes) &&
    value.classes.every(isValidClass) &&
    Array.isArray(value.subjects) &&
    value.subjects.every(isValidSubject) &&
    Array.isArray(value.exams) &&
    value.exams.every(isValidExam)
  )
}

export function readPersonalization() {
  try {
    const savedValue = window.localStorage.getItem(STORAGE_KEY)
    if (savedValue === null) {
      return { data: createDefaultPersonalization(), error: '' }
    }

    const parsedValue = JSON.parse(savedValue)
    const data = {
      classes: parsedValue.classes,
      subjects: parsedValue.subjects ?? createDefaultSubjects(),
      exams: parsedValue.exams ?? createDefaultExams(),
    }
    if (!isValidPersonalization(data)) {
      throw new Error('Los datos guardados no tienen el formato esperado.')
    }

    return { data, error: '' }
  } catch (error) {
    console.error('No se pudo leer la personalización local.', error)
    return {
      data: createDefaultPersonalization(),
      error:
        'No se pudieron leer los datos guardados. Se muestra el horario inicial; al guardar cambios se reemplazarán los datos dañados.',
    }
  }
}
