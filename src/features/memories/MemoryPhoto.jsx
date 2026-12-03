import { useEffect, useState } from 'react'
import { getPhoto } from '../../storage/indexedDB.js'

function MemoryPhoto({ imageId, alt }) {
  const [url, setUrl] = useState('')

  useEffect(() => {
    let objectUrl = ''
    let active = true
    getPhoto(imageId).then((blob) => {
      if (blob && active) {
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      }
    }).catch(() => {})
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [imageId])

  return url ? <img className="memory-photo" src={url} alt={alt} /> : <span className="memory-emoji">🌷</span>
}

export default MemoryPhoto
