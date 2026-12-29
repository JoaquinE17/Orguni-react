import { useEffect, useState } from 'react'
import {
  createDefaultPersonalization,
  isValidPersonalization,
} from './data.js'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ?? ''

async function requestPersonalization(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.error ?? 'La API rechazó la solicitud.')
  }
  return result
}

function usePersonalization() {
  const [storedState, setStoredState] = useState({
    data: createDefaultPersonalization(),
    error: 'Conectando con el horario compartido...',
  })
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    let isCurrent = true

    async function loadPersonalization() {
      try {
        const result = await requestPersonalization('/api/personalization')
        const data = result.initialized
          ? result.data
          : (
              await requestPersonalization(
                '/api/personalization/initialize',
                {
                method: 'POST',
                body: JSON.stringify(createDefaultPersonalization()),
                },
              )
            ).data

        if (!isValidPersonalization(data)) {
          throw new Error('La API devolvió datos con un formato inválido.')
        }
        if (isCurrent) setStoredState({ data, error: '' })
      } catch (error) {
        console.error('No se pudo cargar el horario compartido.', error)
        if (isCurrent) {
          setStoredState({
            data: createDefaultPersonalization(),
            error:
              'No se pudo conectar con el servidor. Verifica que la API esté activa y recarga la página.',
          })
        }
      } finally {
        if (isCurrent) setIsLoaded(true)
      }
    }

    loadPersonalization()
    return () => {
      isCurrent = false
    }
  }, [])

  async function savePersonalization(collection, items) {
    if (!isLoaded) return false
    const nextData = { ...storedState.data, [collection]: items }
    if (!isValidPersonalization(nextData)) {
      setStoredState((current) => ({
        ...current,
        error: 'No se guardaron los cambios: revisa los datos ingresados.',
      }))
      return false
    }

    try {
      const result = await requestPersonalization(
        `/api/personalization/${collection}`,
        { method: 'PATCH', body: JSON.stringify({ items }) },
      )
      if (!isValidPersonalization(result.data)) {
        throw new Error('La API devolvió datos guardados con un formato inválido.')
      }
      setStoredState((current) => ({
        data: { ...current.data, [collection]: result.data[collection] },
        error: '',
      }))
      return true
    } catch (error) {
      console.error('No se pudo guardar el horario compartido.', error)
      setStoredState((current) => ({
        ...current,
        error: 'No se pudieron guardar los cambios en el servidor. Inténtalo nuevamente.',
      }))
      return false
    }
  }

  function saveClasses(classes) {
    return savePersonalization('classes', classes)
  }

  function saveSubjects(subjects) {
    return savePersonalization('subjects', subjects)
  }

  function saveExams(exams) {
    return savePersonalization('exams', exams)
  }

  return {
    ...storedState.data,
    storageError: storedState.error,
    saveClasses,
    saveSubjects,
    saveExams,
  }
}

export default usePersonalization
