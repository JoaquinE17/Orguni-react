import { useState } from 'react'
import {
  isValidPersonalization,
  readPersonalization,
  STORAGE_KEY,
} from './data.js'

function usePersonalization() {
  const [storedState, setStoredState] = useState(readPersonalization)

  function savePersonalization(nextData) {
    if (!isValidPersonalization(nextData)) {
      setStoredState((current) => ({
        ...current,
        error: 'No se guardaron los cambios: revisa los datos ingresados.',
      }))
      return false
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
      setStoredState({ data: nextData, error: '' })
      return true
    } catch (error) {
      console.error('No se pudo guardar la personalización local.', error)
      setStoredState((current) => ({
        ...current,
        error:
          'No se pudieron guardar los cambios en este navegador. Revisa el espacio disponible o la configuración de almacenamiento.',
      }))
      return false
    }
  }

  function saveClasses(classes) {
    return savePersonalization({ ...storedState.data, classes })
  }

  function saveSubjects(subjects) {
    return savePersonalization({ ...storedState.data, subjects })
  }

  function saveExams(exams) {
    return savePersonalization({ ...storedState.data, exams })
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
